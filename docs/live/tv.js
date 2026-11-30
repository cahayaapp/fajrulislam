import {presentStudents,absentStudents,familiarName} from './attendance.mjs';
import {standings} from '../js/usrah-ranking.mjs?v=dec5';
import {rubric} from '../js/usrah-rubric.mjs';
const $ = id => document.getElementById(id);
const zone = 'Asia/Jakarta';
const day = date => new Date(+date + 7*3600000).toISOString().slice(0,10);
const time = new Intl.DateTimeFormat('id-ID',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const calendar = new Intl.DateTimeFormat('id-ID',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'});
const names = {subuh:'Subuh',dzuhur:'Zuhur',ashar:'Asar',maghrib:'Magrib',isya:'Isya'};
const channels = ['Renungan','Salat','Setoran','Guru','Apresiasi','Tidak Hadir','Konselor'];
const quotes = [
  'Satu ayat yang dijaga hari ini menjadi bekal untuk esok.',
  'Ilmu tumbuh saat kita berani bertanya dan tekun mengulang.',
  'Ringankan langkah temanmu. Kebaikan kecil bisa menguatkan satu usrah.',
  'Saat hafalan terasa sulit, mulai lagi dari satu ayat.',
  'Jaga niat, rapikan langkah, lalu tuntaskan yang sudah dimulai.'
];
const unit=document.documentElement.dataset.unit;
const counselor=unit==='putra'?{muda:'Abi Dandi',madya:'Abi Dony'}:{muda:'Kak Meilisa',madya:'Umi Dini'};
const categories = {
  Setoran:['tahfiz',{sudah:'Sudah setoran',belum:'Belum tercatat setoran'}],
  Guru:['guru',{masuk:'Guru hadir',izin:'Guru izin',belum:'Guru belum absen'}],
  Konselor:['konselor',{muda:'Menghadap '+counselor.muda,madya:'Menghadap '+counselor.madya}],
  Santri:['santri',{masuk:'Santri hadir',izin:'Santri izin',sakit:'Santri sakit',alfa:'Santri alfa'}]
};
const info={'Tidak Hadir':'Presensi belajar dan program hari ini',Program:'Kehadiran program · Absensi naqib',Konselor:'Panggilan konselor hari ini',Setoran:'Peserta Tahfiz · Setoran hari ini',Guru:'Jadwal mengajar · Rekap guru hari ini',Santri:'Absensi pembelajaran · Sesi KBM hari ini'};
const populations={Program:'santri yang diabsen pada program ini',Setoran:'peserta Tahfiz',Guru:'guru dalam rekap',Santri:'santri dengan presensi tercatat',Konselor:'santri yang dipanggil'};
const percent=new Intl.NumberFormat('id-ID',{style:'percent',maximumFractionDigits:1});
const competition = 'Usrah Bersih';
let ranking = null, rankingDown = false;

if(unit==='putra') channels.splice(2,0,competition);
const feed=`https://absensi-santri-fajrul-islam-default-rtdb.firebaseio.com/cahaya_public/live_tv/${unit}.json`;
const prayerAPI='https://api.myquran.com/v3/sholat/jadwal/3988c7f88ebcb58c6ce932b957b6f332/';
let snapshot=null, times={}, slides=[], position=0, quoteIndex=0, paused=false, currentDay='', lastClock='', alarm='', fetching=false, sourceDown=false, nextSlide=0;
function element(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=text;
  return node;
}
function prayerInfo(date){
  const today=day(date), now=time.format(date).replace('.',':');
  const row=times[today];
  if(!row)return {};
  const next=Object.keys(names).find(key=>row[key]>now);
  if(next)return {next,at:row[next],row};
  return {next:'subuh',at:times[day(new Date(+date+86400000))]?.subuh,row,tomorrow:true};
}
const prayerLeadMinutes=10, quietPrayerMinutes=20;
let activePrayerScreen='';
const soundButton=$('prayer-sound');
const preferenceKey='cahaya.live.prayerSound.'+unit;
const announcedKey=preferenceKey+'.last';
const speaker=new Audio();
speaker.preload='none';
let soundEnabled=false, lastAnnouncement='', playbackBlocked=false, playbackId=0;
try{
  soundEnabled=localStorage.getItem(preferenceKey)==='on';
  lastAnnouncement=sessionStorage.getItem(announcedKey)||'';
}catch{}
function showSoundState(){
  soundButton.setAttribute('aria-pressed',String(soundEnabled));
  soundButton.textContent=playbackBlocked?'Izinkan suara':soundEnabled?'Suara aktif':'Aktifkan suara';
}
function stopSound(){
  playbackId++;
  speaker.onended=null;
  speaker.onerror=null;
  speaker.pause();
}
function playClips(clips,eventKey){
  stopSound();
  const id=playbackId;
  function failed(){
    if(id!==playbackId)return;
    stopSound();
    if(eventKey)lastAnnouncement='';
    playbackBlocked=true;
    showSoundState();
  }
  function next(){
    if(id!==playbackId)return;
    const clip=clips.shift();
    if(clip===undefined){
      if(eventKey)try{sessionStorage.setItem(announcedKey,eventKey)}catch{}
      return;
    }
    speaker.src=new URL('audio/'+unit+'/'+clip+'.mp3',document.baseURI).href;
    speaker.onended=next;
    speaker.onerror=failed;
    speaker.play().catch(failed);
  }
  next();
}
showSoundState();
soundButton.onclick=()=>{
  soundEnabled=playbackBlocked || !soundEnabled;
  playbackBlocked=false;
  try{localStorage.setItem(preferenceKey,soundEnabled?'on':'off')}catch{}
  stopSound();
  showSoundState();
  if(soundEnabled){
    const now=new Date(), previous=lastAnnouncement;
    updatePrayerScreen(now,times[day(now)]);
    if(previous===lastAnnouncement && document.body.dataset.prayerMode!=='quiet')playClips(['aktif']);
  }
};

function updatePrayerScreen(date, row){
  let mode='', label='', at='', remaining=0;
  for(const [key,prayer] of Object.entries(names)){
    const scheduled=row?.[key];
    if(!/^\d{2}:\d{2}$/.test(scheduled))continue;
    const elapsed=(date-Date.parse(day(date)+'T'+scheduled+':00+07:00'))/60000;
    if(elapsed>=-prayerLeadMinutes && elapsed<quietPrayerMinutes){
      mode=elapsed<0?'approaching':'quiet';
      label=prayer;at=scheduled;remaining=Math.ceil(-elapsed*60);break;
    }
  }
  const signature=mode?mode+' '+label+' '+at:'';
  if(signature!==activePrayerScreen){
    activePrayerScreen=signature;
    const panel=$('prayer-screen');
    document.body.dataset.prayerMode=mode;
    panel.hidden=!mode;
    if(mode==='quiet')stopSound();
    if(!mode){paint();return;}
    panel.replaceChildren(element('h1','',mode==='quiet'?'Waktunya salat '+label:'Menjelang waktu salat '+label));
    if(mode==='approaching'){
      panel.prepend(element('p','kicker',label+' · '+at+' WIB'));
      const timer=element('strong','prayer-countdown');
      timer.id='prayer-countdown';
      timer.setAttribute('role','timer');
      timer.setAttribute('aria-live','off');
      timer.setAttribute('aria-label','Waktu tersisa sebelum salat');
      panel.append(timer,element('p','prayer-invitation','Semua santri, mari segera bergegas ke masjid.'));
    }
  }
  if(mode==='approaching'){
    const eventKey=day(date)+' '+label;
    if(soundEnabled && !playbackBlocked && lastAnnouncement!==eventKey && !document.hidden){
      lastAnnouncement=eventKey;
      playClips([label.toLowerCase(),remaining<60?0:Math.ceil(remaining/60)],eventKey);
    }
    const minutes=String(Math.floor(remaining/60)).padStart(2,'0');
    const seconds=String(remaining%60).padStart(2,'0');
    $('prayer-countdown').textContent=minutes+':'+seconds;
  }
}
function build(){
  const old=slides[position];
  const pages=[{channel:'Renungan'},{channel:'Salat'}];
  if(unit==='putra'){
    pages.push({channel:competition});
  }
  for(const [channel,[section,labels]] of Object.entries(categories)){
    if(channel==='Santri')continue;
    if(!snapshot){pages.push({channel});continue;}
    const total=new Set(Object.keys(labels).flatMap(key=>snapshot[section]?.[key]||[])).size;
    for(const [key,title] of Object.entries(labels)){
      const list=snapshot[section]?.[key]||[];
      const appreciation=channel==='Setoran'&&key==='sudah'||channel==='Guru'&&key==='masuk';
      pages.push({channel,key,title,list,total,appreciation});
    }
  }
  const present=presentStudents(snapshot?.presensi);
  pages.push({channel:'Apresiasi',appreciation:true,present,list:present.map(row=>row.name)});
  pages.push({channel:'Tidak Hadir',absent:absentStudents(snapshot?.presensi)});
  prepareNotice();
  slides=pages;
  position=Math.max(0,slides.findIndex(s=>s.channel===old?.channel&&s.id===old?.id&&s.key===old?.key&&s.title===old?.title));
  paint();
}
function paint(){
  const s=slides[position];if(!s)return;
  const scene=element('article','scene'), heading=(text)=>scene.append(element('h1','',text));
  const description=(text)=>scene.append(element('p','meta',text));
  scene.append(element('p','kicker',s.channel==='Renungan'?'Renungan hari ini':s.channel==='Salat'?'Kabupaten Belitung':s.channel===competition?'Lomba Usrah Teladan · Hingga 5 Desember 2026':info[s.channel]));
  if(s.absent){
    scene.classList.add('list-screen');
    heading('Santri tidak hadir');
    description('Belajar dan program hari ini · '+s.absent.length+' santri · izin, sakit, dan alfa');
    const grid=element('div','appreciation-names');
    for(const {name,activities} of s.absent){
      const label=element('div','appreciation-person attendance-person',familiarName(name,snapshot?.nicknames));
      label.append(document.createTextNode(' '),element('span','attended-activities','('+activities.join('; ')+')'));
      grid.append(label);
    }
    if(s.absent.length)scene.append(grid);
    else description(snapshot?'Belum ada santri tercatat tidak hadir.':'Menunggu ringkasan hari ini.');
  }else if(s.appreciation){
    scene.classList.add('appreciation');
    scene.querySelector('.kicker').textContent='Apresiasi hari ini';
    const teacher=s.channel==='Guru';
    const activity=s.channel==='Setoran'?'menyetorkan hafalan':s.present?'mengikuti pembelajaran dan kegiatan pesantren':'hadir mengajar';
    heading(s.channel==='Setoran'?'Terima kasih sudah setoran':teacher?'Terima kasih, para guru':'Terima kasih sudah hadir');
    description('Pengurus Pesantren Cahaya Fajrul Islam menyampaikan terima kasih dan penghargaan kepada '+(teacher?'Bapak dan Ibu guru':'ananda')+' karena sudah '+activity+' hari ini.');
    const grid=element('div','appreciation-names');
    for(const [i,n] of s.list.entries()){
      const label=element('div','appreciation-person',s.channel==='Guru'?n:familiarName(n,snapshot?.nicknames));
      if(s.present){
        label.classList.add('attendance-person');
        label.append(document.createTextNode(' '),element('span','attended-activities','('+s.present[i].activities.join('; ')+')'));
      }
      if(s.channel==='Setoran'){
        const lines=snapshot?.tahfiz?.baris?.[i];
        label.append(element('small','line-count',Number.isFinite(lines)&&lines>=0?lines+' baris':'Baris belum tercatat'));
      }
      grid.append(label);
    }
    if(!s.list.length)description(snapshot?'Belum ada kehadiran tercatat hari ini.':'Menunggu ringkasan hari ini.');
    scene.append(grid,element('p','appreciation-wish','Semoga '+(teacher?'Bapak dan Ibu':'ananda')+' semakin sukses dan diberkahi Allah di dunia dan akhirat.'));
  }else if(s.channel==='Renungan'){
    scene.classList.add('quote');heading(quotes[quoteIndex%quotes.length]);scene.append(element('div','rule'));
  }else if(s.channel==='Salat'){
    const p=prayerInfo(new Date());
    heading(p.next?'Menjelang '+names[p.next]:'Jadwal salat');
    if(p.at)scene.append(element('strong','big-time',p.at+' WIB'));
    description(p.next?(p.tomorrow?'Subuh berikutnya · besok':'Waktu salat berikutnya'):'Menunggu jadwal Belitung hari ini.');
  }else if(s.channel===competition){
    scene.classList.add('competition-screen');
    heading('Peringkat & Panduan Penilaian');
    if(ranking?.sessions)description(ranking.sessions+' / 75 sesi · Rata-rata nilai skala 0–100');
    if(rankingDown || !ranking || !ranking.sessions)
      description(rankingDown?'Pembaruan peringkat tertunda.':ranking?'Belum ada sesi yang dinilai.':'Memuat peringkat.');
    const chart=element('ol','rank-chart');
    chart.setAttribute('aria-label','Urutan Usrah Bersih');
    for(const {usrah,rank,average} of ranking?.rows??Array.from({length:6},(_,i)=>({usrah:i+1}))){
      const row=element('li','rank-row');
      row.append(element('strong','rank-number',rank?'#'+rank:'—'),element('span','','Usrah '+usrah));
      const track=element('span','rank-track'),bar=element('span','rank-bar');
      bar.style.width=(rank?(7-rank)/6*100:0)+'%';
      track.append(bar);row.append(track,element('strong','rank-score',average==null?'—':new Intl.NumberFormat('id-ID',{maximumFractionDigits:2}).format(average)));chart.append(row);
    }
    const layout=element('div','competition-layout');
    const rankingPanel=element('section','competition-ranking');
    rankingPanel.append(element('h2','','Peringkat sementara'),chart);
    const guide=element('section','competition-guide');
    guide.append(element('h2','','Area Penilaian & Skor'));
    const table=element('table','rubric-table');
    table.setAttribute('aria-label','Tujuh aspek penilaian dan skor satu sampai tiga');
    const head=table.createTHead().insertRow();
    for(const label of ['Area penilaian','1 POIN','2 POIN','3 POIN']){
      const cell=element('th','',label);cell.scope='col';head.append(cell);
    }
    const body=table.createTBody();
    for(const aspects of Object.values(rubric))for(const [title,options] of aspects){
      const row=body.insertRow(),name=element('th','',title);name.scope='row';row.append(name);
      for(const option of options)row.insertCell().textContent=option;
    }
    guide.append(table);
    layout.append(rankingPanel,guide);
    scene.append(layout);
    scene.append(element('p','rubric-formula','Kamar: total 5 aspek pertama ÷ 15 × 100. Piket & kekompakan: masing-masing skor ÷ 3 × 100. Nilai dibulatkan.'));

  }else if(s.emptySessions){
    heading(s.channel==='Program'?'Kehadiran program naqib':'Kehadiran KBM');
    description(!snapshot?'Menunggu ringkasan hari ini.':s.hasSessions?'Belum ada santri tercatat hadir. Lihat daftar Tidak Hadir.':'Belum ada sesi yang tercatat hari ini.');
  }else if(!snapshot){
    heading(s.channel==='Setoran'?'Setoran tahfiz':s.channel==='Konselor'?'Panggilan konselor':'Presensi '+s.channel.toLowerCase());
    scene.append(element('strong','share','Persentase —'));
    description(sourceDown?'Koneksi ringkasan belum tersedia. Layar akan mencoba lagi.':'Menunggu ringkasan hari ini.');
  }else{
    const titles={Santri:{masuk:'Hadir di kelas',izin:'Izin belajar',sakit:'Sakit saat KBM',alfa:'Alfa saat KBM'},
      Guru:{masuk:'Guru hadir mengajar',izin:'Guru izin mengajar',belum:'Guru belum absen mengajar'}};
    heading(s.id?s.title:titles[s.channel]?.[s.key]??s.title);
    if(s.id)description([s.context,s.status].filter(Boolean).join(' · '));
    if(s.channel==='Guru'){
      const details={masuk:'Sudah tercatat hadir mengajar setidaknya sekali hari ini.',
        izin:'Izin atau berhalangan mengajar hari ini, tanpa catatan hadir.',
        belum:'Jadwal mengajar sudah mulai, presensi dan izin belum tercatat.'};
      description(details[s.key]);
    }
    const count=s.list.length, stamp=time.format(new Date(snapshot.updatedAt));
    const hours=(Date.now()-Date.parse(snapshot.updatedAt))/3600000;
    const status=sourceDown||hours>1.25?'Pembaruan tertunda · data pukul ':'Data pukul ';
    const summary=element('p','meta');
    if(s.total){
      summary.append(element('strong','share','Persentase '+percent.format(count/s.total)),
        document.createTextNode(' · '+count+' dari '+s.total+' '+populations[s.channel]));
    }else{
      summary.append(element('strong','share','Persentase —'),document.createTextNode(' · 0 '+populations[s.channel]));
    }
    summary.append(document.createTextNode(' · '+status+stamp+' WIB'));
    const showLines=s.channel==='Setoran'&&s.key==='sudah';
    const lines=showLines?snapshot.tahfiz?.baris:null;
    if(showLines){
      const known=(lines??[]).filter(value=>Number.isFinite(value)&&value>=0);
      const total=known.length?known.reduce((sum,value)=>sum+value,0):count?'—':0;
      summary.append(document.createTextNode(' · '+total+' baris tercatat hari ini'));
    }
    scene.append(summary);
    if(count){
      scene.classList.add('list-screen');
      const grid=element('div','appreciation-names');
      s.list.forEach((n,i)=>{
        const label=element('div','appreciation-person',s.channel==='Guru'?n:familiarName(n,snapshot?.nicknames));
        if(s.channel==='Santri'&&!s.id){
          const ref=snapshot.kbm?.byStatus?.[s.key]?.[i];
          const lesson=snapshot.kbm?.labels?.[ref];
          label.append(element('small','line-count',lesson||'Rincian pelajaran belum tersedia'));
        }
        if(showLines){
          const value=lines?.[i];
          label.append(element('small','line-count',Number.isFinite(value)&&value>=0?value+' baris':'Baris belum tercatat'));
        }
        label.style.setProperty('--i',i);grid.append(label);
      });
      scene.append(grid);
    }else description('Belum ada nama pada kategori ini.');
  }
  if(s.channel==='Konselor')description('Periode laporan · kemarin 12.00–hari ini 12.00 WIB');
  $('stage').replaceChildren(scene);
  $('channel-picker').value=s.channel;
  fitScene();
  for(const button of $('channels').children){
    if(button.textContent===s.channel)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
  }
  nextSlide=Date.now()+ (s.board?18000:s.list?.length?13000:9000);
}
function advance(step=1){
  position=(position+step+slides.length)%slides.length;
  if(slides[position].channel==='Renungan')quoteIndex++;
  paint();
}
async function json(url){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{const r=await fetch(url,{signal:controller.signal,cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return await r.json();}
  finally{clearTimeout(timer);}
}
async function updateRanking(){
  try{
    const url='https://firestore.googleapis.com/v1/projects/absensi-santri-fajrul-islam/databases/(default)/documents/usrah_bersih_202611/rekap';
    const fields=(await json(url)).fields;
    const sessions=Number(fields.sessions.integerValue);
    const sums=fields.sums.arrayValue.values.map(v=>Number(v.integerValue));
    ranking={sessions,rows:standings({sessions,sums})};
    rankingDown=false;
  }catch{rankingDown=true;}
  if(slides[position]?.channel===competition)paint();
}
async function updateFeed(){
  if(fetching)return;
  fetching=true;
  try{
    const data=await json(feed);
    snapshot=data?.unit===unit&&data.date===day(new Date())&&Number.isFinite(Date.parse(data.updatedAt))?data:null;
    sourceDown=false;
  }catch{sourceDown=true;}
  finally{fetching=false;build();}
}
async function updatePrayer(){
  const date=day(new Date());
  if(!times[date])try{Object.assign(times,await json('./jadwal-belitung.json'));}catch{}
  const tomorrow=day(new Date(Date.now()+86400000));
  const missing=new Set([date,tomorrow].filter(d=>!times[d]).map(d=>d.slice(0,7)));
  for(const month of missing){
    try{const d=await json(prayerAPI+month);Object.assign(times,d.data.jadwal);}catch{}
  }
  alarm='';tick();
}
let noticeEntries=[], noticeDirty=true;
function prepareNotice(){
  const calls=new Map();
  for(const level of ['muda','madya'])for(const n of snapshot?.konselor?.[level]||[])calls.set(n,level);
  noticeEntries=[...calls].map(([n,level])=>({n,level}));
  noticeDirty=true;
  updateNotice();
}
function updateNotice(){
  const banner=$('counselor-notice');
  if(!banner)return;
  banner.hidden=!noticeEntries.length;
  if(banner.hidden)return;
  if(!noticeDirty)return;
  noticeDirty=false;
  const head=element('div','notice-head');
  head.append(element('strong','notice-label','Panggilan konselor'),element('small','','Kemarin 12.00–hari ini 12.00 WIB'));
  const cards=element('div','notice-cards');
  for(const {n,level} of noticeEntries){
    const card=element('div','notice-card');
    card.append(element('span','notice-name',familiarName(n,snapshot?.nicknames)),element('small','notice-level','Menghadap '+counselor[level]));
    cards.append(card);
  }
  banner.replaceChildren(head,cards);
  fitGrid(cards,22);
}
function tick(){
  const now=new Date(), d=day(now), t=time.format(now);
  if(d!==currentDay){
    currentDay=d;snapshot=null;
    $('date').textContent=calendar.format(now);
    build();updateFeed();updatePrayer();
  }
  if(document.body.dataset.prayerMode!=='quiet')updateNotice();
  if(lastClock!==t){lastClock=t;$('clock').textContent=t;}
  const p=prayerInfo(now), signature=d+JSON.stringify(p);
  updatePrayerScreen(now,p.row);
  if(alarm!==signature){
    alarm=signature;
    $('prayers').replaceChildren(...Object.entries(names).map(([k,label])=>{
      const item=element('div','prayer'+(p.next===k&&!p.tomorrow?' active':''));
      item.append(element('small','',label),element('strong','',p.row?.[k]||'—'));return item;
    }));
    if(slides[position]?.channel==='Salat')paint();
  }
  if(!activePrayerScreen&&!paused&&Date.now()>=nextSlide)advance();
}
function togglePause(){
  paused=!paused;document.body.classList.toggle('paused',paused);
  const b=$('pause');b.textContent=paused?'▶':'Ⅱ';b.title=paused?'Lanjutkan tayangan':'Jeda tayangan';
  b.setAttribute('aria-label',b.title);nextSlide=Date.now()+10000;
}
function fitGrid(grid,maxFont=50){
  if(!grid?.children.length||!grid.clientHeight||!grid.clientWidth)return;
    const available=grid.clientHeight, width=grid.clientWidth, count=grid.children.length;
    let best=0,bestColumns=1;
    // Measure full names at each column count, preserving every name and line.
    for(let columns=1;columns<=Math.min(count,Math.max(1,Math.floor(width/75)));columns++){
      grid.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))';
      let low=.1,high=Math.min(maxFont,Math.max(22,width/7));
      for(let i=0;i<9;i++){
        const size=(low+high)/2;grid.style.fontSize=size+'px';
        const cells=[...grid.children], rows=[];
        for(let j=0;j<cells.length;j+=columns)rows.push(Math.max(...cells.slice(j,j+columns).map(n=>n.getBoundingClientRect().height)));
        const height=rows.reduce((a,b)=>a+b,0)+(rows.length-1)*parseFloat(getComputedStyle(grid).rowGap);
        if(height<=available)low=size;else high=size;
      }
      if(low>best){best=low;bestColumns=columns}
    }
    grid.style.gridTemplateColumns='repeat('+bestColumns+',minmax(0,1fr))';
    grid.style.fontSize=best+'px';
}
function fitScene(){
  const stage=$('stage'),scene=stage.firstElementChild;
  if(!scene)return;
  scene.style.zoom='';
  const grid=scene.querySelector('.appreciation-names');
  if(grid){fitGrid(grid);return;}
  if(!stage.clientHeight)return;
  // Zoom changes line wrapping. Find the largest size that fits this slide.
  if(scene.offsetHeight<=stage.clientHeight)return;
  let low=0,high=1;
  for(let i=0;i<9;i++){
    const scale=(low+high)/2;
    scene.style.zoom=scale;
    if(scene.offsetHeight*scale<=stage.clientHeight)low=scale;else high=scale;
  }
  scene.style.zoom=low;
}
new ResizeObserver(fitScene).observe($('stage'));
new ResizeObserver(()=>fitGrid($('counselor-notice').querySelector('.notice-cards'),22)).observe($('counselor-notice'));
$('channel-picker').onchange=e=>{
  position=slides.findIndex(s=>s.channel===e.target.value);paint();
};
for(const channel of channels){
  $('channel-picker').add(new Option(channel,channel));
  const b=element('button','',channel);b.onclick=()=>{position=slides.findIndex(s=>s.channel===channel);paint();};$('channels').append(b);
}
$('next').onclick=()=>advance();$('pause').onclick=togglePause;
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};
document.addEventListener('keydown',e=>{
  if(activePrayerScreen || e.target.tagName==='SELECT')return;
  if(e.key==='ArrowRight')advance();
  if(e.key==='ArrowLeft')advance(-1);
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePause();}
});
window.matchMedia('(max-width:650px)').addEventListener('change',build);
tick();setInterval(tick,1000);setInterval(updateFeed,300000);setInterval(updatePrayer,3600000);

if(unit==='putra'){updateRanking();setInterval(updateRanking,300000);}
