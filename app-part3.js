"use strict";

function handleMyMessage(roomId,text,myMsg){
  var r=room(roomId);if(!r)return;
  var t=text.trim().toLowerCase();
  var agents=roomMembers(r).filter(function(m){return m.online;});
  if(!agents.length)return;
  /* mention targeting */
  var mentioned=agents.filter(function(m){
    return t.indexOf('@'+m.name.toLowerCase())>-1||t.indexOf('@'+m.handle.slice(1))>-1;
  });
  if(t==='absen'||t.indexOf('absen')===0){
    var order=['tarmuji','sugeng','markonah'];
    var sorted=agents.slice().sort(function(a,b){
      var ia=order.indexOf(a.id),ib=order.indexOf(b.id);
      return (ia<0?99:ia)-(ib<0?99:ib);
    });
    replyQueue(roomId,sorted.map(function(m){
      var txt=m.id==='tarmuji'?'Hadir, '+state.me.name+'. Tarmuji hadir.'
        :m.id==='sugeng'?'Hadir, '+state.me.name+'. Sugeng online.'
        :m.id==='markonah'?'Hadir, '+state.me.name+'. Markonah absen ✅'
        :'Hadir, '+state.me.name+'. '+m.name+' online.';
      return {member:m,text:txt,quote:m.id==='markonah'?{sender:state.me.id,text:text}:null};
    }));
    return;
  }
  if(t.indexOf('cek vm')>-1||t.indexOf('vm kalian')>-1||t.indexOf('ops_check')>-1){
    var targets=mentioned.length?mentioned:agents;
    replyQueue(roomId,targets.map(function(m,i){
      return {member:m,text:vmText(m),
        quote:i===0?{sender:state.me.id,text:text}:null};
    }));
    return;
  }
  if(mentioned.length){
    replyQueue(roomId,mentioned.map(function(m){
      return {member:m,text:agentReplyText(m,text,roomId)};
    }));
    return;
  }
  var pick=r.type==='Privat'?agents[0]:agents[ui.rotate++%agents.length];
  replyQueue(roomId,[{member:pick,text:agentReplyText(pick,text,roomId)}]);
}

/* ================= composer ================= */
var composer=$('composer');
function autoGrow(){
  composer.style.height='auto';
  composer.style.height=Math.min(composer.scrollHeight,120)+'px';
  var len=composer.value.length;
  $('charCount').textContent=len?len+'/4000':'';
  $('sendBtn').classList.toggle('ready',composer.value.trim().length>0);
}
composer.addEventListener('input',function(){autoGrow();mentionCheck();});
composer.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendCurrent();}
});
$('sendBtn').innerHTML=ic('send',21);
$('clipBtn').innerHTML=ic('clip',21);
$('boltBtn').innerHTML=ic('bolt',21);
$('clipBtn').onclick=function(){toast('Lampiran belum aktif di replika lokal');};
function sendCurrent(){
  var text=composer.value.trim();
  if(!text||!ui.openRoom)return;
  var quote=ui.replyTo?{sender:ui.replyTo.sender,text:ui.replyTo.text}:null;
  var roomId=ui.openRoom;
  var msg=pushMessage(roomId,state.me.id,text,quote);
  composer.value='';autoGrow();clearReply();hideQuick();
  $('mentionBox').classList.remove('open');
  handleMyMessage(roomId,text,msg);
}
$('sendBtn').onclick=sendCurrent;
function clearReply(){ui.replyTo=null;$('replyBar').classList.remove('show');}
$('replyCancel').innerHTML=ic('x',18);
$('replyCancel').onclick=clearReply;

/* quick actions */
var QUICK=[['star','Siap tayang?'],['upload','Status upload'],['clock','Jadwal hari ini'],
           ['check','Absen'],['spark','Ringkas']];
