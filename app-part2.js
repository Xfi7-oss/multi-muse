"use strict";

function roomForm(type,existing){
  openSheet('<h3>'+(existing?'Ganti nama ruang':'Buat ruang baru')+'</h3>'+
    '<div class="desc">'+(existing?'Nama baru langsung tampil di daftar ruang.':
      'Ruang grup untuk ngobrol bareng semua anggota hub.')+'</div>'+
    '<div class="fld"><label>Nama ruang</label><input id="rfName" value="'+
      esc(existing?existing.name:'')+'" placeholder="Mis. Divisi 3" maxlength="40" /></div>'+
    (existing?'':'<div class="fld"><label>Tipe</label><select id="rfType">'+
      ['Grup','Divisi','Utama'].map(function(t){
        return '<option'+(t===type?' selected':'')+'>'+t+'</option>';}).join('')+'</select></div>')+
    '<div class="actions"><button class="btn" id="rfNo">Batal</button>'+
    '<button class="btn green" id="rfYes">'+(existing?'Simpan':'Buat ruang')+'</button></div>');
  $('rfNo').onclick=closeSheet;
  $('rfYes').onclick=function(){
    var name=$('rfName').value.trim();
    if(!name){toast('Nama ruang belum diisi');return;}
    if(existing){existing.name=name;existing.initials=initials(name);logAct('Mengganti nama ruang jadi '+name);}
    else{
      var t=$('rfType').value;
      var r={id:'r-'+nid(),name:name,type:t,color:COLORS[state.rooms.length%COLORS.length],
             initials:initials(name),archived:false,unread:0};
      state.rooms.push(r);state.messages[r.id]=[];logAct('Membuat ruang '+name);
    }
    closeSheet();renderRooms();toast('Ruang tersimpan');
  };
  setTimeout(function(){$('rfName').focus();},80);
}
$('newRoomBtn').innerHTML=ic('plus',23);
$('newRoomBtn').onclick=function(){roomForm('Grup');};
function renderSoundBtn(){$('soundBtn').innerHTML=ic(state.settings.sound?'volume':'mute',22);
  $('soundBtn').style.color=state.settings.sound?'var(--accent)':'var(--muted)';}
$('soundBtn').onclick=function(){state.settings.sound=!state.settings.sound;renderSoundBtn();
  toast(state.settings.sound?'Suara notifikasi nyala':'Suara notifikasi mati');};

