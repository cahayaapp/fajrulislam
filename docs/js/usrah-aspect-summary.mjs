export function aspectSummary(records) {
  const sums=Array.from({length:6},()=>Array(7).fill(0));
  const counts=Array.from({length:6},()=>Array(7).fill(0));
  for(const record of records){
    const offset={kamar:0,piket:5,kompak:6}[record.kriteria];
    const size=record.kriteria==='kamar'?5:1;
    if(offset===undefined||!Array.isArray(record.rubrik)||record.rubrik.length!==6)continue;
    if(!record.rubrik.every(row=>Array.isArray(row)&&row.length===size&&row.every(n=>Number.isInteger(n)&&n>=1&&n<=3)))continue;
    record.rubrik.forEach((row,i)=>row.forEach((n,j)=>{sums[i][offset+j]+=n;counts[i][offset+j]++;}));
  }
  return sums.map((row,i)=>{
    const aspects=row.map((n,j)=>counts[i][j]?n/counts[i][j]:null);
    return {aspects,total:aspects.every(n=>n!==null)?aspects.reduce((a,b)=>a+b,0):null};
  });
}
