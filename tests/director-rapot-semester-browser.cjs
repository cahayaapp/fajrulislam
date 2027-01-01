const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const sdk=`
export const initializeApp=()=>({}),getDatabase=()=>({}),ref=(_,p)=>p,query=p=>p,orderByChild=v=>v,equalTo=v=>v,startAt=v=>v,endAt=v=>v,limitToLast=v=>v,push=()=>{},update=()=>{};
const base={nama_santri:'Santri A',kelas:'Kelas 5 Putra',mata_pelajaran:'Balaghah',tahun_akademik:'2026/2027',jenis_ujian:'Semester',semester:'Ganjil',status_nilai:'DRAFT',nilai_syafawi:60,nilai_tahriri:70,nilai_tashnif:65,nilai_total:65,keterangan:'Catatan guru'};
const db={
 master_akademik:{kelas:{'Kelas 5 Putra':['Santri A','Santri B'],'Kelas 4 Putra':['Santri C'],'Kelas 4 Putri':['Santri D']},halqah:{'Halqah Ilmiyah':{'Kelas Lama':['Santri A']}}},
 nilai_ujian:[base,{...base,semester:'Genap',nilai_total:91},{...base,mata_pelajaran:'Parsial',status_input:'parsial',nilai_syafawi:0,nilai_tahriri:null,nilai_tashnif:null,nilai_tathbiqi:90},{...base,mata_pelajaran:'Triwulan',jenis_ujian:'Triwulan'}],
 nilai_ujian_bulanan:[{...base,tanggal_ujian:'2026-06-30',nilai_total:88,kelas_kelompok:'Kelas Lama'}],
 setoran_tahfiz:[
  {tanggal:'2025-08-01',kelas:'Kelas 4 Putra',data:[{nama:'Santri A',setoran:'Al-Mulk (1-4)'}]},
  {tanggal:'2026-12-10',kelas:base.kelas,jenisInput:'setoran_hafalan',data:[{nama:'Santri A',setoran:'Al-Mulk (3-5), Al-Mulk (5-7), Al-Mulk (10-12)'},{nama:'Santri A',rentangSurat:{nomorSuratAwal:114,nomorSuratAkhir:112,ayatTerakhir:2}}]},
  {tanggal:'2026-12-12',kelas:'Kelas 5 Putri',data:[{nama:'Santri A',setoran:'Al-Mulk (1-30)'}]},
  {tanggal:'2026-12-11',kelas:base.kelas,program:'Tahsin',data:[{nama:'Santri A',setoran:'Al-Mulk (1-30)'}]},
  {tanggal:'2027-01-10',kelas:base.kelas,data:[{nama:'Santri A',setoran:'Al-Mulk (14)'}]}
 ],
 asesmen_akhir_semester:['Ganjil','Genap'].map(semester=>({namaSantri:'Santri A',periode:{semester,tahunPelajaran:'2026/2027'},narasi:{spiritual:'Narasi '+semester}}))
};
export const get=async p=>({val:()=>db[p.split('/').pop()]||{}});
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
 await p.goto('https://fixture.test/admin/rapot-uas.html');
 const ready=()=>p.waitForSelector('#btnTampilkan:enabled');
 await ready();
 assert.equal(await p.locator('#kategoriHalqah').count(),0);
 await p.selectOption('#tahunAkademik','2026/2027');await ready();
 await p.selectOption('#kelasKelompok','Kelas 5 Putra');
 assert(!await p.locator('#namaSantri').textContent().then(t=>t.includes('Santri C')));
 for(const [semester,nilai] of [['Ganjil','65.0'],['Genap','91.0']]){
   await p.selectOption('#semester',semester);await ready();
   assert(await p.isDisabled('#btnCetak'));
   await p.selectOption('#namaSantri','__SEMUA_SANTRI__');
   await p.click('#btnTampilkan');await p.waitForSelector('#btnCetak:enabled');
   const reports=p.locator('#reportList .report-paper');
   assert.equal(await reports.count(),2);
   const first=reports.first();
   assert.match(await reports.last().locator('#rJudulAsesmen').textContent(),/^B\./);
   assert.equal(await first.locator('#rSemester').textContent(),semester);
   assert.equal(await first.locator('#rKelas').textContent(),'Kelas 5 Putra');
   assert.equal(await first.locator('#rSpiritual').textContent(),'Narasi '+semester);
   assert.deepEqual(await first.locator('#rDaftarSurat li').allTextContents(),
     ['Al-Mulk ayat 1–7, 10–12, 14','Al-Ikhlas ayat 1–2','Al-Falaq ayat 1–5','An-Nas ayat 1–6']);
   if(semester==='Ganjil'){
     assert.equal(await first.locator('#rKeputusanCard,#rMetaGrid').count(),0);
     assert.equal(await first.locator('.rank-summary strong').textContent(),'1 dari 1 santri');
     assert.equal(await reports.last().locator('.rank-summary strong').textContent(),'–');
     assert(!/naik kelas|kenaikan kelas/i.test(await first.textContent()));
   }else assert.equal(await first.locator('#rKeputusanCard').count(),1);
   assert(await first.locator('.cahaya-grid').evaluate(grid=>[...grid.children].every(c=>c.clientWidth>grid.clientWidth*.95)));
   assert.equal(await first.locator('#rSpiritual').evaluate(n=>getComputedStyle(n).color),'rgb(0, 0, 0)');
   const rows=first.locator('#rNilaiBody tr');
   assert.equal(await rows.count(),semester==='Ganjil'?2:1);
   assert.deepEqual((await rows.first().locator('td').allTextContents()).slice(2,8),['60','70','65','–',nilai,'Catatan guru']);
   if(semester==='Ganjil')assert.deepEqual((await rows.nth(1).locator('td').allTextContents()).slice(2,7),['0','–','–','90','–']);
   assert.equal(await first.locator('#rRataRata').textContent(),nilai);
   assert(!/draf/i.test(await first.locator('#rNilaiBody').textContent()));
   await p.setViewportSize({width:390,height:844});
   assert(await first.locator('.score-wrap').evaluate(w=>w.scrollWidth>w.clientWidth && document.documentElement.scrollWidth<=innerWidth));
   await p.setViewportSize({width:720,height:1024});
   await p.emulateMedia({media:'print'});
   assert(await first.locator('.score-table').evaluate(t=>t.scrollWidth<=t.parentElement.clientWidth+1 && [...t.querySelectorAll('th,td')].every(c=>c.scrollWidth<=c.clientWidth+1)));
   await p.emulateMedia({media:'screen'});
 }
 await p.selectOption('#tahunAkademik','2025/2026');await ready();
 await p.selectOption('#kelasKelompok','Kelas Lama');await p.selectOption('#namaSantri','Santri A');
 await p.click('#btnTampilkan');await p.waitForSelector('#btnCetak:enabled');
 assert((await p.locator('#rNilaiBody').textContent()).includes('88.0'));
 await p.selectOption('#tahunAkademik','2026/2027');await ready();
 await p.selectOption('#semester','Ganjil');await ready();
 await p.selectOption('#kelasKelompok','Kelas 5 Putra');
 await p.selectOption('#namaSantri','Santri A');
 await p.click('#btnTampilkan');await p.waitForSelector('#btnCetak:enabled');
 await p.setViewportSize({width:1280,height:850});
 const logo=p.locator('.report-paper .logo-wrap img');
 await logo.evaluate(img=>img.decode());
 assert(await logo.evaluate(img=>img.currentSrc.endsWith('/assets/logo-pesantren.png') && img.naturalWidth/img.naturalHeight>3 && img.clientWidth>=260));
 await p.locator('.report-paper').screenshot({path:'/private/tmp/cahaya-rapor-screen.png'});
 const download=p.waitForEvent('download',{timeout:15000});
 await p.click('#btnCetak');
 const file=await download;
 assert.equal(file.suggestedFilename(),'Santri A_Raport_Ganjil_2026-2027.pdf');
 await file.saveAs('/private/tmp/cahaya-rapor-uji.pdf');
 await p.emulateMedia({media:'print'});
 assert(await p.locator('.filter-panel').isHidden());
 await p.pdf({path:'/private/tmp/cahaya-rapor-cetak.pdf',preferCSSPageSize:true});
 await p.emulateMedia({media:'screen'});
 await p.selectOption('#namaSantri','__SEMUA_SANTRI__');
 await p.click('#btnTampilkan');await p.waitForSelector('#btnCetak:enabled');
 await p.locator('.report-paper').first().evaluate(paper=>{
   const table=paper.querySelector('tbody');
   for(let i=0;i<10;i++)table.append(table.firstElementChild.cloneNode(true));
   for(const note of paper.querySelectorAll('.cahaya-card p,.followup-text'))note.textContent='Pada awal semester, Ananda belajar mengenali waktu untuk mempersiapkan diri. Saat ini, Ananda menyiapkan perlengkapan belajar secara mandiri. '.repeat(3);
 });
 await p.setViewportSize({width:390,height:850});
 const bulk=p.waitForEvent('download',{timeout:15000});
 await p.click('#btnCetak');
 const combined=await bulk;
 assert.equal(combined.suggestedFilename(),'Kelas 5 Putra_Raport_Ganjil_2026-2027.pdf');
 await combined.saveAs('/private/tmp/cahaya-rapor-long.pdf');
 await p.goto('https://fixture.test/admin/rapot-uas.html?supervisor');await ready();
 await p.selectOption('#tahunAkademik','2026/2027');await ready();
 await p.selectOption('#semester','Ganjil');await ready();
 assert(!(await p.locator('#kelasKelompok').textContent()).includes('Putri'));
 await p.selectOption('#kelasKelompok','Kelas 5 Putra');await p.selectOption('#namaSantri','Santri A');
 await p.click('#btnTampilkan');await p.waitForSelector('#btnCetak:enabled');
 assert.equal(await p.locator('#reportList #rDaftarSurat li').count(),4);
 assert.equal(await p.locator('#reportList #rDaftarSurat li').first().textContent(),'Al-Mulk ayat 1–7, 10–12, 14');
 assert.deepEqual(errors,[]);console.log('PASS semester, class, print selection, assessment and legacy scores');
 }finally{await b.close()}
})()
