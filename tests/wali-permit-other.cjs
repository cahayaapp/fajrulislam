const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('wali/dashboard/perizinan.html','utf8');
const submit=html.slice(html.indexOf('window.submitPermit='),html.indexOf('window.openDetail='));
async function run(type,other,reason=''){
 const values={type,otherPermitReason:other,reason,startDate:'2026-12-01T08:00',returnDate:'2026-12-01T17:00',pickup:'Wali',relation:'Ayah',phone:'080000',destination:'Rumah',linkedReferral:''},nodes={};
 const alerts=[],writes=[];
 const sandbox={window:{},document:{getElementById:id=>nodes[id]||=( {value:values[id]||'',style:{}} )},name:()=> 'Santri Uji',norm:s=>s.toLowerCase().replace(/ /g,''),accountName:()=> 'Wali Uji',nowLocalDate:()=> '2026-11-30',profile:{},account:{},doctorDoc:null,validateDuration:()=>'',alert:m=>alerts.push(m),toggleMedical(){},loadData:async()=>{},db:{ref:()=>({push:()=>({key:'test-id'}),update:async data=>writes.push(data)})},console,Date};
 vm.runInNewContext(submit,sandbox);await sandbox.window.submitPermit();return{alerts,writes,nodes};
}
(async()=>{
 let r=await run('Izin lainnya','   ');assert.equal(r.writes.length,0);assert.match(r.alerts[0],/keterangan/);
 r=await run('Izin lainnya',' Keperluan administrasi ');assert.equal(r.writes.length,1);
 assert.equal(Object.keys(r.writes[0]).length,3);
 for(const payload of Object.values(r.writes[0])){assert.equal(payload.jenisIzin,'Izin lainnya');assert.equal(payload.keteranganIzinLainnya,'Keperluan administrasi');assert.equal(payload.alasan,'Keperluan administrasi');assert.equal(payload.status,'MENUNGGU_PIMPINAN');}
 assert.equal(r.nodes.otherPermitReason.value,'');
 r=await run('Kontrol / Medical Check Up','draft lama','Kontrol rutin');for(const p of Object.values(r.writes[0]))assert.equal(p.keteranganIzinLainnya,'');
 for(const file of ['wali/dashboard/perizinan.html','pimpinan/perizinan-santri.html','layanan/buku-izin.html']){
  const content=fs.readFileSync(file,'utf8');for(const match of content.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){if(!match[2].trim())continue;new vm.Script(match[2].replace(/^import.*?;\s*$/gm,''));}
 }
 console.log('Izin lainnya: required detail, three saved mirrors, reset, existing category and syntax passed');
})().catch(e=>{console.error(e);process.exitCode=1});
