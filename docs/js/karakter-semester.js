import {generate} from './narasi-karakter.js?v=2';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import {getDatabase,ref,get,runTransaction} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const ctx=window.cahayaRoleContext,registry=window.CahayaAssessmentRegistry;
const $=id=>document.getElementById(id);
const form=$('assessment'),group=$('group'),student=$('student'),term=$('term'),year=$('year');
const user=JSON.parse(localStorage.getItem('cahayaCurrentUser')||'{}');
const author=user.label||user.nama||user.displayName||user.username;
const mentor=ctx?.activeRole==='MENTOR_USRAH';
const dims=registry.dimensions;
const notes=[...dims.map(d=>[d.id,d.name]),['summary','Rangkuman semester'],['focus','Fokus berikutnya'],['family','Catatan untuk wali']];
const indicators=dims.flatMap(d=>d.indicators);
const phases=['awal_',''];
const answerKeys=indicators.flatMap(i=>phases.map(prefix=>prefix+i.id));
const observations=(fields,prefix)=>Object.fromEntries(dims.map(d=>[d.id,Object.fromEntries(d.indicators.map(i=>[i.id,fields[prefix+i.id]]))]));
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date());
const [yyyy,mm]=today().split('-').map(Number);
const start=yyyy-(mm<7?1:0);
const controls=[year,term,group,student];
let db,keys,version=0,active=null,saving=false;
function message(id,text,error=false){
  $(id).textContent=text;
  $(id).classList.toggle('error',error);
}
function make(tag,css,text){
  const el=document.createElement(tag);
  el.className=css;
  if(text)el.textContent=text;
  return el;
}
function renderDimensions(){
  for(const d of dims){
    const block=make('details','mu-dimension');
    block.open=d===dims[0];
    const head=make('summary','');
    const count=make('span','mu-completion');
    count.id='count-'+d.id;
    head.append(make('span','mu-dimension-icon',d.icon),make('b','',d.label),count);
    block.append(head);
    for(const item of d.indicators){
      const row=make('div','mu-indicator'),options=make('div','mu-options');
      const title=make('p','',item.label.replace(/^Observasi /,''));
      title.id='title-'+item.id;
      const header=make('div','phase-row phase-head');
      header.append(make('span','','Perilaku yang diamati'),make('b','','Awal'),make('b','','Akhir'));
      options.append(header);
      item.options.forEach((text,i)=>{
        const line=make('div','phase-row');
        line.append(make('span','',text));
        for(const prefix of phases){
          const label=make('label',''),radio=make('input','');
          radio.type='radio';radio.name=prefix+item.id;radio.value=i+1;
          radio.setAttribute('aria-label',(prefix?'Awal':'Akhir')+' semester · '+title.textContent+' · '+text);
          label.append(radio);line.append(label);
        }
        options.append(line);
      });
      row.append(title,options);block.append(row);
    }
    const label=make('label','mu-field mu-dimension-note','Perkembangan '+d.name+' untuk rapor');
    const area=make('textarea','');
    area.id=d.id;area.maxLength=900;area.required=true;
    area.placeholder='Pada awal semester, ananda … Kini, ananda … Contohnya …';
    label.append(area);block.append(label);$('dimensions').append(block);
  }
  for(const [id,title] of notes){
    const button=make('button','regenerate','Gunakan narasi otomatis');
    button.type='button';button.id='reset-'+id;
    button.setAttribute('aria-label','Gunakan narasi otomatis untuk '+title);
    button.onclick=()=>{active.manual.delete(id);form.oninput()};
    $(id).closest('label').after(button);
  }
}
function values(){
  const fields=new FormData(form);
  return Object.fromEntries([...answerKeys.map(id=>[id,fields.get(id)||'']),...notes.map(([id])=>[id,$(id).value])]);
}
function refresh(){
  const answers=values();
  const generated=generate(dims,answers);
  for(const [id] of notes){
    const manual=active.manual.has(id);
    if(!manual)$(id).value=answers[id]=generated[id]||'';
    $('reset-'+id).hidden=!manual||!generated[id];
  }
  let total=0;
  for(const d of dims){
    const count=d.indicators.filter(i=>answers[i.id]&&answers['awal_'+i.id]).length;
    total+=count;
    const el=$('count-'+d.id);
    el.textContent=count+'/'+d.indicators.length;
    el.classList.toggle('done',count===d.indicators.length&&!!answers[d.id].trim());
  }
  $('count').textContent='Awal '+indicators.filter(i=>answers['awal_'+i.id]).length+'/'+indicators.length+' · Akhir '+indicators.filter(i=>answers[i.id]).length+'/'+indicators.length+' · '+notes.filter(([id])=>answers[id].trim()).length+' dari '+notes.length+' narasi';
  $('progress').max=indicators.length;$('progress').value=total;
  $('preview').replaceChildren(...notes.flatMap(([id,label])=>[make('h3','',label),make('p','',answers[id].trim()||'Belum diisi')]));
  return answers;
}
form.oninput=event=>{
  if(!active||saving)return;
  if(event?.target?.tagName==='TEXTAREA')active.manual.add(event.target.id);
  const fields=refresh();
  try{
    sessionStorage.setItem(active.draft,JSON.stringify({fields,manual:[...active.manual],revision:active.revision,baselineRevision:active.baselineRevision}));
    message('feedback','Draf tersimpan di tab ini. Simpan asesmen untuk memasukkannya ke data rapor.');
  }catch{message('feedback','Draf di tab ini tidak dapat disimpan.',true)}
};
function names(value){
  if(typeof value==='string')return value.trim()?[value.trim()]:[];
  if(!value||typeof value!=='object')return [];
  const name=value.nama||value.namaSantri||value.label;
  return typeof name==='string'?names(name):Object.values(value).flatMap(names);
}
function check(selection){
  ctx.assertCurrent();
  if(!keys.includes(selection.usrah)||!selection.name||selection.name!==student.value||selection.usrah!==group.value||
    selection.year!==year.value||selection.term!==term.value)throw Error('Pilihan berubah');
}
async function open(reload=false){
  const token=++version;
  form.hidden=true;active=null;form.reset();message('feedback','');
  message('baselineStatus','');
  const usrah=group.value;
  try{
    ctx.assertCurrent();
    if(!keys.includes(usrah))throw Error();
    if(reload){
      student.replaceChildren(new Option('Pilih santri',''));student.disabled=true;
      message('notice','Memuat daftar santri…');
      const snap=await get(ref(db,'cahaya_app/master_usrah/'+usrah));
      if(token!==version)return;
      ctx.assertCurrent();
      const roster=[...new Set(names(snap.val()))].sort((a,b)=>a.localeCompare(b,'id'));
      roster.forEach(name=>student.add(new Option(name,name)));
      student.disabled=!roster.length;
    }
    if(!student.value)return message('notice',student.disabled?'Belum ada anggota usrah.':'Pilih santri untuk membuka asesmen.');
    const selection={usrah,name:student.value,year:year.value,term:term.value};
    check(selection);
    const key='karakter_'+encodeURIComponent(JSON.stringify(Object.values(selection))).replaceAll('.','%2E');
    const target=ref(db,'cahaya_app/asesmen_akhir_semester/'+key);
    message('notice','Memuat asesmen…');
    const initial=ref(db,'cahaya_app/asesmen_awal_semester/'+key);
    const record=(await get(target)).val();
    const baseline=record?.observasiAwal?null:(await get(initial)).val();
    if(token!==version)return;
    check(selection);
    active={...selection,target,initial,baselineRevision:baseline?.revision||0,revision:record?.revision||0,draft:'karakter:'+ctx.activeRole+':'+(user.uid||user.username)+':'+key};
    let draft;
    try{draft=JSON.parse(sessionStorage.getItem(active.draft))}catch{}
    const fields=draft?.revision===active.revision&&(draft.baselineRevision||0)===active.baselineRevision?draft.fields:null;
    const manual=fields?draft.manual:record?.narasiDisunting;
    active.manual=new Set(manual||[]);
    $('baseline').hidden=!!record?.observasiAwal;
    if(baseline)message('baselineStatus','Penilaian awal tersimpan pada '+baseline.tanggalAsesmen+'.');
    if(record&&!record.observasiAwal)message('baselineStatus','Penilaian sebelumnya ditampilkan di kolom Akhir. Lengkapi kolom Awal dari catatan mentoring. Narasi lama tetap dapat ditinjau.');
    for(const d of dims){
      for(const i of d.indicators)form.elements.namedItem('awal_'+i.id).value=fields?.['awal_'+i.id]??record?.observasiAwal?.[d.id]?.[i.id]??baseline?.observasiAwal?.[d.id]?.[i.id]??'';
      for(const i of d.indicators)form.elements.namedItem(i.id).value=fields?.[i.id]??record?.observasiPilihan?.[d.id]?.[i.id]??'';
      $(d.id).value=fields?.[d.id]??record?.narasi?.[d.id]??'';
    }
    const follow=record?.tindakLanjut;
    $('summary').value=fields?.summary??follow?.rangkumanSemesterIni??'';
    $('focus').value=fields?.focus??follow?.fokusSemesterBerikutnya??'';
    $('family').value=fields?.family??follow?.catatanWaliSantri??'';
    if(!manual&&!record?.observasiAwal)for(const [id] of notes)if($(id).value.trim())active.manual.add(id);
    const [first,last]=year.value.split('/');
    $('period').textContent=term.value==='Ganjil'?'Juli – Desember '+first:'Januari – Juni '+last;
    $('heading').textContent=student.value+' · '+usrah;
    message('notice',fields?'Draf dari tab ini dipulihkan.':record?'Terakhir disimpan oleh '+record.namaPenginput+' pada '+record.tanggalAsesmen+'.':'Asesmen baru untuk semester ini.');
    refresh();form.hidden=false;
  }catch{if(token===version)message('notice','Gagal memuat data. Periksa koneksi dan buka kembali halaman ini.',true)}
}
$('baseline').onclick=()=>save(true);
form.onsubmit=event=>{event.preventDefault();save(false)};
async function save(initialOnly){

  if(!active||saving)return;
  const a=active,fields=values();
  const status=initialOnly?'baselineStatus':'feedback';
  const missing=answerKeys.find(id=>(!initialOnly||id.startsWith('awal_'))&&!fields[id]);
  const field=missing?form.elements.namedItem(missing)[0]:!initialOnly&&$(notes.find(([id])=>!fields[id].trim())?.[0]);
  if(field){
    const section=field.closest('details');
    if(section)section.open=true;
    field.focus();field.scrollIntoView({block:'center'});
    message(status,initialOnly?'Lengkapi seluruh pilihan awal semester.':'Lengkapi seluruh indikator dan narasi sebelum menyimpan.',true);
    return;
  }
  saving=true;
  const inputs=[...controls,...form.querySelectorAll('input,textarea,button')];
  inputs.forEach(el=>el.disabled=true);
  message(status,'Menyimpan asesmen…');
  try{
    check(a);
    const members=names((await get(ref(db,'cahaya_app/master_usrah/'+a.usrah))).val());
    check(a);
    if(!members.includes(a.name))throw Error();
    const observasiAwal=observations(fields,'awal_');
    if(initialOnly){
      const initialResult=await runTransaction(a.initial,old=>{
        check(a);
        if(old&&(old.revision!==a.baselineRevision||old.namaSantri!==a.name))return;
        return {namaSantri:a.name,usrah:a.usrah,periode:{semester:a.term,tahunPelajaran:a.year},
          tanggalAsesmen:today(),namaPenginput:author,observasiAwal,revision:a.baselineRevision+1};
      },{applyLocally:false});
      if(!initialResult.committed)return message(status,'Penilaian awal sudah berubah. Buka kembali santri ini.',true);
      a.baselineRevision++;
      try{sessionStorage.setItem(a.draft,JSON.stringify({fields,manual:[...a.manual],revision:a.revision,baselineRevision:a.baselineRevision}))}catch{}
      message('feedback','');
      return message(status,'Penilaian awal '+a.name+' tersimpan. Kolom akhir dapat dilengkapi nanti.');
    }
    if(!a.revision||a.baselineRevision){
      const latest=(await get(a.initial)).val();
      if((latest?.revision||0)!==a.baselineRevision)return message(status,'Penilaian awal berubah. Buka ulang data santri.',true);
    }
    const payload={
      jenisAsesmen:'Akhir Semester',periode:{semester:a.term,tahunPelajaran:a.year},
      tanggalAsesmen:today(),timestamp:new Date().toISOString(),revision:a.revision+1,
      namaSantri:a.name,usrah:a.usrah,namaPenginput:author,namaNaqib:mentor?author:'',
      peranPenginput:ctx.activeRole,versiIndikator:registry.version,
      observasiAwal,observasiPilihan:observations(fields,''),narasiDisunting:[...a.manual],
      narasi:Object.fromEntries(dims.map(d=>[d.id,fields[d.id].trim()])),
      tindakLanjut:{rangkumanSemesterIni:fields.summary.trim(),fokusSemesterBerikutnya:[fields.focus.trim()],catatanWaliSantri:fields.family.trim()}
    };
    const result=await runTransaction(a.target,old=>{
      check(a);
      if(old&&(old.revision!==a.revision||old.namaSantri!==a.name))return;
      return {...payload,namaNaqib:mentor?author:old?.namaNaqib||''};
    },{applyLocally:false});
    if(!result.committed)return message('feedback','Asesmen telah berubah. Buka ulang data santri sebelum memperbarui.',true);
    a.revision=payload.revision;a.baselineRevision=0;
    $('baseline').hidden=true;message('baselineStatus','');
    try{sessionStorage.removeItem(a.draft)}catch{}
    message('notice','Tersimpan oleh '+author+' pada '+payload.tanggalAsesmen+'.');
    message('feedback','Asesmen '+a.name+' tersimpan untuk rapor semester '+a.term+'.');
  }catch{message(status,'Asesmen belum tersimpan. Periksa koneksi dan keanggotaan santri, lalu coba lagi.',true)}
  finally{saving=false;inputs.forEach(el=>el.disabled=false)}
};
$('back').onclick=()=>parent!==window&&parent.openAuthorizedMenu?parent.openAuthorizedMenu('menu-home'):location.assign('../main-dashboard.html');
if(ctx&&['MENTOR_USRAH','DIREKTUR'].includes(ctx.activeRole)){
  db=getDatabase(initializeApp(window.CAHAYA_CONFIG.firebase));
  keys=mentor?ctx.usrahKeys():Object.keys(CahayaRoleScopeV2.USRAH_UNITS);
  $('role').textContent=mentor?'Mentor Usrah':'Direktur';
  for(const y of [start,start-1])year.add(new Option(y+'/'+(y+1)));
  term.value=mm>=7?'Ganjil':'Genap';
  keys.forEach(k=>group.add(new Option(k,k)));
  group.onchange=()=>open(true);
  student.onchange=year.onchange=term.onchange=()=>open(student.disabled);
  renderDimensions();open(true);
}else message('notice','Masuk sebagai Mentor Usrah atau Direktur untuk membuka asesmen.',true);