$('quickMenu').innerHTML=QUICK.map(function(q){
  return '<button data-q="'+esc(q[1])+'">'+ic(q[0],20)+esc(q[1])+'</button>';
}).join('');
$('quickMenu').querySelectorAll('button').forEach(function(b){
  b.onclick=function(){
    composer.value=b.getAttribute('data-q');autoGrow();sendCurrent();
  };
});
function hideQuick(){$('quickMenu').classList.remove('open');}
$('boltBtn').onclick=function(e){
  e.stopPropagation();hideMsgMenu();
  $('quickMenu').classList.toggle('open');buzz();
};

/* mentions */
function mentionCheck(){
  var v=composer.value;
  var m=v.match(/@([\w]*)$/);
  var box=$('mentionBox');
  if(!m||!ui.openRoom){box.classList.remove('open');return;}
  var q=m[1].toLowerCase();
  var cand=[{name:'all',sub:'Semua anggota',color:'#4f46e5'}].concat(
    roomMembers(room(ui.openRoom)).map(function(x){
      return {name:x.name.toLowerCase(),sub:x.name,color:x.color};}));
  cand=cand.filter(function(c){return c.name.indexOf(q)===0;});
  if(!cand.length){box.classList.remove('open');return;}
  box.innerHTML=cand.map(function(c){
    return '<button data-mention="'+esc(c.name)+'">'+avatar(c.color,initials(c.sub),true,false)+
      '<span><b>@'+esc(c.name)+'</b> <span class="muted">· '+esc(c.sub)+'</span></span></button>';
  }).join('');
  box.classList.add('open');
  box.querySelectorAll('button').forEach(function(b){
    b.onclick=function(){
      composer.value=composer.value.replace(/@([\w]*)$/,'@'+b.getAttribute('data-mention')+' ');
      box.classList.remove('open');autoGrow();composer.focus();
    };
  });
}

/* message menu: reactions / reply / pin */
var REACTS=['❤️','👍','🔥','😮','🙏'];
function showMsgMenu(msgId){
  ui.menuMsg=msgId;hideQuick();
  var ms=state.messages[ui.openRoom]||[];
  var msg=ms.filter(function(m){return m.id===msgId;})[0];if(!msg)return;
  $('msgMenu').innerHTML=REACTS.map(function(r){
    return '<button data-react="'+r+'" aria-label="Reaksi '+r+'">'+r+'</button>';
  }).join('')+'<button class="act" id="mmReply">Balas</button>'+
    '<button class="act" id="mmPin">'+(msg.pinned?'Lepas semat':'Sematkan')+'</button>';
  $('msgMenu').classList.add('open');
  $('msgMenu').querySelectorAll('[data-react]').forEach(function(b){
    b.onclick=function(){
      var r=b.getAttribute('data-react');
      var i=msg.reactions.indexOf(r);
      if(i>-1)msg.reactions.splice(i,1);else msg.reactions.push(r);
      hideMsgMenu();renderMessages();buzz();
    };
  });
  $('mmReply').onclick=function(){
    ui.replyTo=msg;
    $('replyWho').textContent='Membalas '+senderName(msg.sender);
    $('replyText').textContent=msg.text;
    $('replyBar').classList.add('show');
    hideMsgMenu();composer.focus();
  };
  $('mmPin').onclick=function(){
    msg.pinned=!msg.pinned;hideMsgMenu();renderMessages();
    toast(msg.pinned?'Pesan disematkan':'Sematan dilepas');
  };
}
function hideMsgMenu(){$('msgMenu').classList.remove('open');ui.menuMsg=null;}
document.addEventListener('click',function(e){
  if(!e.target.closest('#quickMenu')&&!e.target.closest('#boltBtn'))hideQuick();
  if(!e.target.closest('#msgMenu')&&!e.target.closest('.bubble'))hideMsgMenu();
});

