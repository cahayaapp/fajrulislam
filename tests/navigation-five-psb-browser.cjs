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
    for(const fixture of [...fixtures.filter(f=>f.user.defaultRole!=='WALI_SANTRI'),{name:'ADMIN legacy',user:{username:'admin',role:'admin',roles:['admin'],akses:['admin']}}]){
      const c=await context(fixture.user),p=await c.newPage();await p.goto(origin+'/main-dashboard.html');await p.locator('#mobileBottomNav.ready').waitFor();
      const ids=await p.locator('#mobileBottomNav button').evaluateAll(els=>els.map(el=>el.dataset.menuId));assert.equal(ids.length,5,fixture.name);assert.equal(ids[2],'menu-home',fixture.name);assert.equal(new Set(ids).size,5,fixture.name);
      const geometry=await p.locator('#mobileBottomNav').evaluate(nav=>{const a=nav.getBoundingClientRect(),b=nav.querySelectorAll('button')[2].getBoundingClientRect();return Math.abs((a.left+a.width/2)-(b.left+b.width/2))});assert(geometry<2,fixture.name+' Home is centered');
      await p.evaluate(()=>{const role=CahayaFeatures.key(ensureActiveRole());featureManagementRulesCache={roles:{[role]:{menuSchemaVersion:4,enabledMenus:[],placements:{bottom:['missing','menu-chat']}}}};renderMobileBottomNav()});
      const restricted=await p.locator('#mobileBottomNav button').evaluateAll(els=>els.map(el=>el.dataset.menuId));assert.equal(restricted.length,5,fixture.name+' restricted config');assert.equal(restricted[2],'menu-home');assert(!restricted.includes('menu-chat'));await c.close();
    }
    const multi={...profile('GURU_PONDOK'),roles:['GURU_PONDOK','DAPUR'],assignments:{GURU_PONDOK:assignments.GURU_PONDOK,DAPUR:{}}};
    const switchedContext=await context(multi),switched=await switchedContext.newPage();await switched.goto(origin+'/main-dashboard.html');await switched.locator('#mobileBottomNav.ready').waitFor();
    await switched.evaluate(()=>openAuthorizedMenu('menu-kalender-pendidikan'));
    await switched.evaluate(async()=>{await setActiveRole('DAPUR');openAuthorizedMenu('menu-home')});
    await switched.waitForFunction(()=>document.querySelector('#contentFrame').src.includes('home-dapur'));
    await switched.goBack();await switched.waitForFunction(()=>ensureActiveRole()==='DAPUR'&&document.querySelector('#contentFrame').src.includes('home-dapur'));
    assert.equal(await switched.locator('#mobileBottomNav button').count(),5);await switchedContext.close();
    const user={...profile('GURU_PONDOK'),psbStaff:true},c=await context(user);
    await c.route('**/psb/api.js*',r=>r.fulfill({contentType:'text/javascript',body:`
      export const auth={currentUser:{uid:'fixture'}};export const $=id=>document.getElementById(id),esc=v=>String(v||'').replaceAll('<','&lt;');export const message=t=>{$('message').textContent=t||''},errorMessage=e=>e.message,busy=async(el,fn)=>fn();
      const application={uid:'applicant1',status:'SUBMITTED',registration:{studentName:'Santri Uji'},interview:{status_kelulusan:'DITERIMA',interviewer:'Penguji'}};
      export async function call(action){if(['list','interviews'].includes(action))return{applications:[application]};if(action==='detail')return{application};throw Error('Unexpected write '+action)}
    `}));
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(origin+'/main-dashboard.html');await p.locator('#mobileBottomNav.ready').waitFor();
    await p.evaluate(()=>openAuthorizedMenu('menu-home'));
    await p.evaluate(()=>openAuthorizedMenu('menu-kalender-pendidikan'));
    await p.evaluate(()=>openAuthorizedMenu('menu-psb'));
    const psb=p.locator('#contentFrame').contentFrame();await psb.locator('[data-open]').waitFor();
    await psb.locator('[data-open]').click();await psb.locator('[data-detail-tab="registration"]').waitFor();
    await psb.locator('[data-detail-tab="interview"]').click();
    const draft=psb.locator('[data-action="interview"] textarea').first();await draft.fill('Catatan belum disimpan');
    await p.goBack();await psb.locator('[data-detail-tab="registration"].active').waitFor();
    await p.goForward();await psb.locator('[data-detail-tab="interview"].active').waitFor();assert.equal(await draft.inputValue(),'Catatan belum disimpan');await p.goBack();await psb.locator('[data-detail-tab="registration"].active').waitFor();
    await p.goBack();await psb.locator('.applicant-directory').waitFor();
    await p.goBack();await p.waitForFunction(()=>document.querySelector('#contentFrame').src.includes('kalender.html'));
    await p.goBack();await p.waitForFunction(()=>document.querySelector('#contentFrame').src.includes('home-guru.html'));
    assert(p.url().includes('main-dashboard.html'));
    // Reopening PSB uses the same cached frame and still goes back to Home.
    await p.evaluate(()=>openAuthorizedMenu('menu-psb'));await psb.locator('#backPsb').click();await p.waitForFunction(()=>document.querySelector('#contentFrame').src.includes('home-guru.html'));
    await p.evaluate(()=>openAuthorizedMenu('menu-psb'));await psb.locator('[data-view="interviewsView"]').click();await psb.locator('[data-report]').click();await psb.locator('#interviewDialog').waitFor();
    await p.goBack();await psb.locator('#interviewDialog').waitFor({state:'hidden'});assert(await psb.locator('#interviewsView').isVisible());
    await p.goBack();assert(await psb.locator('#applicantsView').isVisible());
    assert.deepEqual(errors,[]);await c.close();console.log('PASS all staff roles have five buttons; PSB browser Back, detail, tabs, dialog and previous page');
  }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
