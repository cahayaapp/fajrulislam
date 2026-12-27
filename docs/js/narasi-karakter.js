// Urutan frasa mengikuti lima pilihan tiap indikator di cahaya-assessment-registry.
// Gunakan perilaku yang teramati, tanpa menyimpulkan niat atau membandingkan santri.
const rubrik={
 sp1:['kesiapan beribadah','memerlukan arahan berulang atau pendampingan langsung untuk berangkat ke masjid','berangkat ke masjid setelah satu atau dua pengingat','biasanya berangkat sendiri saat azan terdengar','sudah berpakaian rapi dan siap ke masjid sebelum azan','berada di saf depan sebelum azan dan mengajak teman untuk berjamaah'],
 sp2:['salat berjamaah','sering melewatkan sebagian atau seluruh salat berjamaah','sesekali tertinggal takbir pertama bersama imam','mengikuti salat berjamaah dari awal hingga salam','terbiasa mengikuti takbir pertama bersama imam','hadir tepat waktu untuk berjamaah dan juga mengerjakan salat rawatib'],
 sp3:['kegiatan majelis','memerlukan pendampingan untuk mengikuti penyampaian materi di majelis','hadir di majelis dan sesekali tampak kurang menyimak penjelasan guru','menyimak penjelasan guru hingga majelis selesai','menyimak penjelasan guru dan mencatat pokok bahasan','mencatat materi secara rinci dan menanggapi penjelasan guru dalam majelis'],
 re1:['cara menanggapi guru','memerlukan bimbingan untuk menanggapi arahan guru dengan tenang','menjalankan arahan guru meski terkadang perlu waktu untuk memulainya','menanggapi panggilan dan mengikuti arahan guru','terbiasa menyapa guru lebih dahulu dengan salam dan bertutur sopan','menawarkan bantuan kepada guru tanpa menunggu diminta'],
 re2:['interaksi dengan teman','beberapa kali terlibat perselisihan dengan teman','memerlukan dukungan untuk menjalin interaksi dengan teman','bermain dan berbincang dengan teman sekamar','menyapa dan bergaul dengan teman dari berbagai kelompok','membantu teman yang berselisih mencari jalan tengah'],
 re3:['tanggung jawab bersama','memerlukan pengingat untuk ikut merawat fasilitas bersama','menjalankan piket saat didampingi atau diingatkan','menyelesaikan bagian tugas piketnya','mengambil inisiatif untuk membantu teman atau merapikan ruang bersama','ikut membersihkan asrama atau membantu teman piket atas inisiatif sendiri'],
 em1:['cara menghadapi kekecewaan','memerlukan bantuan untuk mengekspresikan kemarahan dengan aman','memerlukan waktu cukup lama untuk kembali beraktivitas setelah kecewa','dapat menenangkan diri kembali setelah merasa kecewa','dapat menjelaskan kekecewaannya dengan kata-kata tanpa menyakiti orang lain','menanggapi situasi yang mengecewakan dengan tenang dan mencari jalan keluar'],
 em2:['cara menanggapi nasihat','memerlukan pendampingan untuk mendengarkan masukan sebelum menanggapi','memerlukan bimbingan untuk menerapkan nasihat dalam kegiatan sehari-hari','mendengarkan teguran dengan tenang dan mengakui kesalahan','mencoba menerapkan masukan dalam tindakan sehari-hari','meminta masukan dari pembimbing untuk meninjau kembali tindakannya'],
 in1:['kebiasaan belajar','memerlukan dukungan untuk mengikuti kegiatan belajar secara teratur','hadir di kelas dengan perlengkapan belajar yang terkadang belum lengkap','mengikuti pelajaran dan menyelesaikan tugas yang diberikan','mencatat materi dengan rapi dan ikut berdiskusi dalam kelompok','membaca bahan tambahan di luar kelas atau mendampingi teman belajar'],
 in2:['pemahaman materi','masih memerlukan latihan untuk mencapai ketuntasan pada sebagian besar evaluasi','memerlukan beberapa kali penjelasan untuk memahami materi atau instruksi','dapat mengikuti instruksi dan memahami pokok pelajaran','dapat memahami dan mengingat materi dalam waktu singkat','dapat menguraikan persoalan dan menyampaikan alasan secara runtut dalam diskusi'],
 fi1:['kebersihan dan kerapian','memerlukan pendampingan untuk menjaga kebersihan diri, pakaian, dan lemari','sesekali memerlukan pengingat untuk merapikan rambut atau pakaian','mandi secara teratur dan mengenakan seragam sesuai ketentuan','menjaga kebersihan diri dan menata barang pribadi dengan rapi','terbiasa menjaga kerapian diri sekaligus merawat kebersihan asrama'],
 fi2:['kebugaran dan istirahat','memerlukan perhatian pada kondisi tubuh atau waktu istirahat','sering tampak lelah dan mengantuk pada siang hari','dapat mengikuti kegiatan dari subuh hingga malam tanpa kendala fisik yang berarti','mengikuti jadwal tidur asrama dan bangun dalam keadaan bugar','tampak bugar dan rutin berolahraga']
};
const latihan={
 sp1:'menyiapkan perlengkapan salat sebelum azan',
 sp2:'mengatur waktu berangkat agar dapat mengikuti takbir pertama bersama imam',
 sp3:'menceritakan kembali satu hal yang disimak dalam majelis',
 re1:'mendengarkan arahan guru hingga selesai sebelum menanggapi',
 re2:'bergiliran mendengarkan dan bercerita dengan seorang teman',
 re3:'memilih satu tugas bersama dan menyelesaikannya sesuai jadwal',
 em1:'mengambil jeda lalu menyebutkan apa yang dirasakan saat kecewa',
 em2:'memilih satu nasihat dan mencoba menerapkannya dalam kegiatan sehari-hari',
 in1:'menyiapkan buku dan alat tulis pada malam sebelum belajar',
 in2:'menjelaskan kembali satu pokok pelajaran dengan kata-kata sendiri',
 fi1:'mengembalikan pakaian dan barang pribadi ke tempatnya setelah digunakan',
 fi2:'mencatat waktu tidur dan menceritakan bagaimana kondisi tubuh saat bangun'
};
const list=new Intl.ListFormat('id',{type:'conjunction'});
function describe(row){
  const [, ...pilihan]=rubrik[row.id];
  const awal=pilihan[row.awal-1],akhir=pilihan[row.akhir-1];
  if(row.awal===row.akhir)return 'Sejak awal semester hingga saat ini, Ananda '+akhir+'.';
  return 'Pada awal semester, Ananda '+awal+'. Saat ini, Ananda '+akhir+'.';
}
export function generate(dims,fields){
  const out={},pairs=[];
  for(const d of dims){
    const rows=d.indicators.map(({id})=>({id,awal:Number(fields['awal_'+id]),akhir:Number(fields[id])}));
    if(rows.some(r=>!rubrik[r.id]?.[r.awal]||!rubrik[r.id]?.[r.akhir]||!r.awal||!r.akhir))continue;
    pairs.push(...rows);
    const changed=rows.filter(r=>r.awal!==r.akhir),same=rows.filter(r=>r.awal===r.akhir);
    const lines=[];
    if(changed.length){
      const [first,...rest]=changed;
      lines.push(describe(first));
      for(const r of rest){
        const [aspect]=rubrik[r.id];
        lines.push('Dalam hal '+aspect+', Ananda semula '+rubrik[r.id][r.awal]+'. Kini Ananda '+rubrik[r.id][r.akhir]+'.');
      }
    }
    if(same.length){
      lines.push(describe(same[0]));
      for(const r of same.slice(1))lines.push('Pada kedua pengamatan, Ananda juga '+rubrik[r.id][r.akhir]+'.');
    }
    out[d.id]=lines.join(' ');
  }
  if(!pairs.length||!dims.every(d=>out[d.id]))return out;
  const up=pairs.filter(r=>r.akhir>r.awal),down=pairs.filter(r=>r.akhir<r.awal);
  const aspects=rows=>list.format(rows.slice(0,2).map(r=>rubrik[r.id][0]));
  const lines=[];
  if(up.length)lines.push('Salah satu kemajuan yang teramati berkaitan dengan '+rubrik[up[0].id][0]+'. '+describe(up[0]));
  if(down.length)lines.push('Ananda dapat memperoleh lebih banyak pendampingan dalam hal '+aspects(down)+'. '+describe(down[0]));
  if(!lines.length)lines.push(describe(pairs[0]));
  const priority=[...pairs].sort((a,b)=>a.akhir-b.akhir||(a.akhir-a.awal)-(b.akhir-b.awal));
  const target=priority.find(r=>r.akhir<4||r.akhir<r.awal);
  if(target){
    lines.push('Salah satu langkah yang dapat dicoba ialah '+latihan[target.id]+'.');
    out.focus='Ajak Ananda berlatih '+latihan[target.id]+'. Setiap pekan, tanyakan apa yang membantu dan bagian mana yang ingin dicoba kembali.';
    out.family='Ayah dan Bunda dapat mengajak Ananda bercerita tentang '+rubrik[target.id][0]+'. Tanyakan, “Apa yang sudah Ananda coba? Bantuan apa yang Ananda perlukan?”';
  }else{
    lines.push('Ajak Ananda mensyukuri kesempatan untuk terus belajar dan menjaga kebiasaan baik sehari-hari.');
    out.focus='Ajak Ananda memilih satu kebiasaan yang ingin dijaga dan mencatat kapan kebiasaan itu terasa mudah atau sulit dilakukan.';
    out.family='Ayah dan Bunda dapat menanyakan siapa yang membantu Ananda selama belajar dan bagaimana Ananda ingin menyampaikan terima kasih.';
  }
  out.summary=lines.join(' ');
  return out;
}
