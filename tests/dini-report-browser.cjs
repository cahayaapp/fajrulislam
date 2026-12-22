const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const R = require('../js/role-system-v2');
const N = require('../js/role-navigation-v2');
const M = require('../js/role-menu-v2');
const user = {username:'diniindriani', nama:'Dini Indriani',roleSystemVersion:2,roles:['SUPERVISOR'],
  assignments:{SUPERVISOR:{unit:'PUTRI',supervisedRoles:['NAQIBAH']}}};
const report = M.model(R.resolveSession(user)).find(item=>item.id==='menu-laporan-murojaah');
assert(report);
const other = R.resolveSession({...user,username:'other'});
assert(!M.model(other).some(item=>item.id===report.id));
assert(!N.canAccessRoute(other,report.route).ok);
assert(!N.decision(R.resolveSession(user),'menu-home',report.route).ok);
const sdk = `
export const initializeApp=()=>({}),getDatabase=()=>({}),ref=()=>({}),push=()=>({key:'fixture'}),
  get=()=>{},set=()=>{},update=async (_,data)=>{window.saved=data};
`;
(async()=>{
  const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  try {
    const page=await browser.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror',error=>console.error(error.message));
    await page.addInitScript(profile=>localStorage.setItem('cahayaCurrentUser',JSON.stringify(profile)),user);
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname==='www.gstatic.com')return route.fulfill({contentType:'application/javascript',body:sdk});
      if(url.hostname!=='fixture.test')return route.abort();
      return route.fulfill({path:path.join(process.cwd(),url.pathname)});
    });
    await page.goto('https://fixture.test/'+report.route);
    await page.waitForSelector('.student-option');
    const names=await page.locator('.student-option input').evaluateAll(inputs=>inputs.map(i=>i.value));
    const expected=await page.evaluate(()=>Object.entries(window.CAHAYA_MASTER_DATA.santriByClass)
      .filter(([key])=>key.includes('Putri')).flatMap(([,students])=>students));
    assert(names.length && names.every(name=>expected.includes(name)));
    await page.locator('.student-option').first().click();
    await page.selectOption('#lp_namaPelapor',{index:1});
    await page.locator('[name=bidangPelanggaran]').first().evaluate(el=>el.click());
    await page.fill('#lp_keterangan','Pengujian lokal');
    await page.click('#btnLapor');
    await page.waitForFunction(()=>window.saved);
    const saved=await page.evaluate(()=>window.saved['cahaya_app/log_lapor_inisiatif/fixture']);
    assert.equal(saved.unit,'PUTRI');
    assert.equal(saved.jalurPenanganan,'KONSELOR');
    assert.equal(saved.namaPenginput,user.nama);
    console.log('PASS Dini only, Putri roster and counselor submission');
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
