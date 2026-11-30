import{initializeApp,getApps,getApp}from'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import{getDatabase,ref,get,query,limitToLast}from'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';
const C=window.CahayaUKS,R=window.CahayaRoleSystemV2,N=window.CahayaRoleNavigationV2,$=id=>document.getElementById(id);
const session=R.resolveSession(JSON.parse(localStorage.getItem('cahayaCurrentUser')||'{}'),localStorage);
if(session.mode!=='canonical'||!N.canAccessRoute(session,'supervisor/uks.html').ok)throw Error('Akses UKS tidak tersedia untuk penugasan ini.');
const unit=session.activeAssignment.unit,db=getDatabase(getApps().length?getApp():initializeApp(window.CAHAYA_CONFIG.firebase));
const sources={exam:['Pemeriksaan','pemeriksaan_kesehatan'],stock:['Stok Obat','stok_obat_uks'],transactions:['Mutasi Obat','transaksi_stok_obat_uks'],journal:['Jurnal UKS','jurnal_kesehatan'],referrals:['Rujukan UKS','perizinan_santri']};
let data={},failures=[],active='exam',loading=false;
$('scope').textContent=unit==='ALL'?'Putra & Putri':unit==='PUTRA'?'Putra':'Putri';
$('tabs').innerHTML=Object.entries(sources).map(([key,[label]])=>`<button data-tab="${key}" aria-selected="${key===active}">${label}</button>`).join('');
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());$('from').value=today.slice(0,7)+'-01';$('to').value=today;
function related(row){return (data.exam||[]).find(exam=>[row.idPemeriksaan,row.linkedPemeriksaanId].includes(exam.id))||(data.stock||[]).find(stock=>stock.id===row.stockId)}
function scoped(kind){return(data[kind]||[]).filter(row=>(kind!=='referrals'||row.sumberPengajuan==='UKS'||row.jenisIzin==='Rujukan Medis')&&C.inScope(row,unit,related(row)))}
const field=(label,value)=>`<dt>${C.esc(label)}</dt><dd>${C.esc(value===0?0:value||'—')}</dd>`;
function record(row){
 const date=C.date(row),i=C.identity(row);let title=C.name(row),body='',details='';
 if(active==='exam'){body=field('Keluhan',row.anamnesis?.keluhanUtama)+field('Asesmen',row.asesmenDanPelayanan?.asesmen)+field('Tindakan',row.asesmenDanPelayanan?.tindakan);details=field('Kelas / Usrah',[i.kelas,i.usrah].filter(Boolean).join(' · '))+field('Petugas',row.petugasPemeriksa)+field('Obat diberikan',(row.asesmenDanPelayanan?.obatDiberikan||[]).map(o=>`${o.namaObat||o.nama||'Obat'} · ${o.jumlah||''} ${o.satuan||''}`).join('\n'))+field('Disposisi',row.disposisi?.keputusan)+field('Tindak lanjut',row.asesmenDanPelayanan?.rencanaTindakLanjut)}
 else if(active==='stock'){title=row.namaObat;body=field('Stok tersedia',`${row.stokSaatIni??0} ${row.satuan||''}`)+field('Stok minimum',row.stokMinimum)+field('Kedaluwarsa',row.tanggalKedaluwarsa);details=field('Nomor batch',row.nomorBatch)+field('Sediaan / kekuatan',[row.bentukSediaan,row.kekuatan].filter(Boolean).join(' · '))+field('Lokasi',row.lokasiPenyimpanan)+field('Pemasok',row.sumberPemasok)}
 else if(active==='transactions'){title=row.namaObat;body=field('Jenis mutasi',row.jenisTransaksi)+field('Jumlah',`${row.jumlah??0} ${row.satuan||''}`);details=field('Batch',row.nomorBatch)+field('Catatan',row.catatan||row.alasan)+field('Petugas',row.petugas||row.penginput)}
 else if(active==='journal'){title=row.namaPersonil;body=field('Kinerja',row.persentaseKinerja!=null?`${row.persentaseKinerja}%`:row.persentase!=null?`${row.persentase}%`:'—')+field('Kejadian',row.catatanKejadian);details=(row.detailPelaksanaan||[]).map(task=>field(task.tugas,`${task.status||''}${task.catatan?' · '+task.catatan:''}`)).join('')}
 else{body=field('Status',row.status)+field('Tujuan rujukan',row.tujuanRujukan||row.tujuan)+field('Alasan',row.alasan);details=field('Asesmen UKS',row.asesmenUKS)+field('Tindakan UKS',row.tindakanUKS)+field('Pendamping',row.pendamping)+field('Tanggal mulai',row.tanggalMulai)+field('Rencana kembali',row.rencanaKembali)}
 return `<article class="record"><h2>${C.esc(title||'—')}</h2><span class="badge">${C.esc(date||'Persediaan terkini')} · ${C.esc(C.unit(row)||C.unit(related(row)||{})||'Unit belum dicatat')}</span><dl>${body}</dl><details><summary>Lihat rincian</summary><dl>${details}</dl></details></article>`;
}
function render(){
 $('tabs').querySelectorAll('button').forEach(button=>button.setAttribute('aria-selected',button.dataset.tab===active));
 $('from').disabled=$('to').disabled=active==='stock';
 const all=scoped(active),search=$('search').value.trim().toLowerCase(),from=$('from').value,to=$('to').value;
 const rows=all.filter(row=>(active==='stock'||(!from||C.date(row)>=from)&&(!to||C.date(row)<=to))&&(!search||JSON.stringify(row).toLowerCase().includes(search))).sort((a,b)=>active==='stock'?String(a.namaObat||'').localeCompare(b.namaObat||''):C.date(b).localeCompare(C.date(a)));
 $('summary').innerHTML=Object.entries(sources).map(([key,[label]])=>`<div><b>${failures.includes(key)?'—':scoped(key).length}</b><span>${label}</span></div>`).join('');
 $('status').classList.toggle('error',failures.includes(active));
 $('status').textContent=failures.includes(active)?'Data belum dapat dimuat. Tekan Muat ulang untuk mencoba lagi.':from&&to&&from>to?'Tanggal mulai harus sebelum atau sama dengan tanggal akhir.':`${rows.length} data ditampilkan. ${active==='stock'?'Persediaan saat ini (maksimal 1.000 batch), tidak mengikuti filter tanggal.':'Dari maksimal 500 catatan terbaru; gunakan pencarian dan filter tanggal.'}${unit!=='ALL'?' Hanya data dengan unit yang sesuai penugasan ditampilkan.':''}`;
 $('records').innerHTML=failures.includes(active)?'':rows.length?rows.map(record).join(''):'<p class="muted">Belum ada data yang sesuai filter.</p>';
}
async function load(){if(loading)return;loading=true;$('refresh').disabled=true;$('status').textContent='Memuat data UKS…';failures=[];
 const results=await Promise.allSettled(Object.entries(sources).map(async([key,[,path]])=>[key,C.rows((await get(query(ref(db,'cahaya_app/'+path),limitToLast(key==='stock'?1000:500)))).val())]));
 results.forEach((result,index)=>{const key=Object.keys(sources)[index];if(result.status==='fulfilled')data[key]=result.value[1];else{data[key]=[];failures.push(key)}});loading=false;$('refresh').disabled=false;render();}
$('tabs').onclick=event=>{const key=event.target.dataset.tab;if(key){active=key;render()}};for(const id of ['search','from','to'])$(id).addEventListener('input',render);$('refresh').onclick=load;$('back').onclick=()=>parent!==window?parent.openAuthorizedMenu('menu-home'):location.assign('../main-dashboard.html');
load();
