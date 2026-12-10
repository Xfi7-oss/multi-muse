"use strict";


/* ================= pengaturan ================= */
var THEMES={Indigo:'#6366f1',Teal:'#14b8a6',Rose:'#f43f5e',Amber:'#f59e0b'};
function renderSettings(){
  $('accAvatar').innerHTML=avatar(state.me.color,initials(state.me.name),false,false);
  $('accName').textContent=state.me.name;
  $('accSub').textContent=state.me.handle+' · '+state.me.role+' · Mode simulasi lokal';
  $('hubInfo').textContent='hub.multi-muse · '+
    state.rooms.filter(function(r){return !r.archived&&!(r.type==='Privat'&&r.memberId===state.me.id);}).length+' ruang · '+
    (state.members.length+1)+' anggota · dashboard v'+state.dashVersion;
  $('settingsMembers').innerHTML=[state.me].concat(state.members).map(function(m){
    return '<div class="hl">'+avatar(m.color,initials(m.name),true,m.online)+
      '<div class="meta"><div class="name">'+esc(m.name)+'</div>'+
      '<div class="sub">'+esc(m.handle)+' · '+esc(m.role.toLowerCase())+'</div></div>'+
      '<div class="right"><div class="'+(m.online?'online':'muted')+'">'+
      (m.online?'Online':'Offline')+'</div><div class="muted">'+nowTime()+' '+nowTime()+'</div></div></div>';
  }).join('');
  document.querySelectorAll('.switch').forEach(function(sw){
    var k=sw.getAttribute('data-set');
    sw.classList.toggle('on',!!state.settings[k]);
  });
  $('themeSeg').innerHTML=Object.keys(THEMES).map(function(t){
    return '<button data-theme="'+t+'" class="'+(state.settings.theme===t?'on':'')+'">'+t+'</button>';
  }).join('');
  $('themeSeg').querySelectorAll('button').forEach(function(b){
    b.onclick=function(){
      state.settings.theme=b.getAttribute('data-theme');
      document.documentElement.style.setProperty('--accent',THEMES[state.settings.theme]);
      renderSettings();toast('Tema aksen: '+state.settings.theme);
    };
  });
  renderSched();renderActivity();
  $('pinInfo').textContent=state.pin
    ?'PIN aktif di perangkat ini. Kunci app kapan pun dari sini.'
    :'PIN tersinkron di hub belum aktif.';
  $('pinBtn').textContent=state.pin?'Ganti PIN':'Buat PIN';
  $('lockNowBtn').style.display=state.pin?'':'none';
}
$('cekKoneksiBtn').innerHTML=ic('refresh',16)+' Cek koneksi';
$('cekKoneksiBtn').onclick=function(){
  var btn=this;btn.disabled=true;
  btn.innerHTML='<span class="spin"></span> Mengecek...';
  setTimeout(function(){
    btn.disabled=false;btn.innerHTML=ic('refresh',16)+' Cek koneksi';
    var ping=28+Math.floor(Math.random()*40);
    toast('Hub lokal responsif · ping '+ping+' ms (simulasi)');
    logAct('Cek koneksi hub · ping '+ping+' ms');
  },800);
};
$('pushBtn').innerHTML=ic('bell',17)+' Aktifkan push notification';
$('pushBtn').onclick=function(){
  if(!('Notification' in window)){
    $('pushInfo').textContent='Browser ini tidak mendukung push notification. Registrasi perangkat tetap tersimpan di hub.';
    toast('Push tidak didukung di browser ini');return;
  }
  Notification.requestPermission().then(function(p){
    $('pushInfo').textContent=p==='granted'
      ?'Izin notifikasi diberikan. Pengiriman push dari hub belum aktif karena kredensial hub belum tersedia.'
      :'Izin notifikasi belum diberikan. Registrasi perangkat tetap tersimpan di hub.';
    toast(p==='granted'?'Notifikasi diizinkan':'Izin notifikasi belum diberikan');
    logAct('Meminta izin push notification: '+p);
  }).catch(function(){toast('Gagal meminta izin notifikasi');});
};
document.querySelectorAll('.switch').forEach(function(sw){
  sw.onclick=function(){
    var k=sw.getAttribute('data-set');
    state.settings[k]=!state.settings[k];
    sw.classList.toggle('on',state.settings[k]);
    document.body.classList.toggle('battery',state.settings.battery);
    document.body.classList.toggle('no-anim',!state.settings.anim);
    buzz();
  };
});
function renderActivity(){
  var el=$('activityLog');if(!el)return;
  el.innerHTML=state.activity.length?state.activity.map(function(a){
    return '<div class="logrow"><span class="lt">'+a.time+'</span><span>'+esc(a.text)+'</span></div>';
  }).join(''):'<div class="small muted">Belum ada aktivitas.</div>';
}

