const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright');
const R=require('../js/role-system-v2'),M=require('../js/role-menu-v2'),N=require('../js/role-navigation-v2');
const route='pembinaan/karakter-semester.html';
const sdk=`
export const initializeApp=()=>({}),getDatabase=()=>({}),ref=(_,p)=>p;
const records={'cahaya_app/master_usrah/Usrah 3':['Ahmad','Bilal'],'cahaya_app/master_usrah/Usrah 4':['Citra']};
window.records=records;
export async function get(p){window.reads.push(p);return {val:()=>records[p]||null}}
export async function runTransaction(p,fn){
 const next=fn(records[p]||null);
 if(next)records[p]=next;
 return {committed:!!next};
}`;
assert(!N.canAccessRoute(R.resolveSession({roleSystemVersion:2,roles:['NAQIB']}),route).ok);
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  for(const role of ['MENTOR_USRAH','DIREKTUR']){
   const user={username:'uji',roleSystemVersion:2,roles:[role],assignments:{MENTOR_USRAH:{usrahIds:['USRAH_3']}}};
   assert(M.model(R.resolveSession(user)).some(item=>item.route===route));
   const page=await browser.newPage({viewport:{width:role==='DIREKTUR'?1280:390,height:840}});
   page.setDefaultTimeout(4500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(u=>{window.reads=[];localStorage.setItem('cahayaCurrentUser',JSON.stringify(u))},user);
   await page.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.hostname==='www.gstatic.com')return r.fulfill({contentType:'application/javascript',body:sdk});
     if(u.hostname!=='fixture.test')return r.abort();
     return r.fulfill({path:path.join(process.cwd(),u.pathname)});
   });
   await page.goto('https://fixture.test/'+route);
   if(role==='DIREKTUR')await page.selectOption('#group','Usrah 3');
   else assert.deepEqual(await page.locator('#group option').allTextContents(),['Usrah 3']);
   await page.selectOption('#student','Ahmad');
   await page.waitForSelector('#assessment');
   await page.click('#save');
   assert.match(await page.innerText('#feedback'),/Lengkapi/);
   await page.fill('#summary','Semakin mandiri.');
   await page.selectOption('#student','Bilal');
   await page.waitForSelector('#assessment');
   assert.equal(await page.inputValue('#summary'),'');
   await page.selectOption('#student','Ahmad');
   await page.waitForSelector('#assessment');
   assert.equal(await page.inputValue('#summary'),'Semakin mandiri.');
   await page.evaluate(()=>document.querySelectorAll('input[name^="awal_"][value="2"]').forEach(el=>el.click()));
   await page.click('#baseline');
   await page.waitForFunction(()=>document.querySelector('#baselineStatus').textContent.includes('tersimpan'));
   assert.equal(await page.evaluate(()=>Object.keys(records).some(k=>k.includes('asesmen_akhir_semester'))),false);
   await page.evaluate(()=>sessionStorage.clear());
   await page.selectOption('#student','Bilal');
   await page.selectOption('#student','Ahmad');
   await page.waitForSelector('#assessment');
   assert.equal(await page.locator('input[name^="awal_"]:checked').count(),12);
   await page.evaluate(()=>document.querySelectorAll('input:not([name^="awal_"])[value="4"]').forEach(el=>el.click()));
   assert.match(await page.inputValue('#spiritual'),/Pada awal semester.*pengingat.*Saat ini.*sebelum azan/);
   assert.match(await page.inputValue('#summary'),/kemajuan/);
   await page.fill('#summary','Catatan khusus mentor');
   await page.evaluate(()=>document.querySelector('input[name="em1"][value="1"]').click());
   assert.equal(await page.inputValue('#summary'),'Catatan khusus mentor');
   await page.click('#reset-summary');
   assert.match(await page.inputValue('#summary'),/lebih banyak pendampingan/);
   await page.evaluate(()=>document.querySelectorAll('input[name^="fi"][value="2"]').forEach(el=>el.click()));
   assert.match(await page.inputValue('#fisik'),/Sejak awal semester hingga saat ini/);
   await page.locator('.phase-head').first().scrollIntoViewIfNeeded();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.screenshot({path:'/tmp/semester-'+role+'.png'});
   await page.click('#save');
   await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('tersimpan untuk rapor'));
   const entry=await page.evaluate(()=>Object.entries(records).find(([k])=>k.includes('asesmen_akhir_semester')));
   assert.equal(entry[1].observasiPilihan.spiritual.sp1,'4');
   assert.equal(entry[1].observasiAwal.spiritual.sp1,'2');
   assert.match(entry[1].narasi.fisik,/Sejak awal semester/);
   assert.match(entry[1].tindakLanjut.rangkumanSemesterIni,/kemajuan/);
   await page.selectOption('#student','Bilal');
   await page.selectOption('#student','Ahmad');
   await page.waitForSelector('#assessment');
   assert.equal(await page.inputValue('#summary'),entry[1].tindakLanjut.rangkumanSemesterIni);
   await page.evaluate(k=>window.records[k].revision++,entry[0]);
   await page.click('#save');
   await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('telah berubah'));
   assert.deepEqual(errors,[]);
   await page.close();console.log('PASS',role);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
