import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import {getDatabase,ref,get,query,orderByChild,equalTo} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const scope=window.cahayaRoleContext;
const $=id=>document.getElementById(id);
const year=$('year'),term=$('term'),grade=$('grade'),subject=$('subject'),message=$('message'),download=$('download');
const compare=(a,b)=>a.localeCompare(b,'id',{numeric:true});
const columns=['No.','Nama santri','Nilai','Keterangan','Status','Catatan guru'];
const now=new Date(),start=now.getFullYear()-(now.getMonth()<6?1:0);
let data=[],groups=[],revision=0,db;
function options(field,values,label){
  const previous=field.value;
  field.replaceChildren(new Option(label,''));
  for(const value of [...new Set(values)].sort(compare))field.add(new Option(value,value));
  if(values.includes(previous))field.value=previous;
}
const inUnit=label=>scope.unit==='ALL'||label.toUpperCase().split(/\s+/).includes(scope.unit);
const key=text=>text.trim().toLocaleLowerCase('id-ID').replace(/\s+/g,' ').replace(/[’‘]/g,"'");
function completeRoster(saved,classes,schedule,assignments){
  const pairs=new Map();
  function add(label,mapel){
    if(!label||!mapel||!inUnit(label))return;
    const id=JSON.stringify([key(label),key(mapel)]);
    if(!pairs.has(id))pairs.set(id,{label,mapel});
  }
  for(const row of saved)add(row.grade,row.subject);
  for(const lesson of Object.values(schedule)){
    if(!lesson||lesson.aktif===false||['ekskul','pkbm'].includes(String(lesson.jenis).toLowerCase()))continue;
    if((lesson.tahunAjaran||lesson.tahun_akademik||year.value)!==year.value)continue;
    const label=lesson.kelas?.trim(),mapel=lesson.mapel?.trim();
    if(!label||!mapel)continue;
    if(/tahfiz|tahsin|qur/i.test(mapel)){
      if(/tahfiz|qur/i.test(mapel))add(label,'Tahfiz Al-Qur’an');
      if(/tahsin|qur/i.test(mapel))for(const level of [1,2,3])add(label,'Tahsin Level '+level);
    }else add(label,mapel);
  }
  const rows=[...saved];
  const identity=r=>JSON.stringify([key(r.grade),key(r.subject),key(r.name),r.term]);
  const seen=new Set(saved.map(identity));
  for(const semester of ['Ganjil','Genap']){
    const periodDate=CahayaStudentProgramApplicability.periodDate({tahun:year.value,semester});
    for(const {label,mapel} of pairs.values()){
      const students=CahayaQuranMenuRoster.resolveAssessmentStudents({
        classes,selectedClasses:[label],assessmentKey:mapel,periodDate,assignments
      });
      for(const student of students){
        const row=normalize({nama_santri:student.name,kelas:label,mata_pelajaran:mapel,semester});
        const id=identity(row);
        if(seen.has(id))continue;
        seen.add(id);
        rows.push(row);
      }
    }
  }
  return rows;
}
function normalize(record){
  const raw=record.nilai_total??record.nilai;
  const score=raw==null||String(raw).trim()===''?NaN:Number(raw);
  const missing=!Number.isFinite(score);
  const partial=record.status_input==='parsial'||record.komponen_belum_terisi?.length>0||missing;
  const low=!partial&&score<75;
  return {grade:record.kelas||record.kelas_kelompok,subject:record.mata_pelajaran,
    term:record.semester||(record.periode_ujian==='Semester 1'?'Ganjil':record.periode_ujian==='Semester 2'?'Genap':''),
    name:record.nama_santri,score:missing?'Belum ada nilai':score.toLocaleString('id-ID'),low,missing,partial,
    result:missing?'—':partial?'Belum lengkap':low?'Wajib remedial':'Tuntas',
    status:missing?'Belum diisi':record.status_nilai==='FINAL'||record.locked===true?'Final':'Draf',
    note:String(record.keterangan||'').trim()||'—'};
}
function cells(row,index){return [String(index+1),row.name,row.score,row.result,row.status,row.note]}
function element(tag,text){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  return node;
}
function render(){
  scope.assertCurrent();
  const period=data.filter(row=>row.term===term.value);
  options(grade,period.map(r=>r.grade),'Semua kelas');
  const byClass=period.filter(row=>!grade.value||row.grade===grade.value);
  options(subject,byClass.map(r=>r.subject),'Semua mapel');
  const rows=byClass.filter(row=>!subject.value||row.subject===subject.value);
  rows.sort((a,b)=>compare(a.grade,b.grade)||compare(a.subject,b.subject)||compare(a.name,b.name));
  groups=[];
  for(const row of rows){
    const last=groups.at(-1);
    if(!last||last.grade!==row.grade||last.subject!==row.subject)groups.push({grade:row.grade,subject:row.subject,rows:[]});
    groups.at(-1).rows.push(row);
  }
  $('results').replaceChildren();
  download.disabled=!groups.length;
  message.textContent=rows.length?rows.length+' baris · '+rows.filter(r=>r.missing).length+' belum ada nilai · '+rows.filter(r=>r.partial&&!r.missing).length+' belum lengkap · '+rows.filter(r=>r.low).length+' wajib remedial · '+rows.filter(r=>r.status==='Draf').length+' draf. PDF mengikuti pilihan kelas dan mapel.':'Belum ada nilai UAS tersimpan untuk periode ini.';
  for(const group of groups){
    const article=element('article'),bar=element('div'),wrap=element('div'),table=element('table');
    bar.className='bar';wrap.className='scroll';
    const title=group.grade+' · '+group.subject;
    bar.append(element('h2',title),element('p',group.rows.length+' santri · '+group.rows.filter(r=>r.low).length+' wajib remedial'));
    table.setAttribute('aria-label',title);
    const head=table.createTHead().insertRow();
    columns.forEach(label=>head.append(element('th',label)));
    const body=table.createTBody();
    group.rows.forEach((row,i)=>{
      const tr=body.insertRow();
      if(row.low)tr.className='low';
      else if(row.partial)tr.className='incomplete';
      cells(row,i).forEach(text=>tr.insertCell().textContent=text);
    });
    wrap.append(table);article.append(bar,wrap);$('results').append(article);
  }
}
async function load(){
  const current=++revision;
  data=[];groups=[];download.disabled=true;$('results').replaceChildren();
  message.textContent='Memuat nilai…';
  term.disabled=grade.disabled=subject.disabled=true;
  try{
    scope.assertCurrent();
    // The live roster belongs to the current school year only.
    const live=year.value===start+'/'+(start+1);
    const [snap,roster,timetable,placements]=await Promise.all([
      get(query(ref(db,'cahaya_app/nilai_ujian'),orderByChild('tahun_akademik'),equalTo(year.value))),
      ...(live?['master_akademik/kelas','jadwal_pelajaran','program_quran_santri'].map(path=>get(ref(db,'cahaya_app/'+path))):[])
    ]);
    if(current!==revision)return;
    scope.assertCurrent();
    const saved=Object.values(snap.val()||{}).filter(r=>r?.jenis_ujian==='Semester'&&r.tahun_akademik===year.value)
      .map(normalize).filter(r=>r.grade&&r.subject&&r.name&&inUnit(r.grade));
    data=live?completeRoster(saved,roster.val()||window.CAHAYA_MASTER_DATA.santriByClass,timetable.val()||{},placements.val()||{}):saved;
    render();
    term.disabled=grade.disabled=subject.disabled=false;
  }catch(error){
    if(current===revision)message.textContent='Nilai belum bisa dimuat. Periksa koneksi dan akses akun, lalu pilih Muat ulang.';
  }
}
function script(file){
  return new Promise((resolve,reject)=>{
    const tag=document.createElement('script');
    tag.src='../vendor/pdfmake/'+file;
    tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
  });
}
let pdfReady;
download.onclick=async()=>{
  const current=revision,selected=groups;
  const title='Hasil UAS · '+year.value+' · Semester '+term.value;
  const filename=[title,grade.value||'Semua kelas',subject.value||'Semua mapel'].join(' - ').replace(/[\\/:*?"<>|]/g,'-')+'.pdf';
  download.disabled=true;download.textContent='Menyiapkan PDF…';
  try{
    pdfReady??=script('pdfmake.min.js').then(()=>script('vfs_fonts.js'));
    await pdfReady;
    scope.assertCurrent();
    if(current!==revision||selected!==groups)return;
    const content=selected.map((group,i)=>({
      pageBreak:i?'before':undefined,
      table:{headerRows:2,widths:[20,105,68,77,55,'*'],body:[
        [{text:group.grade+' · '+group.subject,colSpan:6,bold:true,fontSize:14,color:'#123d73',margin:[0,6,0,10]},'','','','',''],
        columns.map(text=>({text,bold:true,color:'white',fillColor:'#15457e',margin:[1,5]})),
        ...group.rows.map((row,index)=>cells(row,index).map((text,col)=>({
          text,margin:[1,5],bold:col===2||col===3,color:row.low?'#ad1724':'#17375e',
          fillColor:row.low?'#fff0f0':index%2?'#f2f6fc':'#ffffff'
        })))
      ]},layout:'noBorders'
    }));
    const doc=window.pdfMake.createPdf({
      pageSize:'A4',pageMargins:[32,74,32,48],defaultStyle:{fontSize:9},
      header:{margin:[32,24],stack:[{text:'CAHAYA APP  /  EVALUASI AKADEMIK',fontSize:8,color:'#547397'},
        {text:title,bold:true,fontSize:17,color:'#123d73',margin:[0,4]}]},
      footer:(n,total)=>({margin:[32,14],fontSize:9,color:'#526b87',columns:['Nilai lengkap di bawah 75 wajib remedial. Draf masih dapat berubah.',{text:n+' / '+total,alignment:'right',width:60}]}),
      content
    });
    const blob=await new Promise(resolve=>doc.getBlob(resolve));
    scope.assertCurrent();
    if(current!==revision||selected!==groups)return;
    const link=element('a');link.href=URL.createObjectURL(blob);link.download=filename;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }catch(error){
    pdfReady=null;message.textContent='PDF gagal dibuat. Silakan coba lagi.';
  }finally{download.disabled=!groups.length;download.textContent='Unduh PDF'}
};
if(!scope||!['SUPERVISOR','DIREKTUR'].includes(scope.activeRole)){
  message.textContent='Masuk dengan akun supervisor pendidikan atau direktur untuk melihat nilai.';
}else{
  db=getDatabase(initializeApp(window.CAHAYA_CONFIG.firebase));
  for(let y=start;y>=Math.min(2025,start-2);y--)year.add(new Option(y+'/'+(y+1)));
  term.value=now.getMonth()<6?'Genap':'Ganjil';
  year.onchange=$('refresh').onclick=load;
  term.onchange=grade.onchange=subject.onchange=render;
  load();
}