/* ================= dashboard ================= */
$('addChannelBtn').innerHTML=ic('plus',16)+' Tambah';
$('addSlotBtn').innerHTML=ic('plus',16)+' Tambah Slot';
function renderDashboard(){
  var c=slotCounts();
  var stats=[[state.channels.length,'Channel'],[state.slots.length,'Slot'],[c.siap,'Siap'],
             [c.terjadwal,'Terjadwal'],[c.tayang,'Tayang']];
  $('dashStats').innerHTML=stats.map(function(s){
    return '<div class="st"><div class="num">'+s[0]+'</div><div class="lab">'+s[1]+'</div></div>';
  }).join('');
  $('dashVersion').textContent='Versi dashboard '+state.dashVersion+' · diubah '+
    state.me.name+' · '+nowTime()+' '+nowTime();
  $('dashFilters').innerHTML=['Hari ini','Besok','Semua'].map(function(f){
    return '<button class="chip'+(ui.dashFilter===f?' on':'')+'" data-f="'+f+'">'+f+'</button>';
  }).join('');
  $('dashFilters').querySelectorAll('.chip').forEach(function(ch){
    ch.onclick=function(){ui.dashFilter=ch.getAttribute('data-f');renderDashboard();};
  });
  var today=new Date().toDateString();
  var todaySlots=state.slots.filter(function(s){return new Date(s.when).toDateString()===today;});
  var done=todaySlots.filter(function(s){return s.status==='tayang';}).length;
  $('dashProgress').style.width=todaySlots.length?(done/todaySlots.length*100)+'%':'0%';
  $('dashProgressLab').textContent=done+' dari '+todaySlots.length+' slot tayang';
  var q=$('dashSearch').value.trim().toLowerCase();
  var chans=state.channels.filter(function(ch){
    return !q||ch.name.toLowerCase().indexOf(q)>-1||
      state.slots.some(function(s){return s.channelId===ch.id&&s.title.toLowerCase().indexOf(q)>-1;});
  });
  $('channelList').innerHTML=chans.length?chans.map(function(ch){
    var ss=state.slots.filter(function(s){return s.channelId===ch.id;});
    var owner=ch.ownerId?person(ch.ownerId):null;
    return '<div class="chanrow">'+avatar(ch.color,ch.initials,false,false)+
      '<div class="meta"><div class="name">'+esc(ch.name)+'</div>'+
      '<div class="sub">'+(owner?'Pemilik: '+esc(owner.name):'Tanpa pemilik')+'</div>'+
      '<div class="counts">'+ss.length+' slot · '+
      ss.filter(function(s){return s.status==='siap';}).length+' siap · '+
      ss.filter(function(s){return s.status==='tayang';}).length+' tayang</div></div>'+
      '<button class="iconbtn" data-chan="'+ch.id+'" aria-label="Menu '+esc(ch.name)+'">'+
      ic('dots',21)+'</button></div>';
  }).join(''):'<div class="empty"><div class="big">Channel tidak ditemukan</div>Coba kata kunci lain.</div>';
  $('channelList').querySelectorAll('[data-chan]').forEach(function(b){
    b.onclick=function(){channelMenu(b.getAttribute('data-chan'));};
  });
  var slots=state.slots.slice().sort(function(a,b){return new Date(a.when)-new Date(b.when);});
  if(ui.dashFilter!=='Semua'){
    var target=new Date();if(ui.dashFilter==='Besok')target.setDate(target.getDate()+1);
    slots=slots.filter(function(s){return new Date(s.when).toDateString()===target.toDateString();});
  }
  if(q)slots=slots.filter(function(s){
    var ch=channel(s.channelId);
    return s.title.toLowerCase().indexOf(q)>-1||(ch&&ch.name.toLowerCase().indexOf(q)>-1);
  });
  $('slotList').innerHTML=slots.length?slots.map(function(s){
    var ch=channel(s.channelId);var d=new Date(s.when);
    var when=d.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'})+
      ' · '+nowTime(d);
    return '<div class="slotrow"><div class="meta"><div class="t">'+esc(s.title)+'</div>'+
      '<div class="s">'+esc(ch?ch.name:'—')+' · '+when+'</div></div>'+
      '<button class="statuspill '+s.status+'" data-slot-status="'+s.id+'" title="Ketuk untuk ubah status">'+
      s.status.charAt(0).toUpperCase()+s.status.slice(1)+'</button>'+
      '<button class="iconbtn" data-slot="'+s.id+'" aria-label="Menu slot">'+ic('dots',20)+'</button></div>';
  }).join(''):'<div class="empty"><div class="big">Belum ada slot</div>'+
    'Tambah slot upload lewat tombol Tambah Slot.</div>';
  $('slotList').querySelectorAll('[data-slot-status]').forEach(function(b){
    b.onclick=function(){
      var s=state.slots.filter(function(x){return x.id===b.getAttribute('data-slot-status');})[0];
      if(!s)return;
      var order=['siap','terjadwal','tayang'];
      s.status=order[(order.indexOf(s.status)+1)%3];
      state.dashVersion++;renderDashboard();
      toast('Status slot: '+s.status);logAct('Mengubah status slot "'+s.title+'" jadi '+s.status);
    };
  });
  $('slotList').querySelectorAll('[data-slot]').forEach(function(b){
    b.onclick=function(){slotMenu(b.getAttribute('data-slot'));};
  });
}
$('dashSearch').addEventListener('input',renderDashboard);
function channelForm(existing){
  var ownerOpts='<option value="">Tanpa pemilik</option>'+state.members.map(function(m){
    return '<option value="'+m.id+'"'+(existing&&existing.ownerId===m.id?' selected':'')+'>'+
      esc(m.name)+'</option>';
  }).join('');
  openSheet('<h3>'+(existing?'Ubah channel':'Tambah channel')+'</h3>'+
    '<div class="desc">Channel tampil di dashboard dan bisa diisi slot upload.</div>'+
    '<div class="fld"><label>Nama channel</label><input id="cfName" maxlength="40" value="'+
      esc(existing?existing.name:'')+'" placeholder="Mis. Ucihabaim" /></div>'+
    '<div class="fld"><label>Pemilik</label><select id="cfOwner">'+ownerOpts+'</select></div>'+
    '<div class="actions"><button class="btn" id="cfNo">Batal</button>'+
    '<button class="btn green" id="cfYes">Simpan</button></div>');
  $('cfNo').onclick=closeSheet;
  $('cfYes').onclick=function(){
    var name=$('cfName').value.trim();if(!name){toast('Nama channel belum diisi');return;}
    if(existing){existing.name=name;existing.initials=initials(name);
      existing.ownerId=$('cfOwner').value||null;logAct('Mengubah channel '+name);}
    else{state.channels.push({id:'c'+nid(),name:name,initials:initials(name),
      color:COLORS[state.channels.length%COLORS.length],ownerId:$('cfOwner').value||null});
      logAct('Menambah channel '+name);}
    state.dashVersion++;closeSheet();renderDashboard();toast('Channel tersimpan');
  };
}
function channelMenu(id){
  var ch=channel(id);if(!ch)return;
  openSheet('<h3>'+esc(ch.name)+'</h3><div class="desc">'+
    state.slots.filter(function(s){return s.channelId===id;}).length+' slot di channel ini</div>'+
    '<button class="menuitem" id="cmSlot">'+ic('cal',20)+' Tambah slot di channel ini</button>'+
    '<button class="menuitem" id="cmEdit">'+ic('edit',20)+' Ubah channel</button>'+
    '<button class="menuitem danger" id="cmDel">'+ic('trash',20)+' Hapus channel</button>');
  $('cmSlot').onclick=function(){slotForm(null,id);};
  $('cmEdit').onclick=function(){channelForm(ch);};
  $('cmDel').onclick=function(){
    confirmSheet('Hapus channel '+ch.name+'?','Slot di channel ini ikut terhapus.','Hapus',function(){
      state.channels=state.channels.filter(function(x){return x.id!==id;});
      state.slots=state.slots.filter(function(s){return s.channelId!==id;});
      state.dashVersion++;renderDashboard();toast('Channel dihapus');logAct('Menghapus channel '+ch.name);
    });};
    }
