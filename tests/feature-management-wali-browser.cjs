// Production-shaped existing Wali linkage; authentication/database are fixtures.
// Never logs into the actual parent's account or sends data to Firebase.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
  try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))}catch{res.writeHead(404).end()}
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin=`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    for(const canonical of [false,true]){
      const context=await browser.newContext({viewport:{width:409,height:720},serviceWorkers:'block'});
      await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.fulfill({body:'',contentType:'text/javascript'}));
      await context.addInitScript(({canonical})=>{
        window.__reads=[];window.__writes=[];window.__queries=[];
        const profile={username:'akbar308',akses:['wali'],namaAnak:'AKBAR PRAYOGA',...(canonical?{roleSystemVersion:2,roles:['WALI_SANTRI'],defaultRole:'WALI_SANTRI',assignments:{WALI_SANTRI:{}}}:{})};
        window.__profile=profile;
        const write=()=>{window.__writes.push('blocked');throw Error('Fixture forbids all writes')};
        const snapshot=value=>({val:()=>value,exists:()=>!!value,forEach:fn=>Object.entries(value||{}).forEach(([key,v])=>fn({...snapshot(v),key}))});
        const ref=p=>{
          const bulan=new Intl.DateTimeFormat('id-ID',{month:'long'}).format(new Date()),timestamp=new Date().toISOString();
          const exams={own:{nama_santri:'AKBAR PRAYOGA',mata_pelajaran:'OWN CHILD FIXTURE',materi_ujian:'OWN MATERIAL',nilai_total:85,bulan,timestamp},other:{nama_santri:'UNRELATED CHILD',mata_pelajaran:'FORBIDDEN OTHER FIXTURE',materi_ujian:'DO NOT SHOW',nilai_total:99,bulan,timestamp}};
          const dateParts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
          const day=`${dateParts.year}-${dateParts.month}-${dateParts.day}`;
          const mentoring={own:{namaSantri:'AKBAR PRAYOGA',tanggal:day,usrah:'Usrah 1',mentor:'Mentor fixture',targetBaru:'TARGET ANANDA',syukurPekan:'SYUKUR ANANDA',strongWhy:'WHY ANANDA',strategi:'STRATEGI ANANDA',catatanMentor:'PRIVATE MENTOR NOTE',fokusTipe:'PERBAIKI',cahayaKlarifikasi:{answers:{sp1:3},dimensions:{spiritual:{note:'Catatan klarifikasi ananda'}}},hasilTarget:{status:'TERCAPAI',keterangan:'HASIL ANANDA'}},other:{namaSantri:'UNRELATED CHILD',tanggal:day,targetBaru:'SECRET OTHER MENTORING'}};
          const program={own:{tanggal:day,program:'Halaqah Pagi',data:[{nama:'AKBAR PRAYOGA',status:'H'}]}};
          const cases={own:{santri:'AKBAR PRAYOGA',tanggalKejadian:day,sumberCaseId:'case-own',status:'SELESAI',deskripsiAwal:'UJI KASUS',kategoriAkhir:'Bimbingan',konselorPenindak:'Konselor Fixture'}};
          const fixture=p==='cahaya_app/log_mentoring_naqib'?mentoring:p==='cahaya_app/wali_index/akbarprayoga/nilai_bulanan'?exams:p==='cahaya_app/wali_index/akbarprayoga/program'?program:p==='cahaya_app/wali_index/akbarprayoga/kasus_konselor'?cases:null;
          const snap=snapshot(fixture),params={},q={once:async()=>{window.__reads.push('RTDB:'+p);window.__queries.push({path:p,...params});if(p==='cahaya_app/log_mentoring_naqib'&&localStorage.getItem('testMentoringDenied'))throw Error('PERMISSION_DENIED fixture');return snap},get:async()=>snap,on:(event,fn)=>{window.__reads.push('LISTEN:'+p);fn?.(snap)},off(){},set:write,update:write,push:write,child:k=>ref(p+'/'+k)};
          for(const k of ['orderByChild','equalTo','startAt','endAt','limitToLast','limitToFirst'])q[k]=value=>{params[k]=value;return q};
          return q;
        };
        const auth={currentUser:{uid:'mock-akbar308',email:'akbar308@cahayaapp.id'},signInWithEmailAndPassword:async()=>({user:auth.currentUser}),onAuthStateChanged:fn=>{queueMicrotask(()=>fn(auth.currentUser));return ()=>{}},signOut:async()=>{}};
        const firestore={collection:p=>({doc:id=>({get:async()=>{window.__reads.push('FS:'+p+'/'+id);return {exists:p==='users'||p==='settings',data:()=>p==='users'?profile:{wali:['menu-beranda-wali','menu-akademik-wali','menu-karakter-wali','menu-pembinaan-wali','menu-riwayat-kesehatan-wali','menu-informasi-penting-wali']}}},set:write,update:write}),get:async()=>({docs:[],forEach(){}})})};
        window.firebase={apps:[{}],initializeApp(){},auth:()=>auth,firestore:()=>firestore,database:()=>({ref}),messaging:()=>({onMessage(){},getToken:async()=>null})};
        window.firebase.messaging.isSupported=()=>false;
      },{canonical});
      const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));

      await context.addInitScript(()=>localStorage.setItem('cahayaCurrentUser',JSON.stringify(window.__profile)));
      await page.goto(origin+'/wali/dashboard/index.html');
      await page.waitForFunction(()=>document.getElementById('studentNameLabel')?.textContent==='AKBAR PRAYOGA');
      const home=page.locator('#contentFrame').contentFrame();await home.locator('#mobileRoleHome').waitFor();
      const bottom=await page.locator('#waliMobileBottomNav button').evaluateAll(els=>els.map(el=>el.dataset.menuId));assert.equal(bottom.length,5);assert.equal(bottom[2],'menu-beranda-wali');
      await page.evaluate(async()=>{
        const original=db.collection.bind(db);
        const config={roles:{'wali-santri':{menuSchemaVersion:3,enabledMenus:Object.keys(WALI_MENU_CONFIG).filter(id=>id!=='menu-jurnal-liburan-wali'),placements:{quick:['menu-perizinan-wali','menu-informasi-kalender-wali'],sidebar:['menu-perizinan-wali'],bottom:['menu-perizinan-wali','menu-informasi-kalender-wali','menu-mentoring-wali']}}}};
        db.collection=path=>{const collection=original(path);if(path!=='settings')return collection;const oldDoc=collection.doc.bind(collection);collection.doc=id=>id==='feature_management'?{get:async()=>({exists:true,data:()=>config})}:oldDoc(id);return collection};
        await loadWaliAuthorization(true);
      });
      assert.equal(await page.evaluate(()=>isWaliMenuAllowed('menu-jurnal-liburan-wali')),false);
      assert.deepEqual(await page.locator('#waliMobileBottomNav button').evaluateAll(els=>els.map(el=>el.dataset.menuId)),['menu-perizinan-wali','menu-informasi-kalender-wali','menu-beranda-wali','menu-mentoring-wali','utility-menu']);
      assert(await page.locator('#menu-mentoring-wali').evaluate(el=>el.classList.contains('feature-sidebar-hidden')));
      await Promise.all([page.waitForEvent('framenavigated',frame=>frame.url().includes('beranda.html')),page.evaluate(()=>document.querySelector('#contentFrame').contentWindow.location.reload())]);
      await home.locator('#mobileRoleHome').waitFor();
      assert.deepEqual(await home.locator('.mh-quick-card').evaluateAll(els=>els.map(el=>el.dataset.mhId)),['menu-perizinan-wali','menu-informasi-kalender-wali']);
      assert.deepEqual(errors,[]);await context.close();console.log('PASS Wali configured navigation, canonical='+canonical);
    }
  }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
