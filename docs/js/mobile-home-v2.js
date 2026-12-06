/* Shared responsive Home presentation only. No operational data or write calls. */
(() => {
  'use strict';
  const root=new URL('../',document.currentScript.src),R=window.CahayaRoleSystemV2;
  const embedded=parent!==window, P=embedded?parent:window;
  const wali=location.pathname.endsWith('/wali/dashboard/beranda.html');
  const media=matchMedia('(max-width: 768px)');
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths={
    screen:'M3 4h18v13H3zM12 17v3m-4 0h8',
    calendar:'M5 4h14v17H5zM8 2v5m8-5v5M5 10h14M8 13h2m4 0h2m-8 4h2m4 0h2',
    book:'M12 5v16M3 4h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z',
    check:'M7 3h10v3H7zM6 5H4v16h16V5h-2M7 11l2 2 3-3m2 2h3m-10 5 2 2 3-3m2 2h3',
    people:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6m1 4a5 5 0 0 1 4 5v2',
    chart:'M4 13h3v8H4zm7-6h3v14h-3zm7-5h3v19h-3z',
    star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    warning:'m12 3 10 17H2zM12 9v5m0 3v.1',
    history:'M3 4v6h6M3 10a9 9 0 1 1 1 9M12 7v6l4 2',
    search:'M21 21l-6-6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12m13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    report:'M5 2h10l5 5v15H5zM15 2v5h5M9 11h7m-7 4h7m-7 4h5',
    pen:'m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4M4 16l4 4',
    bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 21h4M12 2v2',
    arrow:'M4 12h16m-6-6 6 6-6 6',
    home:'m2 11 10-9 10 9M5 9v13h5v-7h4v7h5V9',
    grid:'M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0h6v6h-6z',
    chat:'M3 3h18v14H9l-6 4zM7 8h10m-10 4h7',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    moon:'M19 15A9 9 0 0 1 9 3a9 9 0 1 0 10 12Z',
    leave:'M5 2h10l5 5v6M15 2v5h5M5 2v20h7M8 10h4m-4 4h3m6 2v6m-3-3h6',
  };
  const mentorContacts=[
    {id:'BENNY',name:'Abi Benny Arizona',phone:'+62 852-6988-8294',wa:'6285269888294',aliases:['benny arizona','abi benny arizona','wadir benny arizona']},
    {id:'DONY',name:'Abi Dony Setiawan',phone:'+62 877-9734-0185',wa:'6287797340185',aliases:['dony setiawan','doni setiawan','abi dony setiawan','abi doni setiawan']},
    {id:'DANDI',name:'Abi Dandi',phone:'+62 838-5053-4127',wa:'6283850534127',aliases:['dandi','dandy','abi dandi','abi dandy']},
    {id:'ALAMANDA',name:'Kak Alamanda',phone:'+62 896-9998-4195',wa:'6289699984195',aliases:['alamanda','kak alamanda','muallimah alamanda']},
    {id:'FATIMAH',name:'Kak Fatimah',phone:'+62 878-3872-3032',wa:'6287838723032',aliases:['fatimah','kak fatimah','muallimah fatimah']},
    {id:'DINI',name:'Ummi Dini Indriani',phone:'+62 819-2962-3700',wa:'6281929623700',aliases:['dini indriani','ummi dini indriani']}
  ];
  const mentorUsrahAssignments={
    'Usrah 1':[{id:'DANDI',role:'Mentor Usrah'}],'Usrah 2':[{id:'DANDI',role:'Mentor Usrah'}],
    'Usrah 3':[{id:'BENNY',role:'Mentor Usrah'}],'Usrah 4':[{id:'BENNY',role:'Mentor Usrah'}],
    'Usrah 5':[{id:'DONY',role:'Mentor Usrah'}],'Usrah 6':[{id:'DONY',role:'Mentor Usrah'}],
    'Usrah 7':[{id:'ALAMANDA',role:'Mentor Kelompok'},{id:'DINI',role:'Mentor Individu'}],
    'Usrah 8':[{id:'FATIMAH',role:'Mentor Kelompok'},{id:'DINI',role:'Mentor Individu'}]
  };
  const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.grid}"/></svg>`;
  function iconFor(text){return /riwayat/i.test(text)?'history':/materi|tahsin|tahfiz|panduan|sop/i.test(text)?'book':/nilai|kpi|capaian|skor/i.test(text)?'chart':/pelanggaran|kasus|eskalasi/i.test(text)?'warning':/observasi|kontrol|kondisi/i.test(text)?'eye':/jadwal/i.test(text)?'calendar':/teladan|inisiatif/i.test(text)?'star':/guru|mentor|personil|supervisor|presensi/i.test(text)?'people':/lapor|logbook|url/i.test(text)?'report':'check'}
  const descriptions={
    'menu-sop-uks':'Baca, unduh, dan cetak pedoman UKS','menu-pemeriksaan-kesehatan':'Catat keluhan dan pemeriksaan santri','menu-perizinan-uks':'Kelola rujukan dan izin medis','menu-jurnal-kesehatan':'Catat kegiatan pelayanan harian','menu-stok-obat':'Pantau persediaan obat UKS',
    'menu-absen-kbm':'Catat kehadiran kelas','menu-kalender-materi':'Target dan capaian materi','menu-nilai':'Kelola hasil belajar','menu-tindak-lanjut-guru':'Dampingi perkembangan santri','menu-tahfiz':'Bacaan dan setoran hafalan','menu-laporan-murojaah':'Catat kejadian santri','menu-asesmen-guru':'Refleksi dan pengembangan diri','menu-guru-menulis':'Siapkan ilmu sebelum kelas',
    'menu-absen-asrama':'Catat kehadiran santri','menu-jurnal-piket':'Catat jalannya program','menu-gamifikasi':'Apresiasi tindakan positif','menu-naqib-teladan':'Keteladanan diri hari ini','menu-mentoring-individu':'Isi self asesmen & simpan draft','menu-mentoring-tindak-lanjut':'Klarifikasi, apresiasi & target pekanan','menu-mentoring-usrah':'Perkembangan target santri','menu-media':'Tautan untuk wali santri','menu-gallery-dokumentasi':'Arsip folder dokumentasi di Drive','menu-manajemen-konten':'Rencana, produksi, dan evaluasi konten',
    'menu-kontrol-pendidikan':'Pantau pendidikan hari ini','menu-materi-pembelajaran':'Target dan realisasi materi','menu-tindak-akademik':'Tuntaskan temuan pendidikan','menu-absensi-ibadah-guru':'Absensi ibadah Guru Mukim','menu-pengaturan-guru-mukim':'Atur Guru Mukim','menu-absensi-ibadah-naqib':'Absensi teladan ibadah Naqib',
    'menu-dashboard-operasional':'Catat satu sesi layanan makan dan kendalanya','menu-dashboard-operasional--checklist':'Pastikan area dapur bersih dan siap','menu-dapur-stock':'Pantau bahan dan ketersediaan stok','menu-dapur-menu':'Lihat jadwal menu dari Supervisor Dapur','menu-dapur-shopping':'Susun kebutuhan belanja untuk besok','menu-dapur-received':'Cocokkan bahan datang dengan daftar belanja','menu-jurnal-liburan-wali':'Checklist kebiasaan baik dan Bedah Rapor ananda','menu-jurnal-liburan-monitor':'Baca jurnal liburan santri dalam pendampingan',
  };
  const supporting={GURU_PONDOK:'Siap mengajar, mendampingi, dan menebar cahaya hari ini.',GURU_PKBM:'Dampingi pembelajaran dan tumbuhkan potensi santri.',NAQIB:'Dampingi santri dan hadirkan keteladanan setiap hari.',NAQIBAH:'Dampingi santri dan hadirkan keteladanan setiap hari.',MENTOR_USRAH:'Dampingi langkah kecil pertumbuhan santri setiap pekan.',KONSELOR:'Dengarkan, dampingi, dan bantu santri bertumbuh.',MANAJER:'Jaga keteraturan, dampingi personil, tuntaskan tindak lanjut.',SUPERVISOR:'Jaga standar, dampingi tim, dan arahkan perbaikan.',DIREKTUR:'Hadirkan arah, keputusan, dan teladan untuk pesantren.',DAPUR:'Hidangkan kebaikan, jaga kebersihan dapur setiap hari.',MEDIA:'Abadikan kegiatan dan sebarkan cerita kebaikan.',KESEHATAN:'Rawat kesehatan dan dampingi pemulihan santri.',SARPRAS:'Jaga fasilitas agar nyaman dan siap digunakan.',LAYANAN_KEBERSIHAN:'Layani dengan ramah, jaga kenyamanan lingkungan.',WALI_SANTRI:'Bersama mendampingi langkah tumbuh ananda.'};
  const priority={KESEHATAN:['menu-pemeriksaan-kesehatan','menu-sop-uks','menu-perizinan-uks','menu-jurnal-kesehatan'],GURU_PONDOK:['menu-absen-guru','menu-absen-kbm','menu-tahfiz','leave'],NAQIB:['menu-absen-asrama','menu-jurnal-piket','menu-gamifikasi','menu-naqib-teladan'],NAQIBAH:['menu-absen-asrama','menu-jurnal-piket','menu-gamifikasi','menu-naqib-teladan'],KONSELOR:['menu-kasus-masuk','menu-buku-konseling','menu-evaluasi-pelanggaran','menu-surat-peringatan'],MANAJER:['menu-kontrol-pendidikan','menu-materi-pembelajaran','menu-tindak-akademik','menu-absensi-ibadah-guru','menu-absensi-ibadah-naqib','menu-kontrol-pembinaan','menu-kontrol-pembinaan--mentoring','menu-kontrol-pembinaan--counselor','menu-kontrol-pembinaan--followup'],SUPERVISOR:['menu-supervisor-v2','menu-supervisor-v2--escalations','menu-supervisor-v2--observation','menu-supervisor-v2--followup'],DIREKTUR:['menu-direktur-v2','menu-direktur-v2--inbox','menu-direktur-v2--targets','menu-direktur-v2--supervisors'],DAPUR:['menu-dashboard-operasional','menu-dapur-shopping','menu-dapur-received','menu-dapur-menu'],LAYANAN_KEBERSIHAN:['menu-jurnal-pkl','menu-buku-tamu','menu-laporan-murojaah','menu-penitipan-barang']};
  let session,user,items=[],quick=[],secondary=[],host,mentorState=null;
  const F=P.CahayaFeatures||window.CahayaFeatures;
  const featureConfig=()=>P.getCahayaFeatureConfig?.()||F?.cached()||{};
  const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  function mentorContact(name=''){
    const key=norm(name);if(!key)return null;
    return mentorContacts.find(contact=>contact.aliases.some(alias=>key===norm(alias)||key.includes(norm(alias))||norm(alias).includes(key)))||null;
  }
  function contactById(id){return mentorContacts.find(contact=>contact.id===id)||null}
  function assignedMentors(usrah=''){return(mentorUsrahAssignments[usrah]||[]).map(item=>({...item,contact:contactById(item.id)})).filter(item=>item.contact)}
  function mentoringRows(value,depth=0){
    if(!value||depth>5)return[];
    if(Array.isArray(value))return value.flatMap(item=>mentoringRows(item,depth+1));
    if(typeof value!=='object')return[];
    if(value.mentor||value.namaMentor||value.pelaksana)return[value];
    return Object.values(value).flatMap(item=>mentoringRows(item,depth+1));
  }
  function mentoringTime(record={}){return Date.parse(record.updatedAt||record.tanggal||record.createdAt||record.timestamp||0)||0}
  async function resolveWaliMentor(){
    if(mentorState)return mentorState;
    const student=window.CahayaWaliSession?.getStudent?.()||user||{};
    const childName=window.CahayaWaliSession?.studentName?.(student)||student.namaAnak||student.namaSantri||'';
    let usrah=window.CahayaWaliSession?.normalizeUsrahLabel?.(student.usrah||student.namaUsrah)||'';
    if(!usrah&&childName&&window.CAHAYA_MASTER_DATA?.usrah&&window.CahayaWaliSession?.findStudentUsrah){
      const localMatch=window.CahayaWaliSession.findStudentUsrah(window.CAHAYA_MASTER_DATA.usrah,childName);
      usrah=window.CahayaWaliSession.normalizeUsrahLabel(localMatch?.groupName)||'';
    }
    if(!usrah&&childName&&window.CahayaWaliSession?.resolveStudentIdentity&&typeof dbRT!=='undefined'){
      try{
        const identity=await window.CahayaWaliSession.resolveStudentIdentity(dbRT,childName,student);
        usrah=window.CahayaWaliSession.normalizeUsrahLabel(identity?.usrah)||'';
      }catch(error){console.warn('Usrah ananda belum dapat diselaraskan dari master santri.',error)}
    }
    const assigned=assignedMentors(usrah);
    if(assigned.length){mentorState={childName,usrah,mentors:assigned};return mentorState}
    let mentorName=student.namaMentor||student.mentor||'';
    try{
      if(!mentorName&&window.CahayaWaliSession&&typeof dbRT!=='undefined'){
        const result=await window.CahayaWaliSession.readRTDB(dbRT,'cahaya_app/log_mentoring_naqib',{limit:160,noCache:true});
        const rows=mentoringRows(result?.value).filter(record=>{
          const recordChild=record.namaSantri||record.santri||record.studentName||'';
          return !childName||!recordChild||window.CahayaWaliSession.namesMatch(recordChild,childName);
        }).sort((a,b)=>mentoringTime(b)-mentoringTime(a));
        mentorName=rows[0]?.mentor||rows[0]?.namaMentor||rows[0]?.pelaksana||mentorName;
      }
    }catch(error){console.warn('Informasi mentor belum dapat diselaraskan.',error)}
    const contact=mentorContact(mentorName);
    mentorState={childName,usrah,mentors:mentorName?[{id:contact?.id||'',role:'Mentor Ananda',name:contact?.name||String(mentorName).trim(),contact}]:[]};
    return mentorState;
  }
  function mentorDialogBody(state){
    if(!state?.mentors?.length)return`<div class="mh-mentor-empty"><span>${icon('people')}</span><b>Informasi mentor belum tersedia</b><p>Penugasan mentor untuk ananda belum tercatat pada profil atau riwayat mentoring.</p></div>`;
    return`<div class="mh-mentor-list">${state.mentors.map(item=>{const contact=item.contact,name=contact?.name||item.name;return`<section class="mh-mentor-entry"><div class="mh-mentor-profile"><span class="mh-mentor-avatar">${esc(name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase())}</span><div><small>${esc(item.role||'Mentor Ananda')}</small><h3>${esc(name)}</h3>${contact?`<a href="https://wa.me/${contact.wa}" target="_blank" rel="noopener noreferrer">${esc(contact.phone)}</a>`:'<p>Nomor WhatsApp belum tersedia.</p>'}</div></div>${contact?`<a class="mh-whatsapp" href="https://wa.me/${contact.wa}" target="_blank" rel="noopener noreferrer">${icon('chat')}<span>Kirim Pesan WhatsApp</span></a>`:''}</section>`}).join('')}</div>`;
  }
  async function showMentorDialog(){
    const dialog=host?.querySelector('.mh-mentor-dialog'),body=dialog?.querySelector('.mh-mentor-body');if(!dialog||!body)return;
    body.innerHTML='<div class="mh-mentor-loading">Menyiapkan informasi mentor ananda…</div>';
    if(!dialog.open)dialog.showModal();
    body.innerHTML=mentorDialogBody(await resolveWaliMentor());
  }
  function summary(item){return descriptions[item.id]||(wali?(/mentoring/i.test(item.label)?'Refleksi, target & perkembangan ananda':/laporan/i.test(item.label)?'Ikuti perkembangan ananda':/kabar/i.test(item.label)?'Cerita dan kabar terbaru ananda':'Informasi untuk keluarga'):(/kpi/i.test(item.label)?'Tinjau capaian dan bukti kerja':/riwayat/i.test(item.label)?'Lihat catatan sebelumnya':/panduan/i.test(item.label)?'Tugas dan standar kerja':/pembinaan/i.test(item.label)?'Dampingi dan arahkan perbaikan':/izin/i.test(item.label)?'Informasi izin santri':'Buka ruang kerja Anda'))}
  function card(item,index,large=false){return `<button type="button" class="mh-card ${large?'mh-quick-card':'mh-menu-card'} mh-tone-${index%6}" data-mh-id="${esc(item.id)}" title="${esc(item.label)}"><span class="mh-icon">${icon(item.icon||iconFor(item.label))}</span><span class="mh-card-copy"><b>${esc(item.label)}</b><small>${esc(item.description||summary(item))}</small></span><span class="mh-card-arrow">${large?icon('arrow'):'›'}</span></button>`}
  function all(){if(!F?.placement(featureConfig(),session?.activeRole,'sidebar')&&media.matches&&embedded&&typeof P.toggleSidebar==='function'){P.toggleSidebar();P.document.querySelector('.sidebar-close')?.focus({preventScroll:true});return}const sheet=host.querySelector('dialog');if(!sheet.open)sheet.showModal()}
  function open(id){
    if(id==='cahaya-today'){
      const url=new URL('today/',root).href;
      if(!media.matches)return location.assign(url);
      host.querySelector('dialog[open]')?.close();
      if(host.querySelector('.mh-live-panel'))return;
      const panel=document.createElement('section');
      panel.className='mh-live-panel';
      const back=document.createElement('button');
      back.textContent='‹ Beranda';
      back.onclick=()=>{panel.remove();host.classList.remove('mh-live-open');host.querySelector('[data-mh-id="cahaya-today"]')?.focus()};
      const frame=document.createElement('iframe');
      frame.title='Cahaya Today';frame.src=url;
      panel.append(back,frame);host.append(panel);host.classList.add('mh-live-open');back.focus();
      return;
    }
    if(id==='all')return all();
    if(id==='mentor-contact')return showMentorDialog();
    if(id==='roles')return embedded?P.openCahayaGlobalRoleModal?.():all();
    if(id==='profile'){if(embedded){if(wali)P.document.getElementById('navProfil')?.click();else P.openAuthorizedMenu?.('menu-profil')}return}
    const special={'menu-absen-guru':'openScheduleModal',schedule:'openScheduleModal',leave:'openLeaveModal',activities:'openActivities'};
    if(special[id]&&typeof window[special[id]]==='function')return window[special[id]]();
    const item=items.find(x=>x.id===id);if(!item)return;
    host.querySelector('dialog')?.close();
    if(embedded){if(wali)return P.openWaliMobileShortcut?.(id);if(typeof P.openAuthorizedMenu==='function')return P.openAuthorizedMenu(id)}
    location.href=new URL(item.route,root).href;
  }
  function fill(){
    let capacity=F?.placement(featureConfig(),wali?'WALI_SANTRI':session?.activeRole,'other')!==null?7:(media.matches&&innerHeight<=620?4:8);
    // All destinations remain in Lainnya; the Home never squeezes touch targets.
    const shown=secondary.slice(0,wali?7:(secondary.length>=capacity-1?capacity-1:capacity)),grid=host.querySelector('.mh-menu-grid');
    if(wali||secondary.length>=capacity-1)shown.push({id:'all',label:'Lainnya',icon:'grid',description:'Seluruh laporan dan fitur yang tersedia'});
    grid.innerHTML=shown.map((x,i)=>card(x,i)).join('');
    host.style.setProperty('--mh-menu-rows',Math.max(1,Math.ceil(shown.length/4)));
    host.classList.toggle('mh-sparse',secondary.length===0);
    host.querySelector('.mh-more').textContent=secondary.length>shown.length?`Semua menu (${secondary.length}) →`:'Lihat Semua →';
  }
  async function init(){
    if(document.getElementById('roleAccessDenied')||document.getElementById('mobileRoleHome'))return;
    try{user=JSON.parse(localStorage.getItem('cahayaCurrentUser')||'{}')}catch{user={}}
    session=R?.resolveSession(user,localStorage);if(!session?.activeRole&&!wali)return;if(session?.activeRole==='ADMIN')return;
    if(!wali&&!window.CahayaRoleMenuV2){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('js/role-menu-v2.js?v=311',root);script.onload=resolve;script.onerror=reject;document.head.append(script)})}
    const role=wali?'WALI_SANTRI':session.activeRole,label=wali?'Wali Santri':R.displayLabelFor(role,session.activeAssignment);
    if(wali){
      const allowed=embedded?[...P.document.querySelectorAll('.nav-item[data-menu-id]')].filter(x=>!x.hidden&&x.dataset.moduleDisabled!=='true'&&x.dataset.menuId!=='menu-beranda-wali'):[];
      items=allowed.map(x=>({id:x.dataset.menuId,label:x.querySelector('.nav-label')?.textContent?.trim()||x.textContent.trim().replace(/^[^a-zA-Z]+/,'').replace(/›/g,'')}));
      items.unshift({id:'utility-kabar',label:'Kabar Ananda',description:'Cerita dan kabar terbaru ananda',icon:'bell'});
    }else items=window.CahayaRoleMenuV2.model(session).filter(x=>x.id!=='menu-home');
    if(embedded&&!wali&&!items.some(x=>x.id==='menu-psb')){
      const link=P.document.getElementById('menu-psb');
      if(link&&!link.hidden&&getComputedStyle(link).display!=='none')items.unshift({id:'menu-psb',permission:'menu-psb',label:'PSB · Penerimaan Santri Baru',route:'psb/pengurus.html',group:'PSB'});
    }
    if(role==='GURU_PONDOK'){
      const labels={'menu-tahfiz':'Tahsin & Tahfiz','menu-tindak-lanjut-guru':'Tindak Lanjut','menu-laporan-murojaah':'Lapor Pelanggaran','menu-asesmen-guru':'Self Asesmen'};
      items=items.map(item=>({...item,label:labels[item.id]||item.label}));
      items.push({id:'leave',label:'Memo Izin/Sakit',description:'Santri izin atau sakit hari ini',icon:'leave'});
    }
    const wanted=priority[role]||items.filter(x=>!x.utility&&x.group!=='Lainnya'&&x.group!=='Evaluasi').map(x=>x.id);
    quick=wanted.map(id=>items.find(x=>x.id===id)).filter(Boolean).slice(0,4);
    if(!quick.length)quick=items.slice(0,2);
    if(['DIREKTUR','WAKIL_DIREKTUR','SUPERVISOR'].includes(role)){
      const live={id:'cahaya-today',label:'Cahaya Today',description:'Kontrol harian Putra dan Putri',icon:'screen'};
      items=[live,...items];
      quick=[live,...quick.slice(0,3)];
    }
    if(role==='GURU_PONDOK'){
      const labels={'menu-absen-guru':'Presensi Guru','menu-absen-kbm':'Presensi Santri','menu-tahfiz':'Tahsin & Tahfiz'};
      quick=quick.map(item=>({...item,label:labels[item.id]||item.label,icon:item.id==='menu-absen-guru'?'calendar':item.id==='leave'?'leave':iconFor(item.label)}));
    }
    if(role==='LAYANAN_KEBERSIHAN'){
      const descriptions={
    'menu-sop-uks':'Baca, unduh, dan cetak pedoman UKS','menu-pemeriksaan-kesehatan':'Catat keluhan dan pemeriksaan santri','menu-perizinan-uks':'Kelola rujukan dan izin medis','menu-jurnal-kesehatan':'Catat kegiatan pelayanan harian','menu-stok-obat':'Pantau persediaan obat UKS','menu-jurnal-pkl':'Catat pelaksanaan tugas hari ini','menu-buku-tamu':'Catat tamu dan pelayanan hari ini','menu-laporan-murojaah':'Laporkan pelanggaran atau kejadian santri','menu-penitipan-barang':'Catat barang titipan hari ini'};
      quick=quick.map((item,index)=>({...item,description:descriptions[item.id],icon:index===0?'report':index===1?'people':index===2?'warning':'grid'}));
    }
    if(role==='DAPUR'){
      const desc={'menu-dashboard-operasional':'Catat satu sesi layanan makan dan kendalanya','menu-dapur-shopping':'Susun kebutuhan belanja untuk besok','menu-dapur-received':'Cocokkan bahan datang dengan daftar belanja','menu-dapur-menu':'Lihat jadwal menu dari Supervisor Dapur'};
      quick=quick.map((item,index)=>({...item,description:desc[item.id],icon:['report','grid','check','book'][index]}));
    }
    if(wali){
      const waliQuick={
        'utility-kabar':{description:'Cerita dan kabar terbaru ananda',icon:'bell'},
        'menu-informasi-program-wali':{description:'Kegiatan ananda setiap hari',icon:'sun'},
        'menu-informasi-pembelajaran-wali':{description:'Jadwal belajar ananda',icon:'book'},
        'menu-jurnal-liburan-wali':{description:'Checklist harian dan Bedah Rapor ananda',icon:'check'}
      };
      quick=Object.entries(waliQuick).map(([id,meta])=>{
        const item=items.find(x=>x.id===id);
        return item?{...item,...meta}:null;
      }).filter(Boolean);
    }
    const psb=items.find(x=>x.id==='menu-psb');
    if(psb)quick=[{...psb,label:'PSB · Santri Baru',icon:'people',description:'Pendaftaran dan seleksi calon santri'},...quick.filter(x=>x.id!=='menu-psb')].slice(0,4);
    const skip=new Set([...quick.map(x=>x.id),'menu-absen-guru','menu-profil']);
    secondary=items.filter(x=>!skip.has(x.id));
    if(role==='SUPERVISOR'){
      const placementIndex=secondary.findIndex(x=>x.id==='menu-penempatan-tahsin');
      const historyIndex=secondary.findIndex(x=>x.id==='menu-supervisor-v2--history');
      if(placementIndex!==-1&&historyIndex!==-1){
        const history=secondary[historyIndex];
        secondary=secondary.filter(x=>x.id!=='menu-penempatan-tahsin'&&x.id!=='menu-supervisor-v2--history');
        secondary.splice(placementIndex,0,history);
      }
    }
    if(wali){
      const waliMenu=[
        ['menu-akademik-wali','Laporan Akademik','report'],
        ['menu-karakter-wali','Laporan Karakter','star'],
        ['menu-pembinaan-wali','Laporan Pembinaan','people'],
        ['menu-mentoring-wali','Laporan Mentoring','book'],
        ['menu-riwayat-kesehatan-wali','Riwayat Kesehatan','history'],
        ['menu-informasi-disiplin-wali','Tata Tertib Pesantren','check'],
        ['menu-informasi-barang-wali','Penitipan Barang','grid']
      ];
      secondary=waliMenu.map(([id,label,icon])=>{
        const item=items.find(x=>x.id===id);
        return item?{...item,label,icon}:null;
      }).filter(Boolean);
    }
    if(F){
      const config=featureConfig();
      items=items.filter(item=>F.allowed(config,role,item.id));
      quick=F.select(items,config,role,'quick',quick);
      secondary=F.select(items,config,role,'other',secondary);
    }
    const name=String(wali?(user.namaWali||user.namaOrangTua||user.nama||user.displayName||'Abi & Ummi'):(user.nama||user.displayName||user.label||user.name||user.username||label)).trim();
    const date=new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Jakarta',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
    let hijri='';try{hijri=new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura',{timeZone:'Asia/Jakarta',day:'numeric',month:'long',year:'numeric'}).format(new Date()).replace(/AH/i,'H')}catch{}
    host=document.createElement('main');host.id='mobileRoleHome';host.className='mh-home';host.dataset.role=role;
    if(name.length>23)host.classList.add('mh-long-name');
    else if(name.length>11)host.classList.add('mh-medium-name');
    host.innerHTML=`<div class="mh-desktop-toolbar"><label class="mh-search"><span aria-hidden="true">${icon('search')}</span><input type="search" placeholder="Cari menu atau fitur…" aria-label="Cari menu sesuai role" autocomplete="off"></label><button type="button" data-mh-id="profile" class="mh-desktop-profile" aria-label="Buka profil">${esc(name.charAt(0))}</button></div><div class="mh-masthead"><header class="mh-header"><div class="mh-brand"><img src="${new URL('assets/cahaya-app/logo-icon.png',root)}" alt=""><span><span class="mh-desktop-kicker">PESANTREN CAHAYA FAJRUL ISLAM</span><strong>CAHAYA <em>APP</em><span class="mh-desktop-version"> 2.0</span></strong><small class="mh-mobile-school">Pesantren Cahaya Fajrul Islam</small><small class="mh-desktop-subtitle">Sistem Manajemen Pesantren Terpadu</small></span></div><div class="mh-header-actions"><button type="button" data-mh-id="profile" aria-label="Buka profil" class="mh-avatar">${esc(name.charAt(0))}</button></div></header>
      <section class="mh-hero"><div class="mh-identity"><span class="mh-greeting">Assalamu’alaikum,</span><h1 title="${esc(name)}">${esc(name)}</h1><div class="mh-identity-actions">${wali?'':`<button type="button" class="mh-role" data-mh-id="roles" ${session?.roles?.length>1?'':'disabled'}>${icon('people')}<span>${esc(label)}</span>${session?.roles?.length>1?'<span>⌄</span>':''}</button>`}${wali?`<button type="button" class="mh-mentor-trigger" data-mh-id="mentor-contact">${icon('people')}<span>Mentor</span></button>`:''}</div></div><blockquote>“${esc(role==='GURU_PONDOK'?'Mengajar hari ini, menyiapkan generasi cahaya esok hari.':(supporting[role]||'Bersama melayani, mendampingi, dan menebar manfaat setiap hari.'))}”</blockquote></section></div>
      <div class="mh-date"><span class="mh-date-icon">${icon('calendar')}</span><div class="mh-date-copy"><span>${esc(date)}</span><small>${esc(hijri)}</small></div><div class="mh-date-message">${icon('sun')}<span>Terus<br>Menebar Manfaat</span></div></div>
      <section class="mh-quick"><div class="mh-heading"><h2>Akses Cepat Hari Ini</h2><button type="button" data-mh-id="all">Lihat Semua →</button></div><div class="mh-quick-grid" style="--mh-quick-rows:${Math.max(1,Math.ceil(quick.length/2))}">${quick.map((x,i)=>card(x,i,true)).join('')}</div></section>
      <section class="mh-menu"><div class="mh-heading"><h2>Menu Lainnya</h2><button type="button" class="mh-more" data-mh-id="all">Lihat Semua →</button></div><div class="mh-menu-grid"></div></section>
      <footer class="mh-banner"><p>Setiap langkah kecil hari ini,<br><strong>membawa perubahan besar esok hari.</strong></p></footer>
      <dialog class="mh-all"><header><h2>Semua Menu ${esc(label)}</h2><button type="button" data-mh-close aria-label="Tutup menu">×</button></header><div>${items.map((x,i)=>card(x,i)).join('')}</div></dialog>${wali?`<dialog class="mh-mentor-dialog"><header><div><small>PENDAMPING ANANDA</small><h2>Informasi Mentor</h2></div><button type="button" data-mentor-close aria-label="Tutup informasi mentor">×</button></header><div class="mh-mentor-body"></div></dialog>`:''}`;
    if(wali){
      host.querySelector('.mh-menu h2').textContent='Menu Walisantri';
      host.querySelector('.mh-all h2').textContent='Semua Menu Walisantri';
    }
    // Hide only previous Home composition; never hide existing action sheets.
    const old=document.querySelector('.ui-page,main,.app,.app-container,.container,.page');if(old&&!old.closest('dialog'))old.classList.add('mh-original');
    document.body.prepend(host);document.body.classList.add('mh-enabled');document.documentElement.classList.add('mh-document');
    if(!embedded)host.classList.add('mh-standalone');
    const photo=user.fotoProfil||user.foto_profil||user.photoURL||user.profilePhoto||user.avatar||user.foto;
    if(typeof photo==='string'&&/^(https?:|data:image\/|\/)/.test(photo)){const img=new Image();img.alt='';img.src=photo;img.onerror=()=>host.querySelector('.mh-avatar').textContent=name.charAt(0);host.querySelector('.mh-avatar').replaceChildren(img);host.querySelector('.mh-desktop-profile').appendChild(img.cloneNode())}
    host.addEventListener('click',e=>{const b=e.target.closest('[data-mh-id]');if(b)open(b.dataset.mhId);if(e.target.closest('[data-mh-close]'))host.querySelector('.mh-all')?.close();if(e.target.closest('[data-mentor-close]'))host.querySelector('.mh-mentor-dialog')?.close();if(e.target.matches('dialog'))e.target.close()});
    const search=host.querySelector('.mh-search input'),all=host.querySelector('.mh-all');
    search.addEventListener('input',()=>{const q=norm(search.value);if(!q)return;all.showModal();const field=all.querySelector('.mh-dialog-search');field.value=search.value;field.dispatchEvent(new Event('input'));field.focus()});
    const field=document.createElement('input');field.type='search';field.className='mh-dialog-search';field.placeholder='Cari menu sesuai role…';field.setAttribute('aria-label','Cari semua menu');all.querySelector('header').after(field);
    field.addEventListener('input',()=>{const q=norm(field.value);all.querySelectorAll('.mh-card').forEach(card=>card.hidden=!norm(card.textContent).includes(q))});
    all.addEventListener('close',()=>{search.value='';field.value='';field.dispatchEvent(new Event('input'))});
    fill();addEventListener('resize',fill);
    if(wali){addEventListener('CAHAYA_WALI_SESSION_READY',()=>{mentorState=null});addEventListener('storage',event=>{if(['cahayaCurrentUser','cahayaWaliStudentProfile'].includes(event.key))mentorState=null})}
    // Parent shell owns the one existing bottom navigation and role popup.
    const syncShell=()=>{try{if(embedded)P.document.body.classList.toggle('mh-home-shell',P.document.getElementById('contentFrame')?.contentWindow===window)}catch{}};
    window.CahayaMobileHomeV2={syncShell};syncShell();media.addEventListener('change',syncShell);
    addEventListener('cahaya:resume',syncShell);addEventListener('pageshow',syncShell);
    const suspend=()=>{host.querySelector('.mh-live-panel')?.remove();host.classList.remove('mh-live-open');try{if(embedded)P.document.body.classList.remove('mh-home-shell')}catch{}host.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())};
    addEventListener('cahaya:suspend',suspend);addEventListener('pagehide',suspend);
    addEventListener('message',e=>{if(e.source===P&&e.origin===location.origin&&e.data?.type==='CAHAYA_PAGE_SUSPEND')suspend()});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>init().catch(console.error),{once:true});else init().catch(console.error);
})();
