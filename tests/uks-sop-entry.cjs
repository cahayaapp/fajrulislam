'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {profile}=require('./role-menu-v2-fixtures.cjs');
function open(role,pathPrefix=''){
 const writes=[],events={},storage=new Map([['cahayaCurrentUser',JSON.stringify(profile(role))]]);
 const base='https://example.test/'+pathPrefix;
 const c={URL,URLSearchParams,console,location:new URL(base+'kesehatan/sop.html'),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},document:{currentScript:null,head:{appendChild(){}},createElement:()=>({}),addEventListener:(k,f)=>events[k]=f,write:s=>writes.push(s)},addEventListener(){},removeEventListener(){}};
 c.window=c;vm.createContext(c);
 const html=fs.readFileSync(pathPrefix+'kesehatan/sop.html','utf8');
 for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
  if(!src.includes('/role-'))continue;
  const url=new URL(src,c.location);c.document.currentScript={src:url.href};
  vm.runInContext(fs.readFileSync(url.pathname.slice(1),'utf8'),c,{filename:src});
 }
 return {writes,c};
}
for(const prefix of ['', 'docs/']){
 const allowed=open('KESEHATAN',prefix);assert.equal(allowed.writes.length,0,'UKS entry guard must not deny SOP');assert(allowed.c.cahayaRoleContext);
 assert.equal(open('GURU_PKBM',prefix).writes.length,1,'unrelated roles remain denied');
 const html=fs.readFileSync(prefix+'kesehatan/sop.html','utf8');
 assert(html.includes('maksimal 3 hari jika kondisi memungkinkan'));assert(!html.includes('mininal 3 hari'));
 assert(html.includes('sesuai waktu yang telah ditentukan'));assert(html.includes('sop-poskestren.docx?v=313'));
}
for(const file of ['home.html','js/role-entry-v2.js','js/cahaya-ui-v2.js','js/mobile-home-v2.js','downloads/sop-poskestren.docx'])assert(fs.readFileSync(file).equals(fs.readFileSync('docs/'+file)));
const mobile=fs.readFileSync('js/mobile-home-v2.js','utf8');
assert(mobile.includes("role==='KESEHATAN'&&items.some(x=>x.id==='menu-sop-uks')"));
assert(mobile.includes('class="mh-uks-sop"'));
console.log('PASS real SOP entry scripts in both deployment roots, denied unrelated role, revised content, home shortcut and download mirrors');
