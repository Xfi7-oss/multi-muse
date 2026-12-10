"use strict";

$('addChannelBtn').onclick=function(){channelForm(null);};
function slotForm(existing,presetChannel){
  if(!state.channels.length){toast('Tambah channel dulu');return;}
  var d=existing?new Date(existing.when):new Date(Date.now()+3600e3);
  var local=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  openSheet('<h3>'+(existing?'Ubah slot':'Tambah slot upload')+'</h3>'+
    '<div class="desc">Slot muncul di dashboard dan bisa ditanyakan ke anggota lewat aksi cepat.</div>'+
    '<div class="fld"><label>Judul video</label><input id="sfTitle" maxlength="80" value="'+
      esc(existing?existing.title:'')+'" placeholder="Mis. Fakta unik hari ini" /></div>'+
    '<div class="fld"><label>Channel</label><select id="sfChan">'+state.channels.map(function(ch){
      return '<option value="'+ch.id+'"'+
        ((existing&&existing.channelId===ch.id)||presetChannel===ch.id?' selected':'')+'>'+
        esc(ch.name)+'</option>';}).join('')+'</select></div>'+
    '<div class="fld"><label>Waktu tayang</label><input id="sfWhen" type="datetime-local" value="'+local+'" /></div>'+
    '<div class="fld"><label>Status</label><select id="sfStatus">'+
      ['siap','terjadwal','tayang'].map(function(s){
        return '<option value="'+s+'"'+(existing&&existing.status===s?' selected':'')+'>'+
          s.charAt(0).toUpperCase()+s.slice(1)+'</option>';}).join('')+'</select></div>'+
    '<div class="actions"><button class="btn" id="sfNo">Batal</button>'+
    '<button class="btn green" id="sfYes">Simpan slot</button></div>');
  $('sfNo').onclick=closeSheet;
  $('sfYes').onclick=function(){
    var title=$('sfTitle').value.trim();if(!title){toast('Judul belum diisi');return;}
    if(!$('sfWhen').value){toast('Waktu tayang belum diisi');return;}
    if(existing){existing.title=title;existing.channelId=$('sfChan').value;
      existing.when=$('sfWhen').value;existing.status=$('sfStatus').value;
      logAct('Mengubah slot "'+title+'"');}
    else{state.slots.push({id:'s'+nid(),title:title,channelId:$('sfChan').value,
      when:$('sfWhen').value,status:$('sfStatus').value});logAct('Menambah slot "'+title+'"');}
    state.dashVersion++;closeSheet();renderDashboard();toast('Slot tersimpan');
  };
}
function slotMenu(id){
  var s=state.slots.filter(function(x){return x.id===id;})[0];if(!s)return;
  openSheet('<h3>'+esc(s.title)+'</h3><div class="desc">Status: '+esc(s.status)+'</div>'+
    '<button class="menuitem" id="smEdit">'+ic('edit',20)+' Ubah slot</button>'+
    '<button class="menuitem danger" id="smDel">'+ic('trash',20)+' Hapus slot</button>');
  $('smEdit').onclick=function(){slotForm(s);};
  $('smDel').onclick=function(){
    confirmSheet('Hapus slot ini?','"'+s.title+'" akan dihapus dari dashboard.','Hapus',function(){
      state.slots=state.slots.filter(function(x){return x.id!==id;});
      state.dashVersion++;renderDashboard();toast('Slot dihapus');logAct('Menghapus slot "'+s.title+'"');
    });};
}
$('addSlotBtn').onclick=function(){slotForm(null);};

/* ================= kuota ================= */
$('refreshQuota').innerHTML=ic('refresh',21);
function renderQuota(){
  $('quotaList').innerHTML=state.members.map(function(m){
    var q=m.quota||{sisa:100,token:'—',pakai:0,reset:'—',updated:'—'};
    return '<div class="quotacard"><div class="qhead">'+avatar(m.color,initials(m.name),false,m.online)+
      '<div class="meta"><div class="name">'+esc(m.name)+'</div>'+
      '<div class="'+(m.online?'online':'small muted')+'">'+(m.online?'Online':'Offline')+'</div></div>'+
      '<span class="tag">free</span></div>'+
      '<div class="qbig"><span class="pct">Sisa '+q.sisa+'%</span>'+
      '<span class="used">Terpakai '+(100-q.sisa)+'%</span></div>'+
      '<div class="bar"><i style="width:'+q.sisa+'%"></i></div>'+
      '<div class="qrows">'+
      '<div>'+ic('db',16)+' Sisa token '+esc(q.token)+'</div>'+
      '<div>'+ic('gauge',16)+' Pemakaian token '+q.pakai+'%</div>'+
      '<div>'+ic('refresh',16)+' Reset kuota gratis: '+esc(q.reset)+'</div>'+
      '<div>'+ic('clock',16)+' Diperbarui '+esc(q.updated)+'</div>'+
      '</div></div>';
  }).join('')||'<div class="empty"><div class="big">Belum ada anggota</div></div>';
}
$('refreshQuota').onclick=function(){
  var btn=this;btn.innerHTML='<span class="spin"></span>';
  setTimeout(function(){
    state.members.forEach(function(m){if(m.quota)m.quota.updated=nowTime()+' '+nowTime();});
    btn.innerHTML=ic('refresh',21);renderQuota();toast('Kuota diperbarui');
  },750);
};

