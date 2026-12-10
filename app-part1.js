"use strict";
/* ================= icons ================= */
var P={
 chat:'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
 dash:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
 gauge:'M12 15l4-6M5 19a9 9 0 1 1 14 0',
 users:'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
 gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
 search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
 plus:'M12 5v14M5 12h14',
 dots:'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
 back:'M15 18l-6-6 6-6',
 send:'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
 clip:'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48',
 bolt:'M13 2L3 14h7l-1 8 10-12h-7l1-8z',
 star:'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
 upload:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
 clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
 check:'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
 spark:'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
 edit:'M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z',
 trash:'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
 bell:'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
 volume:'M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14',
 mute:'M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6',
 refresh:'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
 userplus:'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6',
 pin:'M12 17v5M9 3h6l1 7 3 3H5l3-3 1-7z',
 archive:'M21 8v13H3V8M1 3h22v5H1zM10 12h4',
 cal:'M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18',
 x:'M18 6L6 18M6 6l12 12',
 reply:'M9 17l-5-5 5-5M4 12h9a7 7 0 0 1 7 7v1',
 db:'M12 8c4.97 0 9-1.34 9-3s-4.03-3-9-3-9 1.34-9 3 4.03 3 9 3zM21 12c0 1.66-4.03 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5'
};
function ic(n,s){s=s||22;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+P[n]+'"/></svg>';}
document.querySelectorAll('[data-ic]').forEach(function(el){el.innerHTML=ic(el.getAttribute('data-ic'),19);});

/* ================= data ================= */
var uid=100; function nid(){return ++uid;}
var COLORS=['#0d9488','#14b8a6','#f97316','#a21caf','#2563eb','#16a34a','#db2777','#d97706','#7c3aed','#0891b2'];
var state={
  me:{id:'fikar',name:'Fikar',handle:'@fikar',role:'Pemilik',color:'#a21caf',online:true},
  members:[
    {id:'markonah',name:'Markonah',handle:'@markonah',role:'trusted',color:'#0d9488',online:true,
     quota:{sisa:91,token:'20B',pakai:2,reset:'Rab, 16 Des · 06.40',updated:'10.05 10.05'}},
    {id:'sugeng',name:'Sugeng',handle:'@sugeng',role:'trusted',color:'#14b8a6',online:true,
     quota:{sisa:78,token:'2B',pakai:0,reset:'Sel, 15 Des · 03.55',updated:'10.05 10.05'}},
    {id:'tarmuji',name:'Tarmuji',handle:'@tarmuji',role:'trusted',color:'#f97316',online:true,
     quota:{sisa:95,token:'1B',pakai:0,reset:'Rab, 16 Des · 01.11',updated:'10.05 10.06'}}
  ],
  rooms:[
    {id:'r-markonah',name:'Markonah',type:'Privat',memberId:'markonah',color:'#0d9488',initials:'M',archived:false,unread:0},
    {id:'r-sugeng',name:'Sugeng',type:'Privat',memberId:'sugeng',color:'#14b8a6',initials:'S',archived:false,unread:0},
    {id:'r-tarmuji',name:'Tarmuji',type:'Privat',memberId:'tarmuji',color:'#f97316',initials:'T',archived:false,unread:0},
    {id:'r-utama',name:'Utama',type:'Utama',color:'#16a34a',initials:'U',archived:false,unread:0},
    {id:'r-multi',name:'Multi Muse',type:'Grup',color:'#c026d3',initials:'MM',archived:false,unread:0},
    {id:'r-div1',name:'Divisi 1',type:'Divisi',color:'#4f46e5',initials:'D1',archived:false,unread:0},
    {id:'r-div2',name:'Divisi 2',type:'Divisi',color:'#0d9488',initials:'D2',archived:false,unread:0}
  ],
  messages:{},
  channels:[
    {id:'c1',name:'Diorama Cerita',initials:'DC',color:'#57534e',ownerId:null},
    {id:'c2',name:'Angker Story',initials:'AS',color:'#831843',ownerId:null},
    {id:'c3',name:'Jendela Misteri',initials:'JM',color:'#1e3a5f',ownerId:null}
  ],
  slots:[],
  scheduled:[],
  activity:[],
  dashVersion:20,
  settings:{battery:false,anim:true,vibrate:true,theme:'Indigo',sound:true},
  pin:null
};
state.rooms.forEach(function(r){state.messages[r.id]=[];});
var ui={tab:'chat',roomFilter:'Semua',dashFilter:'Semua',memberFilter:'Semua',
        openRoom:null,roomChip:'Semua',replyTo:null,menuMsg:null,rotate:0};

