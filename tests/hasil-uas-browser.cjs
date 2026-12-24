const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright');
const R=require('../js/role-system-v2'),M=require('../js/role-menu-v2'),N=require('../js/role-navigation-v2');
const fixture=(role,unit,area='GURU_PONDOK')=>({username:'uji',roleSystemVersion:2,roles:[role],assignments:{[role]:{unit,supervisedRoles:[area]}}});
const route='supervisor/hasil-uas.html';
for(const user of [fixture('SUPERVISOR','PUTRI','DAPUR'),fixture('GURU_PONDOK','PUTRA')]){
  assert(!N.canAccessRoute(R.resolveSession(user),route).ok);
}
const sdk=`export const initializeApp=()=>({}),getDatabase=()=>({}),ref=(db,path)=>path,query=(...args)=>args,orderByChild=v=>v,equalTo=v=>v;
export async function get(args){
  if(args==='cahaya_app/master_akademik/kelas')return {val:()=>({'Kelas 4 Putri':['Aulia','Bunga','Citra','Dewi'],'Kelas 4 Putra':['Dani']})};
  if(args==='cahaya_app/jadwal_pelajaran')return {val:()=>['Aqidah','Fiqih','Fiqih','Al-Qur’an'].map(mapel=>({kelas:'Kelas 4 Putri',mapel}))};
  if(args==='cahaya_app/program_quran_santri')return {val:()=>({a:{namaSantri:'Aulia',kelasAkademik:'Kelas 4 Putri',programQuran:'Tahsin',tahsinLevel:'LEVEL_1',effectiveFrom:'2026-09-01'}})};
  window.args=args;
  const row={tahun_akademik:'2026/2027',jenis_ujian:'Semester',semester:'Ganjil',kelas:'Kelas 4 Putri',mata_pelajaran:'Aqidah',nama_santri:'Aulia',nilai_total:74.99,status_nilai:'FINAL',keterangan:'Ulangi materi bab dua.'};
  return {val:()=>[row,{...row,nama_santri:'Bunga',nilai_total:75,keterangan:''},
    {...row,nama_santri:'Citra',nilai_total:0,status_input:'parsial',status_nilai:'DRAFT'},
    {...row,kelas:'Kelas 4 Putra',nama_santri:'Dani',nilai_total:0},
    {...row,jenis_ujian:'Triwulan'},{...row,semester:'Genap'},
    ...Array.from({length:43},(_,i)=>({...row,mata_pelajaran:'Bahasa Arab',nama_santri:'Santri '+i,nilai_total:86,keterangan:'Perhatikan kaidah dan latihan membaca.'}))]};
}`;
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  for(const role of ['SUPERVISOR','DIREKTUR']){
   const user=fixture(role,role==='SUPERVISOR'?'PUTRI':'ALL');
   assert(M.model(R.resolveSession(user)).some(item=>item.id==='menu-hasil-uas'));
   const page=await browser.newPage({viewport:{width:role==='SUPERVISOR'?390:1280,height:850}});
   page.setDefaultTimeout(8000);
   page.on('pageerror',e=>console.error(e.message));
   await page.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
   await page.addInitScript(u=>localStorage.setItem('cahayaCurrentUser',JSON.stringify(u)),user);
   await page.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.hostname==='www.gstatic.com')return r.fulfill({contentType:'application/javascript',body:sdk});
     if(u.hostname!=='fixture.test')return r.abort();
     return r.fulfill({path:path.join(process.cwd(),u.pathname)});
   });
   await page.goto('https://fixture.test/'+route);
   await page.waitForSelector('tbody tr');
   assert.deepEqual(await page.evaluate(()=>window.args),['cahaya_app/nilai_ujian','tahun_akademik','2026/2027']);
   assert.equal(await page.locator('tr.low').count(),role==='SUPERVISOR'?1:2);
   await page.selectOption('#grade','Kelas 4 Putri');
   await page.selectOption('#subject','Fiqih');
   assert.equal(await page.locator('tbody tr').count(),4);
   assert.equal(await page.getByRole('cell',{name:'Belum ada nilai'}).count(),4);
   await page.selectOption('#subject','Tahsin Level 1');
   assert.equal(await page.locator('tbody tr').count(),1);
   await page.selectOption('#subject','Tahfiz Al-Qur’an');
   assert.equal(await page.locator('tbody tr').count(),3);
   await page.selectOption('#subject','Aqidah');
   assert.equal(await page.locator('tbody tr').count(),4);
   assert.equal(await page.locator('tbody tr').nth(2).locator('td').nth(2).innerText(),'0');
   assert.equal(await page.locator('tbody tr').nth(3).locator('td').nth(2).innerText(),'Belum ada nilai');
   assert.match(await page.locator('tr.low').innerText(),/Ulangi materi/);
   assert.match(await page.locator('tbody tr').nth(1).innerText(),/Tuntas/);
   assert.match(await page.locator('tbody tr').nth(2).innerText(),/Belum lengkap/);
   if(role==='DIREKTUR')await page.selectOption('#subject','Fiqih');
   const waiting=page.waitForEvent('download');
   await page.click('#download');
   await (await waiting).saveAs('/tmp/uas-'+role+'.pdf');
   await page.selectOption('#term','Genap');
   assert.equal(await page.locator('tbody tr').count(),4);
   await page.close();
   console.log('PASS',role);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