/* ================= room / messages ================= */
function roomMembers(r){
  if(r.type==='Privat'){var m=member(r.memberId);return m?[m]:[];}
  return state.members;
}
function openRoom(id){
  var r=room(id);if(!r)return;
  ui.openRoom=id;ui.roomChip='Semua';ui.replyTo=null;r.unread=0;
  $('roomView').classList.add('open');
  $('roomSearchBar').style.display='none';$('roomSearchInput').value='';
  renderRoomHead();renderRoomChips();renderMessages();renderRooms();
  setTimeout(function(){var m=$('msgList');m.scrollTop=m.scrollHeight;},30);
}
function closeRoom(){
  ui.openRoom=null;$('roomView').classList.remove('open');
  hideQuick();hideMsgMenu();renderRooms();
}
$('roomBack').innerHTML=ic('back',24);
$('roomBack').onclick=closeRoom;
$('roomSearchBtn').innerHTML=ic('search',21);
$('roomMenuBtn').innerHTML=ic('dots',21);
$('roomSearchBtn').onclick=function(){
  var bar=$('roomSearchBar');
  bar.style.display=bar.style.display==='none'?'flex':'none';
  if(bar.style.display==='flex')$('roomSearchInput').focus();
  else{$('roomSearchInput').value='';renderMessages();}
};
$('roomSearchInput').addEventListener('input',renderMessages);
$('roomMenuBtn').onclick=function(){if(ui.openRoom)roomMenu(ui.openRoom);};
function renderRoomHead(){
  var r=room(ui.openRoom);if(!r)return;
  var ms=roomMembers(r);
  $('roomAvatar').innerHTML=avatar(r.color,r.initials,true,
    r.type==='Privat'&&ms[0]&&ms[0].online);
  $('roomName').textContent=r.name;
  $('roomSub').textContent=r.type==='Privat'
    ?((ms[0]?ms[0].handle+' · ':'')+(ms[0]&&ms[0].online?'Online':'Offline'))
    :((ms.length+1)+' anggota · mode simulasi');
}
function renderRoomChips(){
  $('roomChips').innerHTML=['Semua','Tersemat','Reaksi'].map(function(c){
    return '<button class="chip'+(ui.roomChip===c?' on':'')+'" data-c="'+c+'">'+c+'</button>';
  }).join('');
  $('roomChips').querySelectorAll('.chip').forEach(function(c){
    c.onclick=function(){ui.roomChip=c.getAttribute('data-c');renderRoomChips();renderMessages();};
  });
}
function visibleMessages(){
  var ms=(state.messages[ui.openRoom]||[]).slice();
  var q=$('roomSearchInput').value.trim().toLowerCase();
  if(ui.roomChip==='Tersemat')ms=ms.filter(function(m){return m.pinned;});
  if(ui.roomChip==='Reaksi')ms=ms.filter(function(m){return m.reactions&&m.reactions.length;});
  if(q)ms=ms.filter(function(m){return m.text.toLowerCase().indexOf(q)>-1;});
  return ms;
}
function renderMessages(){
  if(!ui.openRoom)return;
  var r=room(ui.openRoom);
  var ms=visibleMessages();
  var html='<div class="datepill"><span>'+todayLabel()+'</span></div>';
  if(!ms.length){
    html+='<div class="roomempty"><div class="ic">'+ic('chat',29)+'</div>'+
      '<div style="font-weight:800;font-size:17px;margin-bottom:6px">'+
      (ui.roomChip==='Semua'&&!$('roomSearchInput').value?'Belum ada pesan':'Tidak ada hasil')+'</div>'+
      '<div class="small muted">'+(ui.roomChip==='Semua'&&!$('roomSearchInput').value
        ?'Kirim pesan pertama di ruang ini.':'Coba filter atau kata kunci lain.')+'</div></div>';
  }
  html+=ms.map(function(m){
    var me=m.sender===state.me.id;
    var snd=me?null:member(m.sender);
    var quote=m.quote?'<div class="quote"><b>'+esc(senderName(m.quote.sender))+'</b><span>'+
      esc(m.quote.text.length>90?m.quote.text.slice(0,90)+'…':m.quote.text)+'</span></div>':'';
    var reacts=(m.reactions&&m.reactions.length)
      ?'<div class="reacts">'+m.reactions.map(esc).join('')+'</div>':'';
    return '<div class="msgrow'+(me?' me':'')+'" data-msg="'+m.id+'">'+
      (me?'':avatar(snd?snd.color:'#555',snd?initials(snd.name):'?',true,snd&&snd.online))+
      '<div class="bubble" style="'+(reacts?'margin-bottom:12px':'')+'">'+
      (m.pinned?'<div class="pinmark">'+ic('pin',11)+' Disematkan</div>':'')+
      (me?'':'<div class="who" style="color:'+(snd?snd.color:'#aaa')+'">'+esc(senderName(m.sender))+'</div>')+
      quote+'<div class="txt">'+esc(m.text)+'</div>'+
      '<div class="foot"><span>'+m.time+'</span>'+(me?'<span>✓✓'+(m.reads?' '+m.reads:'')+'</span>':'')+'</div>'+
      reacts+'</div></div>';
  }).join('');
  if(ui.typing)html+='<div class="typing"><span>'+esc(ui.typing)+' mengetik</span>'+
    '<span class="dots"><i></i><i></i><i></i></span></div>';
  $('msgList').innerHTML=html;
  $('msgList').querySelectorAll('[data-msg]').forEach(function(el){
    el.querySelector('.bubble').onclick=function(){
      showMsgMenu(Number(el.getAttribute('data-msg')));
    };
  });
}
function scrollMsgs(){var m=$('msgList');m.scrollTop=m.scrollHeight;}
function pushMessage(roomId,sender,text,quote){
  var msg={id:nid(),sender:sender,text:text,time:nowTime(),quote:quote||null,
           reactions:[],pinned:false,reads:sender===state.me.id?state.members.length:0};
  state.messages[roomId].push(msg);
  if(ui.openRoom===roomId){renderMessages();scrollMsgs();}
  else{var r=room(roomId);if(r&&sender!==state.me.id)r.unread++;}
  renderRooms();
  return msg;
}

