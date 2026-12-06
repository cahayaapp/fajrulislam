'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const read=f=>fs.readFileSync(f,'utf8');
for(const file of ['main-dashboard.html','role-workspace.html','kesehatan/sop.html','kesehatan/pemeriksaan.html','kesehatan/perizinan-uks.html']){
 for(const [,version] of read(file).matchAll(/js\/role-(?:system|route-registry|navigation|menu)-v2\.js\?v=(\d+)/g))assert.equal(version,'313',file+' must refresh cached UKS menu scripts');
 assert.equal(read(file),read('docs/'+file));
}
const exam=read('kesehatan/pemeriksaan.html'),permit=read('kesehatan/perizinan-uks.html');
const roster={};
vm.createContext(roster);
vm.runInContext(`let studentDirectory=new Map();const normalizedKey=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),getGenderByUsrah=()=>'';${exam.slice(exam.indexOf('    function normalizeStudentList('),exam.indexOf('    function showToast('))}${exam.slice(exam.indexOf('    function ensureStudent('),exam.indexOf('    function fillStudentOptions('))};this.build=buildStudentDirectory;this.students=()=>[...studentDirectory.values()];`,roster);
roster.build({'Usrah 7':['SANTRI A']},{kelas:{'Kelas 1 Putri':['SANTRI A',{nama:'SANTRI B'}]},mapel:['ADAB'],guru:[{nama:'AHMAD IMBRON'}],pkbm:{pelajaran:[{nama:'MATEMATIKA'}],guru:['GURU PKBM']}},{id:{namaSantri:'SANTRI C',kelas:'Kelas 2 Putri'}});
assert.deepEqual(Array.from(roster.students(),s=>s.nama),['SANTRI A','SANTRI B','SANTRI C']);
assert.equal(roster.students()[0].kelas,'Kelas 1 Putri');assert.equal(roster.students()[0].usrah,'Usrah 7');
const elements={},writes=[];
const context={window:{},document:{getElementById:id=>elements[id]??={value:'',innerHTML:'',classList:{add(){},remove(){}}}},localStorage:{getItem:()=>'{"nama":"Petugas UKS"}'},confirm:()=>true,initializeApp:()=>({}),getDatabase:()=>({}),ref:(db,p)=>p,query:r=>r,limitToLast:()=>500,push:()=>({key:'new-permit'}),update:async(_,v)=>writes.push(v)};
context.window.CAHAYA_CONFIG={firebase:{}};
const records={current:{tanggalPemeriksaan:'2026-11-24',identitasSantri:{namaSantri:'SANTRI A',kelas:'Kelas 1 Putri',usrah:'Usrah 7'},disposisi:{keputusan:'Dirujuk ke Fasilitas Kesehatan'}},legacy:{identitas:{namaSantri:'SANTRI LAMA',kelas:'Kelas 2',usrah:'Usrah 8'},disposisi:{keputusan:'Dijemput Wali Santri'}}};
context.get=async path=>({val:()=>path.endsWith('pemeriksaan_kesehatan')?records:{}});
let code=permit.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/import\{[^}]+\}from"[^"]+";/g,'').replace('window.loadAll=loadAll;loadAll();','window.loadAll=loadAll;');
vm.runInNewContext(code,context);
(async()=>{
 await context.window.loadAll();
 assert.match(elements.tbody.innerHTML,/SANTRI A/);assert.match(elements.tbody.innerHTML,/Kelas 1 Putri/);assert.match(elements.tbody.innerHTML,/Usrah 7/);assert.match(elements.tbody.innerHTML,/SANTRI LAMA/);
 context.window.openDetail(0);assert.match(elements.modalTitle.textContent,/SANTRI A/);
 elements.q.value='Usrah 7';vm.runInNewContext('render()',context);assert(!elements.tbody.innerHTML.includes('SANTRI LAMA'));
 await context.window.submitPermit(0);
 const saved=writes[0]['cahaya_app/perizinan_santri/new-permit'];assert.equal(saved.namaSantri,'SANTRI A');assert.equal(saved.kelas,'Kelas 1 Putri');assert.equal(saved.usrah,'Usrah 7');
 const R=require('../js/role-system-v2.js'),N=require('../js/role-navigation-v2.js'),M=require('../js/role-menu-v2.js'),{profile}=require('./role-menu-v2-fixtures.cjs');
 const session=R.resolveSession(profile('KESEHATAN'),{getItem:()=>null,setItem(){}});
 assert(N.canAccessRoute(session,'kesehatan/sop.html').ok);assert(M.model(session).some(x=>x.id==='menu-sop-uks'));
 for(const file of ['kesehatan/pemeriksaan.html','kesehatan/perizinan-uks.html','kesehatan/sop.html','downloads/sop-poskestren.docx','js/role-system-v2.js','js/role-menu-v2.js','js/role-navigation-v2.js','js/role-route-registry-v2.js','main-dashboard.html'])assert(fs.readFileSync(file).equals(fs.readFileSync('docs/'+file)),file+' mirror');
 for(const html of [exam,permit,read('kesehatan/sop.html')])for(const [,attrs,code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(!code.trim())continue;if(attrs.includes('module')){const r=cp.spawnSync(process.execPath,['--input-type=module','--check'],{input:code,encoding:'utf8'});assert.equal(r.status,0,r.stderr)}else new vm.Script(code)}
 console.log('PASS student-only roster, current/legacy referral identity, search, details, saved permit identity, SOP role access, syntax and deployment mirrors');
})().catch(e=>{console.error(e);process.exitCode=1});
