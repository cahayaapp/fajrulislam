import {interviewForm,interviewReport} from './interview-ui.js';
import {filterInterviews} from './interview-model.js';
import {studentName,completeness,displayAnswer} from './staff-model.js';
import {schemas} from './form-schema.js';
import {downloadReceipt} from './portal-forms.js';
import {accountIdentity, phoneFromAuthEmail} from './identity.js?v=1';
import{onAuthStateChanged}from'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import{auth,call,$,esc,message,busy,errorMessage}from'./api.js?v=7';
let rows=[],interviewRows=[],selected='',token=0,detailTab='registration',activeView='applicantsView',reportUid='',restoringNavigation=false;
const field=(label,value)=>`<div class="row"><b>${esc(label)}</b><div class="detail">${esc(value||'Belum diisi')}</div></div>`;
function list(){const q=$('search').value.trim().toLowerCase(),filter=$('statusFilter').value;const shown=rows.filter(x=>`${studentName(x)} ${x.registration?.fatherName||''} ${x.registration?.motherName||''} ${accountIdentity(x)} ${x.phone||''}`.toLowerCase().includes(q)).filter(x=>filter==='all'||(filter==='receipt'?!!x.receiptName:filter==='SUBMITTED'?x.status==='SUBMITTED':x.status!=='SUBMITTED'));
$('metrics').innerHTML=[['Pendaftar',rows.length],['Terkirim',rows.filter(x=>x.status==='SUBMITTED').length],['Masih draft',rows.filter(x=>x.status!=='SUBMITTED').length],['Bukti pembayaran',rows.filter(x=>x.receiptName).length]].map(([label,n])=>`<article><span>${label}</span><strong>${n}</strong></article>`).join('');
$('count').textContent=`${shown.length} dari ${rows.length} pendaftar · maksimal 300 terbaru`;
$('applicants').innerHTML=shown.length?shown.map(x=>`<button type="button" class="applicant ${selected===x.uid?'selected':''}" data-open="${esc(x.uid)}" aria-pressed="${selected===x.uid}"><span class="avatar">${esc(studentName(x).slice(0,1).toUpperCase())}</span><span><strong>${esc(studentName(x))}</strong><small>${esc(accountIdentity(x))}</small><span class="pill ${x.status==='SUBMITTED'?'submitted':''}">${x.status==='SUBMITTED'?'Terkirim':'Draft'}</span></span><span aria-hidden="true">›</span></button>`).join(''):'<div class="empty-state">Tidak ada pendaftar yang sesuai dengan pencarian atau filter.</div>';}
async function load(){rows=(await call('list')).applications;list();$('staffView').hidden=false;message('Data PSB siap.');}
const schemaFields=(key,data)=>{let group='';return schemas[key].map(f=>{let heading='';if(f.group&&f.group!==group){group=f.group;heading=`<h3 class="field-group">${esc(group)}</h3>`}return heading+field(f.label||f.name,displayAnswer(f,data[f.name]))}).join('');};
function setDetailTab(key){detailTab=key;document.querySelectorAll('[data-detail-panel]').forEach(el=>el.hidden=el.dataset.detailPanel!==key);document.querySelectorAll('[data-detail-tab]').forEach(el=>{el.classList.toggle('active',el.dataset.detailTab===key);el.setAttribute('aria-pressed',String(el.dataset.detailTab===key))});}
function render(d){const r=d.registration||{},w=d.waliAssessment||{},s=d.santriAssessment||{},i=d.interview||{},schedule=d.schedule||{},result=d.result||{};
 $('detail').innerHTML=`<article class="card"><span class="pill">${d.status==='SUBMITTED'?'Pendaftaran terkirim':'Draft pendaftaran'}</span><h2>${esc(studentName(d))}</h2>${schemaFields('registration',r)}${d.receiptName?'<button type="button" id="staffReceipt">Unduh bukti pembayaran</button>':''}${field('Email',phoneFromAuthEmail(d.email)?'Tidak menggunakan email':d.email)}${field('Nomor HP',d.phone)}</article><div class="two"><article class="card"><h3>Asesmen calon wali</h3>${w.motivation?Object.entries(w).map(([k,v])=>field(k,Array.isArray(v)?v.join(', '):v)).join(''):schemaFields('waliAssessment',w)}</article><article class="card"><h3>Asesmen calon santri</h3>${s.motivation?Object.entries(s).map(([k,v])=>field(k,Array.isArray(v)?v.join(', '):v)).join(''):schemaFields('santriAssessment',s)}</article></div>${interviewForm(d)}<form data-action="schedule" class="card"><h2>Jadwal tes</h2><label>Waktu tes (WIB)<input name="date" type="datetime-local" required value="${esc(schedule.date||'')}"></label><label>Lokasi / tautan pertemuan<input name="location" required value="${esc(schedule.location||'')}" maxlength="300"></label><label>Informasi tambahan<textarea name="note" maxlength="2000">${esc(schedule.note||'')}</textarea></label><button>Umumkan jadwal ke calon wali</button></form><form data-action="result" class="card"><h2>Hasil tes</h2><label>Keputusan<select name="status" required><option value="">Pilih hasil</option>${['DITERIMA','CADANGAN','BELUM_DITERIMA'].map(x=>`<option value="${x}" ${x===result.status?'selected':''}>${x.replaceAll('_',' ')}</option>`).join('')}</select></label><label>Pesan untuk calon wali<textarea name="message" maxlength="2000">${esc(result.message||'')}</textarea></label><label class="check"><input name="published" type="checkbox" ${result.published?'checked':''}>Terbitkan hasil ke akun calon wali</label><button>Simpan hasil tes</button><p class="muted">Tanpa centang, hasil disimpan sebagai draft internal.</p></form>`;
 const detail=$('detail');
 const registration=detail.children[0],assessments=detail.querySelector('.two');
 registration.dataset.detailPanel='registration';
 const wali=assessments.children[0],santri=assessments.children[1];wali.dataset.detailPanel='wali';santri.dataset.detailPanel='santri';assessments.replaceWith(wali,santri);
 detail.querySelector('[data-action="interview"]').dataset.detailPanel='interview';
 for(const action of ['schedule','result'])detail.querySelector(`[data-action="${action}"]`).dataset.detailPanel='selection';
 const tabs=[['registration','Pendaftaran'],['wali','Asesmen Wali'],['santri','Asesmen Santri'],['interview','Wawancara'],['selection','Jadwal & Hasil']];
 const progress=[['registration','Formulir'],['waliAssessment','Asesmen wali'],['santriAssessment','Asesmen santri']].map(([key,label])=>{const c=completeness(d,key);return `<span>${label} <b>${c.filled}/${c.total}</b></span>`}).join('');
 detail.insertAdjacentHTML('afterbegin',`<div class="detail-heading"><span class="eyebrow">PROFIL CALON SANTRI</span><h2>${esc(studentName(d))}</h2><p>${esc([...new Set([accountIdentity(d),d.phone].filter(Boolean))].join(' · '))}</p><div class="completion">${progress}<span>Bukti pembayaran <b>${d.receiptName?'Tersedia':'Belum diunggah'}</b></span></div><p class="privacy-note">Data pribadi dan catatan internal hanya untuk pengurus PSB yang berwenang.</p></div><nav class="detail-tabs" aria-label="Detail pendaftar">${tabs.map(([id,label])=>`<button type="button" data-detail-tab="${id}">${label}</button>`).join('')}</nav>`);
 setDetailTab(detailTab);
}
function navigationState(){return{view:activeView,uid:document.body.classList.contains('applicant-detail-open')?selected:'',detailTab,report:reportUid}}
function pushNavigation(){if(restoringNavigation)return;const state=navigationState();if(parent!==window&&parent.cahayaPushLayer)parent.cahayaPushLayer(state);else history.pushState({psbNavigation:state,psbDepth:(history.state?.psbDepth||0)+1},'')}
function backNavigation(){if(parent!==window&&parent.cahayaGoBack)return parent.cahayaGoBack();if(history.state?.psbDepth>0)history.back();else location.assign('../main-dashboard.html')}
$('backPsb').onclick=backNavigation;
if(parent===window&&!history.state?.psbNavigation)history.replaceState({psbNavigation:navigationState(),psbDepth:0},'');
window.restorePsbNavigation=async state=>{
  const target=state||{view:'applicantsView',uid:'',detailTab:'registration',report:''};restoringNavigation=true;
  try{
    activeView=['applicantsView','interviewsView','announcementView'].includes(target.view)?target.view:'applicantsView';
    $('metrics').hidden=activeView!=='applicantsView';for(const id of ['applicantsView','interviewsView','announcementView'])$(id).hidden=id!==activeView;
    document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view===activeView));
    if(activeView==='interviewsView'&&!interviewRows.length)await loadInterviews();
    detailTab=target.detailTab||'registration';
    if(target.uid){if(selected!==target.uid||!$('detail').children.length)await open(target.uid);else{showApplicantDetail(true);setDetailTab(detailTab)}}else{token++;showApplicantDetail(false)}
    reportUid=target.report||'';
    if(reportUid){const row=interviewRows.find(row=>row.uid===reportUid);if(row){$('interviewReportBody').innerHTML=interviewReport(row);if(!$('interviewDialog').open)$('interviewDialog').showModal()}}
    else if($('interviewDialog').open)$('interviewDialog').close();
    message('');
  }catch(error){message(errorMessage(error),true)}finally{restoringNavigation=false}
};
if(parent===window)addEventListener('popstate',event=>window.restorePsbNavigation(event.state?.psbNavigation));
function showApplicantDetail(show){document.body.classList.toggle('applicant-detail-open',show);$('backToApplicants').hidden=!show;$('detail').hidden=!show;document.querySelector('.applicant-directory').hidden=show;}
$('backToApplicants').onclick=()=>{token++;showApplicantDetail(false);message('');pushNavigation();window.scrollTo({top:0,behavior:'instant'})};
async function open(uid){showApplicantDetail(true);window.scrollTo({top:0,behavior:'instant'});const current=++token;selected=uid;list();message('Memuat pendaftar…');$('detail').innerHTML='';try{const data=await call('detail',{uid});if(current!==token)return;render(data.application);message('')}catch(e){if(current===token)message(errorMessage(e),true)}}
$('applicants').onclick=e=>{const b=e.target.closest('[data-open]');if(b){detailTab='registration';open(b.dataset.open);pushNavigation()}};$('search').oninput=list;$('statusFilter').onchange=list;$('reload').onclick=()=>busy($('applicantsView'),load);
$('detail').onsubmit=e=>{const form=e.target.closest('form[data-action]');if(!form)return;e.preventDefault();const uid=selected;busy(form,async()=>{const data=Object.fromEntries(new FormData(form));if(form.dataset.action==='result')data.published=form.elements.published.checked;await call(form.dataset.action,{uid,...data});if(form.dataset.action==='interview'){await loadInterviews();if(selected===uid)await open(uid);}message(form.dataset.action==='schedule'?'Jadwal diterbitkan ke portal calon wali.':form.dataset.action==='result'?(data.published?'Hasil seleksi diterbitkan ke portal calon wali.':'Hasil seleksi disimpan sebagai draft internal.'):'Catatan wawancara tersimpan.');})};
$('announcementForm').onsubmit=e=>{e.preventDefault();busy(e.target,async()=>{await call('announce',Object.fromEntries(new FormData(e.target)));e.target.reset();message('Pengumuman diterbitkan ke akun calon wali.')})};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{activeView=b.dataset.view;$('metrics').hidden=b.dataset.view!=='applicantsView';if(b.dataset.view==='interviewsView')busy($('interviewsView'),loadInterviews);for(const id of ['applicantsView','interviewsView','announcementView'])$(id).hidden=id!==b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===b));pushNavigation()});
onAuthStateChanged(auth,async user=>{if(!user){showApplicantDetail(false);interviewRows=[];$('interviewResults').innerHTML='';$('interviewReportBody').innerHTML='';$('interviewDialog').close();rows=[];selected='';token++;$('staffView').hidden=true;$('detail').innerHTML='';message('Masuk dengan akun pengurus CAHAYA APP terlebih dahulu.',true);return}try{await load();const saved=parent!==window?parent.history.state?.cahayaLayer:history.state?.psbNavigation;if(saved)await window.restorePsbNavigation(saved)}catch(e){$('staffView').hidden=true;message(errorMessage(e),true)}});