/* ================= anggota ================= */
$('addMemberBtn').innerHTML=ic('userplus',23);
function renderMembers(){
  var online=state.members.filter(function(m){return m.online;}).length+1;
  $('memberStats').innerHTML=[[state.members.length+1,'Anggota'],[online,'Online'],
    [state.channels.length,'Channel']].map(function(s){
      return '<div class="st"><div class="num">'+s[0]+'</div><div class="lab">'+s[1]+'</div></div>';
    }).join('');
  $('memberFilters').innerHTML=['Semua','Online','Offline','Pemilik'].map(function(f){
    return '<button class="chip'+(ui.memberFilter===f?' on':'')+'" data-f="'+f+'">'+f+'</button>';
  }).join('');
  $('memberFilters').querySelectorAll('.chip').forEach(function(c){
    c.onclick=function(){ui.memberFilter=c.getAttribute('data-f');renderMembers();};
  });
  var q=$('memberSearch').value.trim().toLowerCase();
  var showMe=(ui.memberFilter==='Semua'||ui.memberFilter==='Online'||ui.memberFilter==='Pemilik')&&
    (!q||state.me.name.toLowerCase().indexOf(q)>-1);
  var list=state.members.filter(function(m){
    if(ui.memberFilter==='Online'&&!m.online)return false;
    if(ui.memberFilter==='Offline'&&m.online)return false;
    if(ui.memberFilter==='Pemilik')return false;
    return !q||m.name.toLowerCase().indexOf(q)>-1||m.handle.indexOf(q)>-1;
  });
  var html='';
  if(showMe)html+='<div class="membercard"><div class="qhead">'+
    avatar(state.me.color,initials(state.me.name),false,true)+
    '<div class="meta"><div class="name">'+esc(state.me.name)+' (Kamu)</div>'+
    '<div class="small muted">'+esc(state.me.handle)+'</div><div class="online">Online</div></div>'+
    '<span class="tag">'+esc(state.me.role)+'</span></div>'+
    '<div class="btnrow"><button class="btn" id="editMeBtn">'+ic('edit',16)+' Ubah</button></div></div>';
  html+=list.map(function(m){
    var sisa=m.quota?m.quota.sisa:100;
    return '<div class="membercard"><div class="qhead">'+avatar(m.color,initials(m.name),false,m.online)+
      '<div class="meta"><div class="name">'+esc(m.name)+'</div>'+
      '<div class="small muted">'+esc(m.handle)+'</div>'+
      '<div class="'+(m.online?'online':'small muted')+'">'+(m.online?'Online':'Offline')+'</div></div>'+
      '<span class="tag">'+esc(m.role)+'</span></div>'+
      '<div class="bar"><i style="width:'+sisa+'%"></i></div>'+
      '<div class="sisalab">Sisa '+sisa+'%</div>'+
      '<button class="btn darkgreen" data-chat="'+m.id+'">'+ic('chat',17)+' Chat pribadi</button>'+
      '<div class="btnrow"><button class="btn" data-edit="'+m.id+'">'+ic('edit',16)+' Ubah</button>'+
      '<button class="btn red" data-del="'+m.id+'">'+ic('trash',16)+' Hapus</button></div></div>';
  }).join('');
  if(!html)html='<div class="empty"><div class="big">Anggota tidak ditemukan</div>Coba filter lain.</div>';
  $('memberList').innerHTML=html;
  var em=$('editMeBtn');if(em)em.onclick=editMeForm;
  $('memberList').querySelectorAll('[data-chat]').forEach(function(b){
    b.onclick=function(){
      var mid=b.getAttribute('data-chat');
      var r=state.rooms.filter(function(x){return x.type==='Privat'&&x.memberId===mid;})[0];
      if(!r){var m=member(mid);
        r={id:'r-'+nid(),name:m.name,type:'Privat',memberId:mid,color:m.color,
           initials:initials(m.name),archived:false,unread:0};
        state.rooms.unshift(r);state.messages[r.id]=[];}
      r.archived=false;switchTab('chat');openRoom(r.id);
    };
  });
  $('memberList').querySelectorAll('[data-edit]').forEach(function(b){
    b.onclick=function(){memberForm(member(b.getAttribute('data-edit')));};
  });
  $('memberList').querySelectorAll('[data-del]').forEach(function(b){
    b.onclick=function(){
      var m=member(b.getAttribute('data-del'));if(!m)return;
      confirmSheet('Hapus '+m.name+'?','Anggota ini keluar dari hub dan ruang pribadinya ikut terhapus.',
        'Hapus',function(){
          state.members=state.members.filter(function(x){return x.id!==m.id;});
          state.rooms=state.rooms.filter(function(r){
            if(r.type==='Privat'&&r.memberId===m.id){delete state.messages[r.id];return false;}
            return true;});
          state.channels.forEach(function(ch){if(ch.ownerId===m.id)ch.ownerId=null;});
          renderMembers();renderRooms();toast(m.name+' dihapus dari hub');
          logAct('Menghapus anggota '+m.name);
        });
    };
  });
}
$('memberSearch').addEventListener('input',renderMembers);
function memberForm(existing){
  openSheet('<h3>'+(existing?'Ubah anggota':'Tambah anggota')+'</h3>'+
    '<div class="desc">Anggota baru langsung dapat ruang pribadi dan kartu kuota.</div>'+
    '<div class="fld"><label>Nama</label><input id="mfName" maxlength="30" value="'+
      esc(existing?existing.name:'')+'" placeholder="Mis. Micaa" /></div>'+
    '<div class="fld"><label>Handle</label><input id="mfHandle" maxlength="30" value="'+
      esc(existing?existing.handle:'')+'" placeholder="@micaa" /></div>'+
    '<div class="fld"><label>Peran</label><select id="mfRole">'+
      ['trusted','member','admin'].map(function(r){
        return '<option'+(existing&&existing.role===r?' selected':'')+'>'+r+'</option>';}).join('')+
      '</select></div>'+
    '<div class="fld"><label>Status</label><select id="mfOnline">'+
      '<option value="1"'+(!existing||existing.online?' selected':'')+'>Online</option>'+
      '<option value="0"'+(existing&&!existing.online?' selected':'')+'>Offline</option></select></div>'+
    '<div class="actions"><button class="btn" id="mfNo">Batal</button>'+
    '<button class="btn green" id="mfYes">Simpan</button></div>');
  $('mfNo').onclick=closeSheet;
  $('mfYes').onclick=function(){
    var name=$('mfName').value.trim();if(!name){toast('Nama belum diisi');return;}
    var handle=$('mfHandle').value.trim()||('@'+name.toLowerCase().replace(/\s+/g,''));
    if(handle[0]!=='@')handle='@'+handle;
    if(existing){
      existing.name=name;existing.handle=handle;existing.role=$('mfRole').value;
      existing.online=$('mfOnline').value==='1';
      var r=state.rooms.filter(function(x){return x.type==='Privat'&&x.memberId===existing.id;})[0];
      if(r){r.name=name;r.initials=initials(name);}
      logAct('Mengubah anggota '+name);
    }else{
      var m={id:'m'+nid(),name:name,handle:handle,role:$('mfRole').value,
        color:COLORS[state.members.length%COLORS.length],online:$('mfOnline').value==='1',
        quota:{sisa:100,token:'1B',pakai:0,reset:'—',updated:nowTime()+' '+nowTime()}};
      state.members.push(m);
      var nr={id:'r-'+nid(),name:name,type:'Privat',memberId:m.id,color:m.color,
        initials:initials(name),archived:false,unread:0};
      state.rooms.splice(state.rooms.filter(function(x){return x.type==='Privat';}).length,0,nr);
      state.messages[nr.id]=[];logAct('Menambah anggota '+name);
    }
    closeSheet();renderMembers();renderRooms();toast('Anggota tersimpan');
  };
}
$('addMemberBtn').onclick=function(){memberForm(null);};
function editMeForm(){
  openSheet('<h3>Ubah profil akun</h3><div class="desc">Nama ini dipakai anggota saat membalas pesanmu.</div>'+
    '<div class="fld"><label>Nama</label><input id="meName" maxlength="30" value="'+esc(state.me.name)+'" /></div>'+
    '<div class="fld"><label>Handle</label><input id="meHandle" maxlength="30" value="'+esc(state.me.handle)+'" /></div>'+
    '<div class="actions"><button class="btn" id="meNo">Batal</button>'+
    '<button class="btn green" id="meYes">Simpan</button></div>');
  $('meNo').onclick=closeSheet;
  $('meYes').onclick=function(){
    var name=$('meName').value.trim();if(!name){toast('Nama belum diisi');return;}
    state.me.name=name;
    var h=$('meHandle').value.trim();if(h)state.me.handle=h[0]==='@'?h:'@'+h;
    var pr=state.rooms.filter(function(x){return x.type==='Privat'&&x.memberId===state.me.id;})[0];
    if(pr){pr.name=name;pr.initials=initials(name);}
    closeSheet();renderMembers();renderRooms();renderSettings();renderAccountBtn();
    toast('Profil tersimpan');logAct('Mengubah profil akun '+name);
  };
                                                                         }