/* pesan terjadwal */
$('addSchedBtn').innerHTML=ic('cal',17)+' Tambah pesan terjadwal';
function renderSched(){
  var el=$('schedList');if(!el)return;
  el.innerHTML=state.scheduled.length?state.scheduled.map(function(s){
    var r=room(s.roomId);var d=new Date(s.when);
    return '<div class="slotrow" style="background:var(--card2)"><div class="meta">'+
      '<div class="t">'+esc(s.text)+'</div><div class="s">ke '+(r?esc(r.name):'—')+' · '+
      d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})+' '+nowTime(d)+'</div></div>'+
      '<button class="iconbtn" data-sched-del="'+s.id+'" aria-label="Hapus pesan terjadwal">'+
      ic('trash',18)+'</button></div>';
  }).join(''):'<div class="small muted" style="margin-bottom:8px">Belum ada pesan terjadwal di hub.</div>';
  el.querySelectorAll('[data-sched-del]').forEach(function(b){
    b.onclick=function(){
      state.scheduled=state.scheduled.filter(function(x){
        return x.id!==b.getAttribute('data-sched-del');});
      renderSched();toast('Pesan terjadwal dihapus');
    };
  });
}
$('addSchedBtn').onclick=function(){
  var d=new Date(Date.now()+3600e3);
  var local=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  openSheet('<h3>Tambah pesan terjadwal</h3>'+
    '<div class="desc">Pesan dikirim otomatis ke ruang tujuan saat waktunya tiba, selama app terbuka.</div>'+
    '<div class="fld"><label>Isi pesan</label><textarea id="scText" rows="3" maxlength="500" '+
      'placeholder="Mis. Absen"></textarea></div>'+
    '<div class="fld"><label>Ruang tujuan</label><select id="scRoom">'+
      state.rooms.filter(function(r){return !r.archived;}).map(function(r){
        return '<option value="'+r.id+'">'+esc(r.name)+' ('+esc(r.type)+')</option>';}).join('')+
      '</select></div>'+
    '<div class="fld"><label>Waktu kirim</label><input id="scWhen" type="datetime-local" value="'+local+'" /></div>'+
    '<div class="actions"><button class="btn" id="scNo">Batal</button>'+
    '<button class="btn green" id="scYes">Jadwalkan</button></div>');
  $('scNo').onclick=closeSheet;
  $('scYes').onclick=function(){
    var text=$('scText').value.trim();if(!text){toast('Isi pesan belum diisi');return;}
    if(!$('scWhen').value){toast('Waktu kirim belum diisi');return;}
    state.scheduled.push({id:'sc'+nid(),text:text,roomId:$('scRoom').value,when:$('scWhen').value});
    closeSheet();renderSched();toast('Pesan terjadwal disimpan');
    logAct('Menjadwalkan pesan ke '+(room($('scRoom').value)||{}).name);
  };
};
setInterval(function(){
  var now=Date.now();
  var due=state.scheduled.filter(function(s){return new Date(s.when).getTime()<=now;});
  if(!due.length)return;
  state.scheduled=state.scheduled.filter(function(s){return new Date(s.when).getTime()>now;});
  due.forEach(function(s){
    if(!room(s.roomId))return;
    var msg=pushMessage(s.roomId,state.me.id,s.text,null);
    handleMyMessage(s.roomId,s.text,msg);
    toast('Pesan terjadwal terkirim ke '+room(s.roomId).name);
    logAct('Pesan terjadwal terkirim ke '+room(s.roomId).name);
  });
  renderSched();
},15000);

