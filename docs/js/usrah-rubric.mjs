export const rubric = {
  kamar: [
    ['Kebersihan Lantai', ['Sangat kotor', 'Sedikit berpasir', 'Bersih']],
    ['Kerapian Ranjang', ['Sangat berantakan', 'Sedikit berantakan', 'Rapi']],
    ['Kerapian Lemari', ['Sangat berantakan', 'Sedikit berantakan', 'Rapi']],
    ['Kebersihan teras', ['Sangat kotor', 'Sedikit berpasir', 'Bersih']],
    ['Kerapian Pakaian Bergantung', ['Sangat berantakan (sebagian besar bergantungan di ranjang)', 'Sedikit berantakan (sebagian kecil bergantungan di ranjang)', 'Rapi (memiliki tempat khusus dan tertata)']]
  ],
  piket: [['Area Piket', ['Sangat kotor (sebagian besar sampah, lumut, tanaman rusak)', 'Sedikit kotor (sebagian kecil sampah, lumut, tanaman rusak)', 'Bersih']]],
  kompak: [['Kekompakan', ['Sangat tidak kompak', 'Sedikit kompak', 'Kompak']]]
};
export function rubricScore(kind, choices) {
  if (!rubric[kind] || choices.length !== rubric[kind].length || !choices.every(n => Number.isInteger(n) && n >= 1 && n <= 3)) throw new Error('Pilihan penilaian belum lengkap.');
  return Math.round(choices.reduce((a,b) => a+b, 0) / (choices.length * 3) * 100);
}