$('detail').addEventListener('click',e=>{if(e.target.id==='staffReceipt'){const uid=selected;busy($('detail'),async()=>downloadReceipt((await call('getReceipt',{uid})).receipt))}});

$('detail').addEventListener('click',e=>{const b=e.target.closest('[data-detail-tab]');if(b){setDetailTab(b.dataset.detailTab);pushNavigation()}});

async function loadInterviews(){interviewRows=(await call('interviews')).applications;renderInterviews()}
function renderInterviews(){
 const filtered=filterInterviews(interviewRows,$('interviewSearch').value,$('interviewStatus').value,$('interviewSort').value);
 $('interviewMetrics').innerHTML=[['Total wawancara',interviewRows.length],...['DITERIMA','CADANGAN','DITOLAK'].map(status=>[status,interviewRows.filter(d=>d.interview.status_kelulusan===status).length])].map(([label,n])=>`<article><span>${label}</span><strong>${n}</strong></article>`).join('');
 $('interviewResults').innerHTML=filtered.length?filtered.map(d=>{const i=d.interview;return `<article class="card interview-result"><div class="result-heading"><div><h2>${esc(studentName(d))}</h2><p>${esc(i.date||'Tanggal belum diisi')} · ${esc(i.interviewer||'Pewawancara belum diisi')}</p><p>${esc(d.registration?.school||'')} · ${esc(d.waliAssessment?.namaWali||'')}</p></div><span class="pill result-${esc(i.status_kelulusan||'legacy')}">${esc(i.status_kelulusan||'Catatan terdahulu')}</span></div><div class="result-preview">${[['Niat & Pendorong',i.catatan_niat],['Ibadah & Qur’an',i.catatan_ibadah],['Catatan Kesimpulan',i.catatan_global||i.notes]].map(([label,v])=>`<div><b>${label}</b><p>${esc((v||'Belum diisi').slice(0,180))}${v?.length>180?'…':''}</p></div>`).join('')}</div><button type="button" data-report="${esc(d.uid)}">Lihat semua form</button></article>`}).join(''):'<div class="card empty-state">Belum ada hasil wawancara yang sesuai.</div>';
}
$('interviewSearch').oninput=renderInterviews;$('interviewStatus').onchange=renderInterviews;$('interviewSort').onchange=renderInterviews;
$('refreshInterviews').onclick=()=>busy($('interviewsView'),loadInterviews);
$('interviewResults').onclick=e=>{const b=e.target.closest('[data-report]');if(!b)return;const d=interviewRows.find(x=>x.uid===b.dataset.report);if(!d)return;$('interviewReportBody').innerHTML=interviewReport(d);$('interviewDialog').showModal();reportUid=d.uid;pushNavigation()};
$('closeInterviewReport').onclick=backNavigation;
$('interviewDialog').addEventListener('cancel',event=>{event.preventDefault();backNavigation()});
$('printInterviewReport').onclick=()=>window.print();
