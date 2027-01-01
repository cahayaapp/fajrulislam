const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const sdk=`
export const initializeApp=()=>({}),getDatabase=()=>({}),ref=(_,p)=>p;
export const get=async path=>({val:()=>{
 if(path.includes('master_usrah'))return path.endsWith(' 1')?['Ana','Budi','Cici']:path.endsWith(' 7')?['Dewi']:[];
 const [,name]=JSON.parse(decodeURIComponent(path.split('karakter_')[1]));
 if(path.includes('_awal_')&&name==='Budi')return {observasiAwal:{},namaPenginput:'Mentor B'};
 if(path.includes('_akhir_')&&name==='Ana')return {observasiAwal:{},observasiPilihan:{},namaPenginput:'Mentor A'};
 return null;
}});
`;
(async()=>{
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
 const p=await b.newPage(),errors=[];
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,220))});p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
 p.setDefaultTimeout(4500);
 await p.addInitScript(()=>localStorage.setItem('cahayaCurrentUser',JSON.stringify(location.search.includes('supervisor')?{username:'spv',roles:['SUPERVISOR'],roleSystemVersion:2,defaultRole:'SUPERVISOR',assignments:{SUPERVISOR:{unit:'PUTRA',supervisedRoles:['GURU_PONDOK']}}}:{username:'uji',roles:['DIREKTUR'],roleSystemVersion:2,defaultRole:'DIREKTUR'})));
 await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.hostname==='www.gstatic.com')return r.fulfill({contentType:'application/javascript',body:sdk});
   if(u.hostname!=='fixture.test')return r.abort();
   return r.fulfill({path:path.join(process.cwd(),u.pathname)});
 });

 for(const role of ['direktur','supervisor']){
   await p.goto('https://fixture.test/admin/status-asesmen.html?'+role);
   await p.waitForSelector('#rows tr');
   assert.equal(await p.locator('#rows tr').count(),role==='direktur'?4:3);
   await p.selectOption('#filter','1');
   assert.deepEqual(await p.locator('#rows td:first-child').allTextContents(),['Budi']);
   await p.selectOption('#filter','0');
   assert.equal(await p.locator('#rows tr').count(),role==='direktur'?2:1);
   await p.selectOption('#filter','2');
   assert.deepEqual(await p.locator('#rows td:first-child').allTextContents(),['Ana']);
 }
 assert.deepEqual(errors,[]);console.log('PASS status asesmen');
 }finally{await b.close()}
})()