/* ================= helpers ================= */
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function member(id){return state.members.filter(function(m){return m.id===id;})[0]||null;}
function room(id){return state.rooms.filter(function(r){return r.id===id;})[0]||null;}
function channel(id){return state.channels.filter(function(c){return c.id===id;})[0]||null;}
function person(id){return state.me.id===id?state.me:member(id);}
function senderName(id){var p=person(id);return p?p.name:'Anggota';}
function nowTime(d){d=d||new Date();return String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0');}
function todayLabel(){return new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
function initials(name){return name.trim().split(/\s+/).slice(0,2).map(function(w){return w[0];}).join('').toUpperCase()||'?';}
function avatar(color,ini,sm,dot){
  return '<div class="av'+(sm?' sm':'')+'" style="background:'+color+'">'+esc(ini)+
    (dot?'<span class="dot"></span>':'')+'</div>';
}
var toastTimer=null;
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove('show');},2600);}
function logAct(text){state.activity.unshift({time:nowTime(),text:text});
  if(state.activity.length>30)state.activity.pop();renderActivity();}
function buzz(){if(state.settings.vibrate&&navigator.vibrate)navigator.vibrate(12);}

/* ================= sheet ================= */
function openSheet(html){$('sheet').innerHTML='<div class="grab"></div>'+html;$('scrim').classList.add('open');}
function closeSheet(){$('scrim').classList.remove('open');}
$('scrim').addEventListener('click',function(e){if(e.target===this)closeSheet();});
function confirmSheet(title,desc,okLabel,onOk){
  openSheet('<h3>'+esc(title)+'</h3><div class="desc">'+esc(desc)+'</div>'+
    '<div class="actions"><button class="btn" id="cfNo">Batal</button>'+
    '<button class="btn red" id="cfYes">'+esc(okLabel)+'</button></div>');
  $('cfNo').onclick=closeSheet;
  $('cfYes').onclick=function(){closeSheet();onOk();};
}

/* ================= navigation ================= */
var TABS=[['chat','Chat','chat'],['dashboard','Dashboard','dash'],['kuota','Kuota','gauge'],
          ['anggota','Anggota','users'],['pengaturan','Pengaturan','gear']];
function renderNav(){
  $('bottomNav').innerHTML=TABS.map(function(t){
    return '<button data-tab="'+t[0]+'" class="'+(ui.tab===t[0]?'on':'')+'">'+ic(t[2],23)+t[1]+'</button>';
  }).join('');
  $('bottomNav').querySelectorAll('button').forEach(function(b){
    b.onclick=function(){switchTab(b.getAttribute('data-tab'));};
  });
}
function switchTab(tab){
  ui.tab=tab;buzz();
  TABS.forEach(function(t){$('view-'+t[0]).classList.toggle('active',t[0]===tab);});
  renderNav();
  if(tab==='dashboard')renderDashboard();
  if(tab==='kuota')renderQuota();
  if(tab==='anggota')renderMembers();
  if(tab==='pengaturan')renderSettings();
  if(tab==='chat')renderRooms();
}

