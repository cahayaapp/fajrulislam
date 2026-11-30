(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CahayaUKS=api})(typeof window!=='undefined'?window:globalThis,function(){
  const rows=data=>Object.entries(data||{}).filter(([,v])=>v&&typeof v==='object').map(([id,value])=>({...value,id}));
  const identity=r=>r.identitasSantri||r.identitas||r;
  const name=r=>identity(r).namaSantri||r.namaSantri||r.namaPersonil||r.namaObat||'—';
  const date=r=>r.tanggalPemeriksaan||r.tanggalTransaksi||r.tanggalPengajuan||r.tanggal||'';
  function unit(r){const i=identity(r),values=[r.unitUKS,r.unitLayanan,r.areaTugas,r.unit,i.jenisKelamin,i.kelas,r.kelas];for(const value of values){const text=String(value||'').toUpperCase();if(/PUTRI|PEREMPUAN/.test(text)||text==='P')return 'PUTRI';if(/PUTRA|LAKI/.test(text)||text==='L')return 'PUTRA'}return ''}
  function inScope(r,scope,related){return scope==='ALL'||unit(r)===scope||(!unit(r)&&related&&unit(related)===scope)}
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return {rows,identity,name,date,unit,inScope,esc};
});
