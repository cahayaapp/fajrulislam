const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

// Exercise semester entry using fixture data only; no production requests.
const sdk = `
export const initializeApp=()=>({}), getDatabase=()=>({}), ref=(db,path='')=>({path}),
 push=()=>({key:'new-score'}), set=()=>{}, remove=()=>{}, query=(r,...filters)=>({...r,filters}),
 orderByChild=field=>({field}), equalTo=value=>({value}), startAt=value=>({start:value}),
 endAt=value=>({end:value}), endBefore=value=>({before:value}), limitToLast=limit=>({limit});
export async function get(r){
 if(r.path==='cahaya_app/nilai_ujian_bulanan' && r.filters)throw Error('Index not defined: periode_ujian');
 const data=window.fixture[r.path]??null;
 return {val:()=>data,exists:()=>data!==null,size:Object.keys(data||{}).length};
}
export async function update(r,patch){Object.assign(window.fixture,patch);window.writes.push(patch)}
`;
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
 const url=new URL(route.request().url());
 if(url.hostname==='www.gstatic.com')return route.fulfill({contentType:'application/javascript',body:sdk});
 if(url.hostname!=='fixture.test')return route.abort();
 const file=path.join(process.cwd(),url.pathname);if(!fs.existsSync(file))return route.fulfill({status:404,body:''});await route.fulfill({path:file});
 });
 await page.addInitScript(()=>{
 localStorage.setItem('cahayaCurrentUser',JSON.stringify({uid:'multazam-fixture',nama:'Multazam',teacherCode:'MULTAZAM',roles:['GURU_PONDOK'],defaultRole:'GURU_PONDOK',roleSystemVersion:2,assignments:{GURU_PONDOK:{programDomain:'KEPONDOKAN'}}}));
 window.fixture={'cahaya_app/jadwal_pelajaran':[{guruKode:'MULTAZAM',mapel:'Aqidah Tasawuf',kelas:'Kelas 4 Putra'}],'cahaya_app/master_akademik/kelas':{'Kelas 4 Putra':['SANTRI UJI']}};window.writes=[];
 });
 await page.clock.setFixedTime(new Date('2026-12-20T17:00:00+07:00'));
 await page.goto('https://fixture.test/guru/inputNilaiUjian.html');
 await page.waitForFunction(()=>document.querySelector('#guruPenguji').value==='Multazam');assert.equal(await page.locator('#multazamOctoberSessions').count(),0);assert.equal(await page.locator('#toast').isVisible(),false);
 await page.locator('#loadingOverlay').waitFor({state:'hidden'});
 await page.screenshot({path:`/tmp/semester-start-${width}.png`});
 await page.locator('[onclick="selectAssessmentType(\'kitab_tanpa_praktek\')"]').click();
 await page.locator('[data-subject="Aqidah Tasawuf"]').click();
 await page.locator('[onclick="selectExamType(\'Semester\')"]').click();
 await page.locator('[data-period="Semester 1"]').click();
 await page.waitForSelector('.input-dinamis');
 assert.equal(await page.locator('.input-dinamis').count(),3);await page.locator('.input-dinamis').nth(0).fill('80');await page.locator('.input-dinamis').nth(1).fill('85');await page.locator('.input-dinamis').nth(2).fill('90');await page.locator('#btnSimpan').click();await page.waitForFunction(()=>window.writes.length>0);const saved=await page.evaluate(()=>window.writes.flatMap(p=>Object.entries(p)).find(([key,v])=>key.startsWith('cahaya_app/nilai_ujian/')&&v.nama_santri==='SANTRI UJI')?.[1]);assert(saved);assert.equal(saved.jenis_ujian,'Semester');assert.equal(saved.periode_ujian,'Semester 1');assert.equal(saved.nilai_syafawi,80);assert.equal(saved.nilai_tahriri,85);assert.equal(saved.nilai_tashnif,90);assert.deepEqual(errors,[]);await page.waitForFunction(()=>document.querySelector('#toastTitle').textContent==='Nilai berhasil disimpan'&&document.querySelector('#toast').classList.contains('show'));assert(await page.locator('#toast').isVisible());await page.waitForFunction(()=>!document.querySelector('#toast').classList.contains('show'));assert.equal(await page.locator('#toast').isVisible(),false);console.log('PASS semester selection, editable scores and draft save without historical shortcut');
 await page.screenshot({path:`/tmp/semester-scores-${width}.png`});await page.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
