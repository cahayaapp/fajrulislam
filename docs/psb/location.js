/* Keep the copy action independent of account authentication. */
document.querySelectorAll('.pondok-copy-address').forEach(button => {
  button.addEventListener('click', async () => {
    const panel = button.closest('.pondok-location');
    const address = panel.querySelector('address').innerText.replace(/\s+/g, ' ').trim();
    const status = panel.querySelector('.pondok-copy-status');
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = 'Alamat pondok berhasil disalin.';
    } catch {
      status.textContent = 'Belum bisa menyalin otomatis. Pilih teks alamat di atas untuk menyalinnya.';
    }
  });
});
