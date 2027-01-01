/* One local navigation model for sidebar, mobile drawer, Home and bottom nav.
 * permission is the existing role permission; id distinguishes workspace views.
 * No operational data is read to build this model. */
(function(root,factory){
  const cjs=typeof module==='object'&&module.exports;
  const api=factory(cjs?require('./role-system-v2.js'):root.CahayaRoleSystemV2,cjs?require('./role-navigation-v2.js'):root.CahayaRoleNavigationV2);
  if(cjs)module.exports=api;if(root)root.CahayaRoleMenuV2=api;
})(typeof window!=='undefined'?window:globalThis,function(R,N){
  'use strict';
  const entry=(id,label,route,group='Operasional',permission=id)=>({id,label,route,group,permission});
  const REQUIRED_INTERNAL_UTILITIES=Object.freeze(['kpi','profil','panduan']);
  const KPI_IDS={GURU_PONDOK:'menu-kpi-guru',NAQIB:'menu-kpi-naqib',NAQIBAH:'menu-kpi-naqib',KONSELOR:'menu-kpi-konselor',MANAJER:'menu-kpi-manajer',SUPERVISOR:'menu-kpi-supervisor',DIREKTUR:'menu-kpi-direktur'};
  const workspace=(base,permission,items)=>items.map(([view,label,group='Manajemen',id])=>entry(id||(view===items[0][0]?permission:`${permission}--${view}`),label,`${base}?view=${view}`,group,permission));
  function candidates(s){
    const role=s.activeRole,a=s.activeAssignment,out=[entry('menu-home','Beranda',R.homeFor(role,a),'Utama')];
    const add=(id,label,route,group,permission)=>out.push(entry(id,label,route,group,permission||id));
    const guide=()=>add('menu-panduan-kerja','Panduan Kerja','role-workspace.html?guide=1','Lainnya');
    if(role==='GURU_PONDOK'){
      [
        ['menu-absen-guru','Jadwal & Kehadiran Guru','home-guru.html?openSchedule=1'],
        ['menu-absen-kbm','Absensi Pembelajaran','guru/absensiPembelajaran.html'],
        ['menu-izin-guru','Izin Guru','pendidikan/izin-guru.html?v=5'],
        ['menu-kalender-materi','Materi Pembelajaran','guru/capaian-materi.html'],
        ['menu-nilai','Nilai Ujian','guru/inputNilaiUjian.html'],
        ['menu-tahfiz','Tahsin / Tahfiz','guru/inputSetoranTahfiz.html'],
        ['menu-sertifikat-setoran','Sertifikat Setoran Sekali Duduk','guru/sertifikat-setoran.html?v=299','Operasional','menu-tahfiz'],
        ['menu-tindak-lanjut-guru','Tindak Lanjut Akademik','guru/tindak-lanjut.html'],
        ['menu-laporan-murojaah','Lapor Kasus / Pelanggaran','guru/lapor-pelanggaran.html'],
        ['menu-guru-menulis','Guru Menulis','guru/gurumenulis.html'],
        ['menu-asesmen-guru','Asesmen Guru','pusat-asesmen/guru.html'],
        ['menu-kalender-pendidikan','Kalender Pendidikan','kalender.html?mode=view'],
        ['menu-kpi-guru','KPI Pekan Kerja Guru','pendidikan/kpi-guru.html','Evaluasi']
      ].forEach(x=>add(...x));guide();
    }else if(role==='GURU_PKBM'){
      add('menu-kalender-pendidikan','Kalender Pendidikan PKBM','kalender.html?mode=view');guide();
    }else if(['NAQIB','NAQIBAH'].includes(role)){
      [
        ['menu-dashboard-operasional','Program Hari Ini','naqib/program-hari-ini.html'],
        ['menu-absen-asrama','Absensi Program','naqib/absensi.html'],
        ['menu-jurnal-piket','Laporan Pelaksanaan','naqib/program-hari-ini.html?intent=report'],
        ['menu-gamifikasi','Catat Inisiatif Santri','naqib/gamifikasi.html'],
        ['menu-naqib-teladan','Naqib Teladan','naqib/naqib-teladan.html'],
        ['menu-asesmen-santri','Asesmen CAHAYA Santri','pusat-asesmen/santri.html'],
        ['menu-asesmen-naqib','Self Asesmen Naqib','pusat-asesmen/naqib.html','Evaluasi'],
        ['menu-laporan-murojaah','Lapor Kasus / Pelanggaran','guru/lapor-pelanggaran.html'],
        ['menu-skor-usrah','Skor Kedisiplinan','naqib/skor-kedisiplinan-usrah.html','Evaluasi'],
        ['menu-riwayat-laporan','Riwayat Laporan','naqib/laporan-pelaksanaan.html?view=history','Evaluasi'],
        ['menu-kpi-naqib','KPI Pekan Kerja Naqib','naqib/kpi.html','Evaluasi']
      ].forEach(x=>add(...x));guide();
    }else if(role==='MENTOR_USRAH'){
      add('menu-mentoring-individu','Form Mentoring','pembinaan/mentor-usrah-v2.html?v=227&view=form');
      add('menu-mentoring-tindak-lanjut','Tindak Lanjut Self Asesmen','pembinaan/mentor-usrah-v2.html?v=296&view=followup');
      add('menu-mentoring-usrah','Riwayat Mentoring','pembinaan/mentor-usrah-v2.html?v=227&view=history');
      add('menu-jurnal-liburan-monitor','Jurnal Liburan Santri','pembinaan/jurnal-liburan-monitor.html','Operasional');
    }else if(role==='KONSELOR'){
      const base='konselor/workspace-v3.html?view=';
      [['menu-kasus-masuk','Kasus Masuk','cases'],['menu-buku-konseling','Buku Konseling','book'],['menu-evaluasi-pelanggaran','Evaluasi Pelanggaran','evaluation'],['menu-surat-peringatan','Surat Peringatan','warnings']].forEach(([id,label,view])=>add(id,label,base+view+'&v=11'));
      add('menu-kalender-pendidikan','Kalender Pendidikan','kalender.html?mode=view','Lainnya');
      add('menu-panduan-kerja','Panduan & Manual','panduan-role-v2.html','Lainnya');
      add('menu-profil','Profil','profil.html?v=2','Lainnya');
    }else if(role==='MANAJER'&&R.isEducationManager(a)){
      [['menu-kontrol-pendidikan','Kontrol Hari Ini','control'],['menu-materi-pembelajaran','Capaian Materi','material'],['menu-tindak-akademik','Tindak Lanjut','followup'],['menu-guru-pondok','Guru Pondok','teachers'],['menu-nilai-manajer','Laporan Akademik','scores'],['menu-observasi-pembelajaran','Observasi Pembelajaran','observation'],['menu-riwayat-temuan','Riwayat Temuan','findings'],['menu-pembinaan-guru','Pembinaan Guru','coaching'],['menu-kpi-manajer','KPI Manajer Pendidikan','kpi'],['menu-panduan-kerja','Panduan Kerja','guide']].forEach(([id,label,view])=>add(id,label,view==='scores'?'supervisor/laporan-akademik.html?mode=progress':`manajer/pendidikan-v2.html?view=${view}`,view==='guide'?'Lainnya':view==='kpi'?'Evaluasi':'Manajemen'));
      out.splice(4,0,entry('menu-absensi-ibadah-guru','Absensi Ibadah Guru Mukim','pendidikan/absensi-ibadah-guru.html','Operasional'));
      out.splice(5,0,entry('menu-informasi-izin-guru','Informasi Izin Guru','pendidikan/izin-guru.html?v=5','Operasional'));
      add('menu-pengaturan-guru-mukim','Pengaturan Guru Mukim','pendidikan/pengaturan-guru-mukim.html','Manajemen');
      add('menu-penempatan-tahsin','Penempatan Level Tahsin','pendidikan/penempatan-tahsin.html','Manajemen');
      add('menu-kpi-guru','KPI Pekan Kerja Guru','pendidikan/kpi-guru.html','Evaluasi');
    }else if(role==='MANAJER'&&R.isCharacterManager(a)){
      add('menu-absensi-ibadah-naqib','Absensi Teladan Ibadah Naqib','pembinaan/absensi-ibadah-naqib.html','Operasional');
      out.push(...workspace('manajer/pembinaan-karakter-v2.html','menu-kontrol-pembinaan',[
        ['naqib','Naqib & Program'],['mentoring','Mentoring Usrah'],['counselor','Kasus & Konselor'],['followup','Tindak Lanjut'],['observation','Observasi Pengasuhan'],['coaching','Pembinaan Personil'],['sdm-kpi','KPI Pekan Kerja Personel','Evaluasi'],['history','Riwayat Temuan','Evaluasi']]));
      add('menu-kpi-manajer','KPI Manajer Pembinaan Karakter','manajer/pembinaan-karakter-v2.html?view=kpi','Evaluasi');
      add('menu-panduan-kerja','Panduan Kerja','manajer/pembinaan-karakter-v2.html?view=guide','Lainnya');
    }else if(role==='SUPERVISOR'){
      if(a.supervisedRoles?.includes('KESEHATAN')&&(!a.divisionIds?.length||a.divisionIds.includes('KESEHATAN')))add('menu-supervisor-v2--uks','UKS · Kesehatan Santri','supervisor/uks.html','Manajemen','menu-supervisor-v2');
      if(R.canManageTahsinLevels(role,a))add('menu-penempatan-tahsin','Penempatan Level Tahsin','pendidikan/penempatan-tahsin.html','Manajemen');
      if(R.canManageTahsinLevels(role,a))add('menu-kontrol-publikasi-rapor','Laporan Akademik','supervisor/laporan-akademik.html','Manajemen');
      if(R.canManageTahsinLevels(role,a))add('menu-persetujuan-izin-guru','Persetujuan Izin Guru','pendidikan/izin-guru.html?v=5','Manajemen');
      if(R.canManageTahsinLevels(role,a))add('menu-kontrol-mutu-pendidikan','Kontrol Mutu Pendidikan','supervisor/kontrol-mutu-pendidikan.html?v=2','Evaluasi');
      if(a.supervisedRoles?.includes('SARPRAS')&&(!a.divisionIds?.length||a.divisionIds.includes('SARPRAS')))add('menu-supervisor-v2--laporan-sarpras','Laporan Sarpras','supervisor/workspace-v2.html?v=253&view=divisions&area=SARPRAS','Evaluasi','menu-supervisor-v2');
      if(a.supervisedRoles?.includes('LAYANAN_KEBERSIHAN')&&(!a.divisionIds?.length||a.divisionIds.includes('LAYANAN_KEBERSIHAN')))add('menu-supervisor-v2--laporan-layanan','Laporan Layanan & Kebersihan','supervisor/workspace-v2.html?v=253&view=divisions&area=LAYANAN_KEBERSIHAN','Evaluasi','menu-supervisor-v2');
      if((a.supervisedRoles||[]).some(item=>['NAQIB','NAQIBAH','MENTOR_USRAH'].includes(item)))add('menu-jurnal-liburan-monitor','Jurnal Liburan Santri','pembinaan/jurnal-liburan-monitor.html','Manajemen');
      out.push(...workspace('supervisor/workspace-v2.html','menu-supervisor-v2',[
        ['divisions','Kondisi Divisi'],['escalations','Eskalasi Masuk'],['observation','Observasi Pembanding'],['followup','Tindak Lanjut Supervisor'],['people','Manajer & Personil'],['recap','Rekap KPI Bawahan','Evaluasi'],['standards','Standar Kerja'],['coaching','Pembinaan'],['history','Riwayat Eskalasi','Evaluasi'],['guide','Panduan Kerja','Lainnya','menu-panduan-kerja']]));
      const review=entry('menu-supervisor-v2--review-izin','Review Izin Santri','supervisor/review-izin-santri.html','Manajemen','menu-supervisor-v2');review.conditional=true;out.push(review);
      add('menu-supervisor-schedule','Jadwal Supervisor','supervisor/workspace-v2.html?view=schedule','Utama');
      add('menu-kpi-supervisor','KPI Supervisor','supervisor/workspace-v2.html?view=kpi','Evaluasi');
      if(a.supervisedRoles?.includes('DAPUR')&&(!a.divisionIds?.length||a.divisionIds.includes('DAPUR'))){add('menu-dapur-menu','Jadwal Menu Dapur','dapur/menu-bahan-v2.html?view=menu','Manajemen');add('menu-dapur-procurement-report','Laporan Belanja & Penerimaan','dapur/procurement-v2.html?view=report','Evaluasi')}
    }else if(role==='DIREKTUR'){
      out.push(...workspace('pimpinan/direktur-v2.html','menu-direktur-v2',[
        ['condition','Kondisi Pesantren'],['inbox','Eskalasi & Keputusan'],['targets','Target & Arah'],['supervisors','Supervisor'],['systemic','Masalah Sistemik'],['recap','Rekap KPI Supervisor','Evaluasi'],['changes','Perubahan Sistem'],['coaching','Pembinaan Supervisor'],['history','Riwayat Keputusan','Evaluasi'],['guide','Panduan Kerja','Lainnya','menu-panduan-kerja']]));
      add('menu-jadwal-direktur','Jadwal Direktur','pimpinan/direktur-v2.html?view=schedule','Utama');
      add('menu-kpi-direktur','KPI Direktur','pimpinan/direktur-v2.html?view=kpi','Evaluasi');
    }else if(role==='DAPUR'){
      out.push(...workspace('dapur/app.html','menu-dashboard-operasional',[
        ['logbook','Jurnal Makan','Operasional'],['checklist','Checklist Kebersihan','Operasional'],['history','Riwayat','Evaluasi']]));
      add('menu-dapur-shopping','Daftar Belanja Besok','dapur/procurement-v2.html?view=shopping','Operasional');
      add('menu-dapur-received','Penerimaan Bahan Makanan','dapur/procurement-v2.html?view=received','Operasional');
      [['stock','Stok Bahan Makanan','Operasional'],['menu','Menu Makan Harian','Operasional']].forEach(([view,label,group])=>add(`menu-dapur-${view}`,label,`dapur/menu-bahan-v2.html?view=${view}`,group));
      add('menu-panduan-kerja','Panduan Kerja','dapur/panduan.html','Lainnya');
    }else if(role==='MEDIA'){
      add('menu-media','Update URL Wali','admin/admin_media.html');
      add('menu-dashboard-operasional','Laporan & Capaian Media','media/target-capaian.html');
      add('menu-gallery-dokumentasi','Gallery Dokumentasi','media/operasional.html?view=gallery','Lainnya');
      add('menu-manajemen-konten','Manajemen Konten','media/operasional.html?view=content','Lainnya');guide();
    }else if(role==='KESEHATAN'){
      [['menu-jurnal-kesehatan','Jurnal Kesehatan','jurnal'],['menu-pemeriksaan-kesehatan','Pemeriksaan Kesehatan','pemeriksaan'],['menu-perizinan-uks','Perizinan Medis UKS','perizinan-uks'],['menu-stok-obat','Stok Obat UKS','stokobat'],['menu-sop-uks','SOP Kesehatan / POSKESTREN','sop']].forEach(([id,label,path])=>add(id,label,`kesehatan/${path}.html`));guide();
    }else if(role==='SARPRAS'){
      [['menu-jurnal-sarpras','Jurnal Sarpras','jurnal'],['menu-checklist-sarpras','Checklist Harian','checklist'],['menu-tindak-sarpras','Tindak Lanjut','tindak-lanjut']].forEach(([id,label,path])=>add(id,label,`sarpras/${path}.html`));guide();
    }else if(role==='LAYANAN_KEBERSIHAN'){
      add('menu-jurnal-pkl','Jurnal Harian','PKL/jurnal-pkl.html');
      add('menu-laporan-murojaah','Laporan Pelanggaran','guru/lapor-pelanggaran.html');
      add('menu-buku-tamu','Buku Tamu','PKL/buku-tamu.html');
      add('menu-penitipan-barang','Penitipan Barang','PKL/penitipan-barang.html');guide();
    }else guide();
    if(role!=='WALI_SANTRI'&&role!=='KONSELOR'){
      // One utility set, independent of legacy role_menus. Operational routes stay intact.
      for(let i=out.length-1;i>=0;i--)if(out[i].id==='menu-panduan-kerja')out.splice(i,1);
      add('menu-panduan-kerja','Panduan & Manual','panduan-role-v2.html','Lainnya');
      add('menu-profil','Profil','profil.html?v=2','Lainnya');
      if(!out.some(x=>x.id===KPI_IDS[role]))add('menu-kpi-role','KPI — Bukti Kerja','utilitas-role-v2.html?view=kpi','Evaluasi');
      if(!['GURU_PONDOK','NAQIB','NAQIBAH','MANAJER','SUPERVISOR','DIREKTUR'].includes(role))
        out.push({...entry('menu-jadwal-role','Jadwal & Ritme Kerja','utilitas-role-v2.html?view=schedule','Lainnya'),utility:true});
    }else if(role!=='KONSELOR'&&R.can(role,'menu-profil',a))add('menu-profil','Profil Saya','profil.html?v=2','Lainnya');
    if(['MENTOR_USRAH','DIREKTUR'].includes(role))add('menu-karakter-semester','Asesmen Karakter CAHAYA Santri','pembinaan/karakter-semester.html','Operasional');
    if(role==='DIREKTUR'||role==='SUPERVISOR' && a.supervisedRoles?.includes('GURU_PONDOK'))add('menu-hasil-uas','Hasil UAS','supervisor/hasil-uas.html','Evaluasi');
    if(role==='DIREKTUR'||role==='SUPERVISOR' && a.supervisedRoles?.includes('GURU_PONDOK'))add('menu-rapot-uas','Raport Santri','admin/rapot-uas.html','Evaluasi');
    if(role==='DIREKTUR'||role==='SUPERVISOR' && a.supervisedRoles?.includes('GURU_PONDOK'))add('menu-status-asesmen','Status Asesmen CAHAYA','admin/status-asesmen.html','Evaluasi');
    if(role==='SUPERVISOR' && s.supervisorReporter)add('menu-laporan-murojaah','Lapor Kasus / Pelanggaran','guru/lapor-pelanggaran.html?v=315');
    if(role!=='WALI_SANTRI'&&s.psbOperator)add('menu-psb','PSB · Penerimaan Santri Baru','psb/pengurus.html','PSB');
    if(role!=='WALI_SANTRI'&&s.usrahJudge)add('menu-usrah-bersih','Lomba Usrah Teladan · Kebersihan','pembinaan/usrah-bersih.html','Utama');
    if(!out.some(item=>item.id==='menu-kalender-pendidikan'))add('menu-kalender-pendidikan','Kalender Pendidikan','kalender.html?mode=view','Utama');
    return out;
  }
  function audit(s){return candidates(s).map(item=>{const v=N.decision(s,item.permission,item.route);return {...item,status:v.ok?(item.conditional?'CONDITIONAL':'PASS'):'BLOCKED',reason:v.reason}})}
  function model(s){const groups=['PSB','Utama','Operasional','Manajemen','Evaluasi','Lainnya'];return audit(s).filter(x=>x.status!=='BLOCKED').sort((a,b)=>groups.indexOf(a.group)-groups.indexOf(b.group))}
  function key(route){const p=N.parse(route);if(!p)return '';const keys=['view','openSchedule','guide','intent','area'];return p.path+'?'+keys.map(k=>`${k}=${p.params.get(k)||''}`).join('&')}
  function match(s,route){const k=key(route);return model(s).find(x=>key(x.route)===k)}
  function resolve(s,id,route){
    const items=model(s),exact=route&&match(s,route);
    if(exact&&(exact.id===id||exact.permission===id||items.some(x=>x.id===id&&x.permission===exact.permission)))return {...exact,route};
    const item=items.find(x=>x.id===id);if(!item)return null;
    // Preserve contextual links within reviewed workspaces, e.g. a teacher or
    // selected occurrence. Legacy destinations are replaced by the model.
    if(route&&N.parse(route)?.path===N.parse(item.route)?.path&&N.decision(s,item.permission,route).ok)return {...item,route};
    if(route&&N.decision(s,item.permission,route).ok)return {...item,route};
    return route?null:item;
  }
  function bottom(s,kind){
    const r=s.activeRole,a=s.activeAssignment;
    const ids={GURU_PONDOK:['menu-absen-guru','menu-kpi-guru'],NAQIB:['menu-dashboard-operasional','menu-kpi-naqib'],NAQIBAH:['menu-dashboard-operasional','menu-kpi-naqib'],KONSELOR:['menu-kasus-masuk','menu-buku-konseling'],MANAJER:[R.isEducationManager(a)?'menu-kontrol-pendidikan':R.isCharacterManager(a)?'menu-kontrol-pembinaan':'','menu-kpi-manajer'],SUPERVISOR:['menu-supervisor-schedule','menu-kpi-supervisor'],DIREKTUR:['menu-jadwal-direktur','menu-kpi-direktur'],GURU_PKBM:['menu-kalender-pendidikan','']};
    const items=model(s),id=ids[r]?.[kind==='jadwal'?0:1];
    if(items.some(x=>x.id===id))return id;
    const fallback=kind==='jadwal'?'menu-jadwal-role':'menu-kpi-role';
    return r!=='WALI_SANTRI'&&items.some(x=>x.id===fallback)?fallback:'';
  }
  return Object.freeze({model,audit,candidates,resolve,match,key,bottom,REQUIRED_INTERNAL_UTILITIES});
});