/* ================= chat list ================= */
function lastMsg(r){var ms=state.messages[r.id]||[];return ms[ms.length-1]||null;}
function renderRooms(){
  var all=[state.me].concat(state.members);
  $('hubMembers').innerHTML=all.map(function(m){
    return '<div class="hm">'+avatar(m.color,initials(m.name),false,m.online)+
      '<span>'+esc(m.name)+'</span></div>';
  }).join('');
  var filters=['Semua','Pribadi','Grup','Arsip'];
  $('roomFilters').innerHTML=filters.map(function(f){
    return '<button class="chip'+(ui.roomFilter===f?' on':'')+'" data-f="'+f+'">'+f+'</button>';
  }).join('')+'<span class="small muted" style="align-self:center;margin-left:auto">'+
    state.rooms.filter(function(r){return !r.archived&&!(r.type==='Privat'&&r.memberId===state.me.id);}).length+' ruang</span>';
  $('roomFilters').querySelectorAll('.chip').forEach(function(c){
    c.onclick=function(){ui.roomFilter=c.getAttribute('data-f');renderRooms();};
  });
  var list=state.rooms.filter(function(r){
    if(r.type==='Privat'&&r.memberId===state.me.id)return false;
    if(ui.roomFilter==='Arsip')return r.archived;
    if(r.archived)return false;
    if(ui.roomFilter==='Pribadi')return r.type==='Privat';
    if(ui.roomFilter==='Grup')return r.type!=='Privat';
    return true;
  });
  function rowHtml(r){
    var lm=lastMsg(r);
    var prev=lm?((lm.sender===state.me.id?'Kamu: ':senderName(lm.sender)+': ')+lm.text.replace(/\n/g,' '))
               :'Belum ada pesan';
    return '<div class="roomrow" role="button" tabindex="0" data-room="'+r.id+'">'+
      avatar(r.color,r.initials,false,r.type==='Privat'&&member(r.memberId)&&member(r.memberId).online)+
      '<div class="meta"><div class="name">'+esc(r.name)+'<span class="tag">'+esc(r.type)+'</span></div>'+
      '<div class="prev">'+esc(prev)+'</div></div>'+
      (lm?'<span class="when">'+lm.time+'</span>':'')+
      (r.unread?'<span class="unread">'+r.unread+'</span>':'')+
      '<button class="iconbtn" data-menu="'+r.id+'" aria-label="Menu '+esc(r.name)+'">'+ic('dots',21)+'</button></div>';
  }
  var priv=list.filter(function(r){return r.type==='Privat';});
  var grp=list.filter(function(r){return r.type!=='Privat';});
  var html='';
  if(priv.length)html+='<h2 class="sec">Ruang Pribadi <span class="count">'+priv.length+'</span></h2>'+
    priv.map(rowHtml).join('');
  if(grp.length)html+='<h2 class="sec">Grup <span class="count">'+grp.length+'</span><span class="spacer"></span>'+
    '<button class="btn green" id="addDivisiBtn" style="padding:8px 16px;min-height:38px;font-size:14px">'+
    ic('plus',16)+' Divisi</button></h2>'+grp.map(rowHtml).join('');
  if(!list.length)html='<div class="empty"><div class="big">Tidak ada ruang</div>'+
    (ui.roomFilter==='Arsip'?'Ruang yang diarsipkan akan muncul di sini.':'Buat ruang baru lewat tombol + di atas.')+'</div>';
  $('roomList').innerHTML=html;
  $('roomList').querySelectorAll('[data-room]').forEach(function(el){
    el.onclick=function(e){
      if(e.target.closest('[data-menu]'))return;
      openRoom(el.getAttribute('data-room'));
    };
  });
  $('roomList').querySelectorAll('[data-menu]').forEach(function(b){
    b.onclick=function(e){e.stopPropagation();roomMenu(b.getAttribute('data-menu'));};
  });
  var ad=$('addDivisiBtn');if(ad)ad.onclick=function(){roomForm('Divisi');};
}
function roomMenu(id){
  var r=room(id);if(!r)return;
  openSheet('<h3>'+esc(r.name)+'</h3><div class="desc">Ruang '+esc(r.type)+
    ' · '+(state.messages[id]||[]).length+' pesan</div>'+
    '<button class="menuitem" id="rmOpen">'+ic('chat',20)+' Buka ruang</button>'+
    '<button class="menuitem" id="rmRename">'+ic('edit',20)+' Ganti nama</button>'+
    '<button class="menuitem" id="rmArchive">'+ic('archive',20)+' '+(r.archived?'Keluarkan dari arsip':'Arsipkan ruang')+'</button>'+
    '<button class="menuitem danger" id="rmDelete">'+ic('trash',20)+' Hapus ruang</button>');
  $('rmOpen').onclick=function(){closeSheet();openRoom(id);};
  $('rmRename').onclick=function(){roomForm(r.type,r);};
  $('rmArchive').onclick=function(){r.archived=!r.archived;closeSheet();renderRooms();
    toast(r.archived?'Ruang diarsipkan':'Ruang dikeluarkan dari arsip');logAct((r.archived?'Mengarsipkan':'Mengeluarkan dari arsip')+' ruang '+r.name);};
  $('rmDelete').onclick=function(){
    confirmSheet('Hapus ruang '+r.name+'?','Semua pesan di ruang ini ikut terhapus.','Hapus',function(){
      state.rooms=state.rooms.filter(function(x){return x.id!==id;});
      delete state.messages[id];renderRooms();toast('Ruang dihapus');logAct('Menghapus ruang '+r.name);
    });};
  }
