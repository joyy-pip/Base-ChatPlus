export function verdict(r) {
  if (r.status !== 'done' || !r.total) return { level: 'wait', title: 'Belum ada hasil', note: 'Tautan sedang dianalisis. Periksa lagi sebentar lagi.' };
  if (r.malicious) return { level: 'bad', title: 'Berbahaya, jangan dibuka', note: `${r.malicious} mesin pemindai menandai tautan ini.` };
  if (r.suspicious) return { level: 'warn', title: 'Mencurigakan, hati-hati', note: `${r.suspicious} mesin pemindai menilai mencurigakan.` };
  return { level: 'ok', title: 'Tidak terdeteksi berbahaya', note: 'Ini bukan jaminan tautan pasti aman.' };
}
