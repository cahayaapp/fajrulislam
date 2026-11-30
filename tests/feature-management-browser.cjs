// Navigation integration: real local HTML/JS, offline Firebase fixtures only.
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{fixtures,profile,assignments}=require('./role-menu-v2-fixtures.cjs');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://x').pathname));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))}catch{res.writeHead(404).end()}});
const app=`export const initializeApp=()=>({}),getApps=()=>[{}],getApp=()=>({});`;
const database=`
export const getDatabase=()=>({}),ref=(d,p='')=>({p}),child=(r,p)=>({p:r.p+'/'+p}),query=(r,...q)=>({...r,q});
export const orderByChild=k=>({k}),orderByKey=()=>({}),startAt=v=>({v}),endAt=v=>({v}),endBefore=v=>({v}),startAfter=v=>({v}),equalTo=v=>({v}),limitToLast=v=>({v}),limitToFirst=v=>({v});
function snap(r){const value=r.p?.startsWith('cahaya_app/master_usrah/')?['SANTRI FIXTURE']:null;return {key:r.p?.split('/').pop(),val:()=>value,exists:()=>value!==null,forEach(){},child:()=>snap({}),size:0}}
export async function get(r){window.__reads.push(r.p);return snap(r)}
export function onValue(r,fn){window.__reads.push(r.p);setTimeout(()=>fn(snap(r)),0);return ()=>{}}
export const off=()=>{},onDisconnect=()=>({}),serverTimestamp=()=>0;
export async function set(){throw Error('Forbidden write in navigation fixture')}
export const update=set,remove=set,runTransaction=set,push=()=>({key:'blocked',p:'blocked'});
`;
const auth=`export const getAuth=()=>({currentUser:{uid:'navigation-fixture',email:'fixture@cahayaapp.id'}}),onAuthStateChanged=(a,fn)=>{setTimeout(()=>fn(a.currentUser),0);return ()=>{}},signOut=async()=>{};`;
const firestore=`export const getFirestore=()=>({}),collection=(d,p)=>({p}),doc=(d,p,id)=>({p:p+'/'+(id||'')}),query=(r,...q)=>r,where=()=>({}),orderBy=()=>({}),limit=()=>({}),serverTimestamp=()=>0;export const getDoc=async()=>({exists:()=>false,data:()=>({})}),getDocs=async()=>({docs:[],empty:true,forEach(){}}),onSnapshot=(r,fn)=>{fn({docs:[],forEach(){}});return ()=>{}};export const setDoc=async()=>{throw Error('Forbidden write')},updateDoc=setDoc,addDoc=setDoc,deleteDoc=setDoc;`;
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const results=[];
  async function context(user,width=409){
    const c=await browser.newContext({viewport:{width,height:720},serviceWorkers:'block'});
    await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin))return r.continue();let body='';const version=Number(u.match(/firebasejs\/(\d+)\./)?.[1]||0);if(version>=9){if(u.includes('firebase-app.js'))body=app;else if(u.includes('firebase-database.js'))body=database;else if(u.includes('firebase-auth.js'))body=auth;else if(u.includes('firebase-firestore.js'))body=firestore;}return r.fulfill({contentType:'text/javascript',body})});
    await c.addInitScript(user=>{
      window.__reads=[];window.__writes=[];
      if(window===window.top&&!sessionStorage.getItem('nav-fixture')){localStorage.clear();localStorage.setItem('cahayaCurrentUser',JSON.stringify(user));sessionStorage.setItem('nav-fixture','1')}
      const empty={val:()=>null,exists:()=>false,forEach(){},child:()=>empty};
      const forbidden=()=>{window.__writes.push('blocked');throw Error('Forbidden fixture write')};
      const database={ref:p=>{const q={once:async()=>{window.__reads.push('RTDB:'+p);return empty},on:(event,fn)=>{window.__reads.push('LISTEN:'+p);if(typeof fn==='function')setTimeout(()=>fn(empty),0)},off(){},set:forbidden,update:forbidden,push:forbidden};for(const key of ['orderByChild','orderByKey','equalTo','startAt','endAt','limitToLast','limitToFirst'])q[key]=()=>q;return q}};
      const auth={currentUser:{uid:'navigation-fixture',email:'fixture@cahayaapp.id'},onAuthStateChanged:fn=>{setTimeout(()=>fn(auth.currentUser),0);return ()=>{}},signOut:async()=>{}};
      const collection=p=>({doc:id=>({get:async()=>{window.__reads.push('FS:'+p+'/'+id);return {exists:p==='users'||id==='feature_management',data:()=>id==='feature_management'?(window.__featureConfig||{}):user}},set:forbidden,update:forbidden}),get:async()=>({empty:true,docs:[],forEach(){}}),where:()=>collection(p),orderBy:()=>collection(p)});
      window.firebase={apps:[{}],initializeApp:()=>({}),auth:()=>auth,database:()=>database,firestore:()=>({collection}),messaging:()=>({})};
      window.firebase.firestore.FieldValue={serverTimestamp:()=>0};
    },user);return c;
  }
  try{
    const fixture=fixtures.find(f=>f.name==='GURU_PONDOK');
    const config={roles:{'guru-pondok':{menuSchemaVersion:2,enabledMenus:['menu-home','menu-kalender-pendidikan','menu-tahfiz','menu-nilai','menu-profil'],placements:{quick:['menu-nilai','menu-tahfiz'],other:['menu-profil','menu-kalender-pendidikan'],sidebar:['menu-tahfiz'],bottom:['menu-nilai','menu-tahfiz','menu-profil']},menuRoutes:[{id:'menu-absen-kbm',route:'guru/absensiPembelajaran.html'}]}}};
    const c=await context(fixture.user),p=await c.newPage();
    await c.addInitScript(config=>{window.__featureConfig=config;localStorage.setItem('cahayaFeatureManagementCache',JSON.stringify({t:Date.now(),v:config}))},config);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
    await p.goto(origin+'/main-dashboard.html');
    const home=p.locator('#contentFrame').contentFrame();await home.locator('#mobileRoleHome').waitFor();
    assert.deepEqual(await home.locator('.mh-quick-card').evaluateAll(els=>els.map(el=>el.dataset.mhId)),['menu-nilai','menu-tahfiz']);
    assert.deepEqual(await home.locator('.mh-menu-grid .mh-menu-card').evaluateAll(els=>els.map(el=>el.dataset.mhId)),['menu-profil','menu-kalender-pendidikan']);
    assert(await p.locator('#menu-nilai').evaluate(el=>el.classList.contains('feature-sidebar-hidden')));
    assert(await p.locator('#menu-tahfiz').isVisible());
    assert.deepEqual(await p.locator('#mobileBottomNav button').evaluateAll(els=>els.map(el=>el.dataset.menuId)),['menu-nilai','menu-tahfiz','menu-home','menu-profil','utility-menu']);
    assert.equal(await p.evaluate(()=>bolehAksesMenu('menu-absen-kbm')),false);
    assert.equal(await p.evaluate(()=>bolehAksesMenu('menu-nilai')),true);
    // Hidden sidebar placement must remain navigable from an authorized shortcut.
    await p.evaluate(()=>openAuthorizedMenu('menu-nilai'));
    await p.waitForFunction(()=>document.querySelector('#contentFrame').src.includes('inputNilaiUjian'));
    const registry=await p.evaluate(()=>CahayaFeatureManagementRegistry.snapshot());
    assert(registry.catalogs['guru-pondok'].some(x=>x.id==='menu-tahfiz'));
    assert(registry.catalogs.manajer.some(x=>x.id==='menu-kontrol-pembinaan--mentoring'));
    assert(registry.catalogs['wali-santri'].some(x=>x.id==='menu-perizinan-wali'));
    const direct=await c.newPage();await direct.goto(origin+'/guru/absensiPembelajaran.html');
    await direct.locator('#roleAccessDenied').waitFor();
    assert.match(await direct.locator('#roleDeniedReason').textContent(),/FEATURE_DISABLED/);
    assert.equal(errors.length,0,errors.join('\n'));
    const adminContext=await context({username:'admin-test',role:'admin',roles:['admin']},1280);
    await adminContext.addInitScript(registry=>{window.CahayaFeatureManagementRegistry={snapshot:()=>registry};window.__saved=[]},registry);
    await adminContext.route('**/firebase-firestore.js*',r=>r.fulfill({contentType:'text/javascript',body:firestore.replace("export const setDoc=async()=>{throw Error('Forbidden write')}","export const setDoc=async(ref,data,options)=>{window.__saved.push({ref,data,options})}")}));
    const admin=await adminContext.newPage();await admin.goto(origin+'/admin/database.html?view=fitur');
    await admin.locator('#featureRole option[value="guru-pondok"]').waitFor({state:'attached'});
    await admin.selectOption('#featureRole','guru-pondok');
    await admin.check('[data-placement-custom="quick"]');
    const choices=admin.locator('[data-placement="quick"]:not(:disabled)');
    for(let i=0;i<4;i++)await choices.nth(i).check();
    await choices.nth(4).click();assert.equal(await admin.locator('[data-placement="quick"]:checked').count(),4);
    await admin.check('[data-placement-custom="bottom"]');
    assert.equal(await admin.locator('[data-bottom-slot]').count(),3);
    await admin.click('#saveFeatureRole');
    await admin.waitForFunction(()=>window.__saved.length===1);
    const saved=await admin.evaluate(()=>window.__saved[0]);
    assert.deepEqual(Object.keys(saved.data.roles),['guru-pondok']);
    assert.equal(saved.data.roles['guru-pondok'].placements.quick.length,4);
    assert(saved.data.roles['guru-pondok'].menuRoutes.length>0);
    assert.deepEqual(saved.options,{merge:true});
    await admin.screenshot({path:'/tmp/cahaya-feature-management.png',fullPage:true});
    await admin.click('#resetFeatureRole');
    assert.equal(await admin.locator('[data-placement-custom="quick"]').isChecked(),false);
    await adminContext.close();
    await c.close();
    console.log('PASS configured quick, other, sidebar, bottom, authority, direct-route restriction and role catalogs');
  }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