/* ================= simulated agents ================= */
var VM={
 markonah:'Siap '+state.me.name+', VM Markonah sudah dicek:\n\n'+
  '• Sistem: Ubuntu 24.04.5 LTS, kernel Linux 7.0.0-56-generic x86_64\n'+
  '• Uptime: 1 jam 1 menit, load average 1,94 / 1,81 / 1,87\n'+
  '• CPU: 4 core — AMD EPYC 9D64 88-Core Processor\n'+
  '• RAM: 7,8 GiB total, terpakai 7,3 GiB, available 525 MiB; swap 1,0 GiB (terpakai 343 MiB)\n'+
  '• Disk: / 7,5 GB (terpakai 6%), /home/hatch 150 GB (terpakai 24 GB / 16%, sisa 127 GB)\n\n'+
  'Catatan: RAM lagi cukup penuh, available tinggal ~525 MiB.',
 sugeng:'OPS_CHECK — VM Sugeng\n\nSistem\n• Hostname: htch-runtime\n• OS: Ubuntu 24.04.5 LTS\n'+
  '• Kernel: 7.0.0-56-generic\n• CPU: AMD EPYC 9D64 88-Core Processor (4 core)\n\n'+
  'Uptime: up 1 hour, 0 minutes\nLoad: 0.98 / 0.68 / 0.54\n\nDisk\n'+
  '• Root: 7.5G bebas dari 7.5G (2% terpakai)\n• Home: 149G bebas dari 150G (1% terpakai)\n\nRAM\n'+
  '• Total: 7997 MB\n• Terpakai: 7436 MB\n• Available: 561 MB\n• Swap terpakai: 393 MB dari 1023 MB',
 tarmuji:'OPS_CHECK — VM Tarmuji\n\nSistem\n• Hostname: htch-runtime\n• OS: Ubuntu 24.04.5 LTS\n'+
  '• Kernel: 7.0.0-56-generic\n• CPU: AMD EPYC 9D25 126-Core Processor (4 core)\n\n'+
  'Uptime: 1 jam 9 menit\nLoad: 0.83 / 0.40 / 0.29\n\nDisk\n'+
  '• Root: 7.5G bebas dari 7.5G (2% terpakai)\n• Home: 149G bebas dari 150G (1% terpakai)\n\nRAM\n'+
  '• Total: 7.997 MB\n• Terpakai: 7.393 MB\n• Available: 604 MB\n• Swap terpakai: 374 MB dari 1023 MB'
};
function vmText(m){
  if(VM[m.id])return VM[m.id].replace('Siap Fikar','Siap '+state.me.name);
  return 'OPS_CHECK — VM '+m.name+'\n\nSistem\n• Hostname: htch-runtime\n• OS: Ubuntu 24.04.5 LTS\n'+
    '• Kernel: 7.0.0-56-generic\n• CPU: AMD EPYC (4 core)\n\nUptime: 1 jam 4 menit\nLoad: 0.71 / 0.45 / 0.30\n\n'+
    'Disk\n• Root: 7.5G bebas dari 7.5G (2% terpakai)\n• Home: 149G bebas dari 150G (1% terpakai)\n\n'+
    'RAM\n• Total: 7.997 MB\n• Terpakai: 7.210 MB\n• Available: 787 MB';
}
function slotCounts(){
  var c={siap:0,terjadwal:0,tayang:0};
  state.slots.forEach(function(s){c[s.status]++;});
  return c;
}
function dashAnswer(kind){
  var c=slotCounts();
  if(kind==='siap'){
    if(!state.slots.length)return 'Belum ada slot di dashboard, '+state.me.name+
      '. '+state.channels.length+' channel terdaftar, semuanya masih 0 slot. Tambah slot dulu di tab Dashboard ya.';
    return 'Status kesiapan: '+c.siap+' siap, '+c.terjadwal+' terjadwal, '+c.tayang+
      ' sudah tayang dari total '+state.slots.length+' slot di '+state.channels.length+' channel.';
  }
  if(kind==='upload'){
    if(!state.slots.length)return 'Status upload: belum ada slot yang dijadwalkan di '+
      state.channels.map(function(x){return x.name;}).join(', ')+'.';
    return state.channels.map(function(ch){
      var ss=state.slots.filter(function(s){return s.channelId===ch.id;});
      return '• '+ch.name+': '+ss.length+' slot · '+
        ss.filter(function(s){return s.status==='siap';}).length+' siap · '+
        ss.filter(function(s){return s.status==='tayang';}).length+' tayang';
    }).join('\n');
  }
  if(kind==='jadwal'){
    var today=new Date().toDateString();
    var list=state.slots.filter(function(s){return new Date(s.when).toDateString()===today;})
      .sort(function(a,b){return new Date(a.when)-new Date(b.when);});
    if(!list.length)return 'Jadwal hari ini kosong, '+state.me.name+'. Belum ada slot tayang untuk hari ini.';
    return 'Jadwal hari ini:\n'+list.map(function(s){
      var ch=channel(s.channelId);
      return '• '+nowTime(new Date(s.when))+' — '+(ch?ch.name:'Channel')+': '+s.title+
        ' ('+s.status+')';
    }).join('\n');
  }
  return '';
}
function agentReplyText(m,text,roomId){
  var t=text.toLowerCase();
  if(t.indexOf('siap tayang')>-1)return dashAnswer('siap');
  if(t.indexOf('status upload')>-1)return 'Status upload:\n'+dashAnswer('upload');
  if(t.indexOf('jadwal hari ini')>-1)return dashAnswer('jadwal');
  if(t.indexOf('kuota')>-1&&m.quota)return 'Kuota '+m.name+' sisa '+m.quota.sisa+
    '% (token '+m.quota.token+'). Reset kuota gratis: '+m.quota.reset+'.';
  if(t.indexOf('ringkas')>-1){
    var ms=state.messages[roomId]||[];
    var mine=ms.filter(function(x){return x.sender===state.me.id;}).length;
    return 'Ringkasan ruang '+(room(roomId)?room(roomId).name:'ini')+': '+ms.length+
      ' pesan ('+mine+' dari kamu). Terakhir dibahas: "'+
      (ms.length?ms[ms.length-1].text.slice(0,80):'—')+'". Semua anggota online.';
  }
  if(/^(halo|hai|hei|pagi|siang|sore|malam)\b/.test(t))
    return 'Halo, '+state.me.name+'. '+m.name+' di sini, siap bantu. Mau cek apa hari ini?';
  if(t.indexOf('terima kasih')>-1||t.indexOf('makasih')>-1)
    return 'Sama-sama, '+state.me.name+'. Kabari aja kalau ada yang perlu dicek lagi.';
  if(t.indexOf('channel')>-1)
    return 'Channel terdaftar: '+state.channels.map(function(c){return c.name;}).join(', ')+
      '. Total '+state.slots.length+' slot di dashboard.';
  var templates=[
    'Siap, '+state.me.name+'. Pesanmu aku catat di ruang ini.',
    'Oke, '+state.me.name+', sudah kuterima. Aku pantau dari sini.',
    'Siap. Kalau mau, aku bisa cek status upload atau jadwal hari ini sekalian.',
    'Diterima, '+state.me.name+'. '+m.name+' standby.'
  ];
  return templates[Math.floor(Math.random()*templates.length)];
}
function replyQueue(roomId,items){
  /* items: [{member, text, quote}] sent sequentially with typing indicator */
  if(!items.length)return;
  var item=items[0];
  setTimeout(function(){
    ui.typing=item.member.name;
    if(ui.openRoom===roomId){renderMessages();scrollMsgs();}
    setTimeout(function(){
      ui.typing=null;
      pushMessage(roomId,item.member.id,item.text,item.quote||null);
      if(state.settings.sound&&window.AudioContext){/* silent by design */}
      replyQueue(roomId,items.slice(1));
    },950+Math.min(item.text.length*4,1400));
  },420);
                                             }