/* PIN */
$('pinBtn').onclick=function(){
  openSheet('<h3>'+(state.pin?'Ganti PIN':'Buat PIN')+'</h3>'+
    '<div class="desc">PIN 4 angka untuk mengunci app di perangkat ini.</div>'+
    '<div class="fld"><label>PIN baru</label><input id="pinInput" type="password" inputmode="numeric" '+
      'maxlength="4" placeholder="••••" style="letter-spacing:8px;text-align:center;font-size:22px" /></div>'+
    '<div class="actions"><button class="btn" id="pinNo">Batal</button>'+
    '<button class="btn green" id="pinYes">Simpan PIN</button></div>'+
    (state.pin?'<button class="menuitem danger" id="pinRemove" style="margin-top:8px">'+
      ic('trash',19)+' Hapus PIN</button>':''));
  $('pinNo').onclick=closeSheet;
  $('pinYes').onclick=function(){
    var v=$('pinInput').value.trim();
    if(!/^\d{4}$/.test(v)){toast('PIN harus 4 angka');return;}
    state.pin=v;closeSheet();renderSettings();toast('PIN aktif');
    logAct('Mengaktifkan kunci PIN');
  };
  var rm=$('pinRemove');
  if(rm)rm.onclick=function(){state.pin=null;closeSheet();renderSettings();
    toast('PIN dihapus');logAct('Menghapus kunci PIN');};
};
var lockEntry='';
function renderLock(){
  $('lockDots').querySelectorAll('i').forEach(function(d,i){
    d.classList.toggle('fill',i<lockEntry.length);
  });
}
$('lockPad').innerHTML=[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(function(k){
  return k===''?'<span></span>':'<button data-k="'+k+'">'+k+'</button>';
}).join('');
$('lockPad').querySelectorAll('button').forEach(function(b){
  b.onclick=function(){
    var k=b.getAttribute('data-k');
    if(k==='⌫')lockEntry=lockEntry.slice(0,-1);
    else if(lockEntry.length<4)lockEntry+=k;
    renderLock();buzz();
    if(lockEntry.length===4){
      setTimeout(function(){
        if(lockEntry===state.pin){
          $('lockScreen').classList.remove('open');lockEntry='';renderLock();
          toast('Terbuka. Halo lagi, '+state.me.name);
        }else{
          lockEntry='';renderLock();toast('PIN salah, coba lagi');
          if(navigator.vibrate)navigator.vibrate([60,40,60]);
        }
      },180);
    }
  };
});
$('lockNowBtn').onclick=function(){
  lockEntry='';renderLock();$('lockScreen').classList.add('open');
};

/* ================= login / ganti akun ================= */
var loggedOut=false;
function renderAccountBtn(){
  $('accountBtn').innerHTML=avatar(state.me.color,initials(state.me.name),true,true);
}
function ensurePrivateRoom(m){
  var r=state.rooms.filter(function(x){return x.type==='Privat'&&x.memberId===m.id;})[0];
  if(!r){
    r={id:'r-'+nid(),name:m.name,type:'Privat',memberId:m.id,color:m.color,
       initials:initials(m.name),archived:false,unread:0};
    var idx=state.rooms.filter(function(x){return x.type==='Privat';}).length;
    state.rooms.splice(idx,0,r);state.messages[r.id]=[];
  }
  r.name=m.name;r.initials=initials(m.name);r.color=m.color;
  return r;
}
function switchAccount(target){
  if(target.id===state.me.id){closeLogin();toast('Kamu sudah login sebagai '+target.name);return;}
  var old=state.me;
  if(!old.quota)old.quota={sisa:100,token:'1B',pakai:0,reset:'—',updated:nowTime()+' '+nowTime()};
  old.online=true;
  state.members=state.members.filter(function(m){return m.id!==target.id;});
  state.members.push(old);
  ensurePrivateRoom(old);
  target.online=true;
  state.me=target;
  loggedOut=false;
  if(ui.openRoom){var or=room(ui.openRoom);
    if(or&&or.type==='Privat'&&or.memberId===target.id)closeRoom();}
  closeLogin();
  renderAccountBtn();renderRooms();renderMembers();renderSettings();renderQuota();renderDashboard();
  if(ui.openRoom){renderRoomHead();renderMessages();}
  toast('Login sebagai '+target.name);
  logAct('Login sebagai '+target.name+' ('+target.handle+')');
}
function openLogin(fromLogout){
  $('loginTitle').textContent=fromLogout?'Login':'Login akun lain';
  $('loginClose').style.display=fromLogout?'none':'';
  var all=[state.me].concat(state.members);
  $('loginAccounts').innerHTML=all.map(function(m){
    var aktif=m.id===state.me.id&&!loggedOut;
    return '<button class="acctrow" data-login="'+m.id+'">'+
      avatar(m.color,initials(m.name),false,m.online)+
      '<span class="meta"><span class="name">'+esc(m.name)+'</span>'+
      '<span class="sub" style="display:block">'+esc(m.handle)+' · '+esc(m.role)+'</span></span>'+
      (aktif?'<span class="tag" style="background:var(--green-d);color:#86efac">Aktif</span>'
            :'<span class="tag">Login</span>')+'</button>';
  }).join('');
  $('loginAccounts').querySelectorAll('[data-login]').forEach(function(b){
    b.onclick=function(){
      var t=person(b.getAttribute('data-login'));
      if(!t)return;
      if(loggedOut&&t.id===state.me.id){
        loggedOut=false;closeLogin();toast('Login sebagai '+t.name);
        logAct('Login sebagai '+t.name+' ('+t.handle+')');return;
      }
      switchAccount(t);
    };
  });
  $('loginScreen').classList.add('open');
}
function closeLogin(){$('loginScreen').classList.remove('open');}
$('loginClose').innerHTML=ic('x',22);
$('loginClose').onclick=closeLogin;
$('accountBtn').onclick=function(){openLogin(false);};
$('loginOtherBtn').innerHTML=ic('userplus',17)+' Login akun lain';
$('loginOtherBtn').onclick=function(){openLogin(false);};
$('logoutBtn').textContent='Keluar';
$('logoutBtn').onclick=function(){
  loggedOut=true;closeRoom();switchTab('chat');
  logAct('Keluar dari akun '+state.me.name);
  openLogin(true);
};
$('loginNewBtn').onclick=function(){
  var name=$('loginName').value.trim();
  if(!name){toast('Nama akun belum diisi');$('loginName').focus();return;}
  var handle=$('loginHandle').value.trim()||('@'+name.toLowerCase().replace(/\s+/g,''));
  if(handle[0]!=='@')handle='@'+handle;
  var dup=[state.me].concat(state.members).filter(function(m){
    return m.handle.toLowerCase()===handle.toLowerCase();})[0];
  if(dup){toast('Akun '+handle+' sudah ada — ketuk namanya di atas untuk login');return;}
  var acct={id:'m'+nid(),name:name,handle:handle,role:'trusted',
    color:COLORS[([state.me].concat(state.members).length)%COLORS.length],online:true,
    quota:{sisa:100,token:'1B',pakai:0,reset:'—',updated:nowTime()+' '+nowTime()}};
  $('loginName').value='';$('loginHandle').value='';
  if(loggedOut){
    /* previous account stays a member; new account takes over */
    var old=state.me;
    if(!old.quota)old.quota={sisa:100,token:'1B',pakai:0,reset:'—',updated:nowTime()+' '+nowTime()};
    state.members.push(old);ensurePrivateRoom(old);
    state.me=acct;loggedOut=false;closeLogin();
    renderAccountBtn();renderRooms();renderMembers();renderSettings();renderQuota();renderDashboard();
    toast('Login sebagai '+acct.name);
    logAct('Login akun baru '+acct.name+' ('+acct.handle+')');
  }else{
    switchAccount(acct);
  }
};
