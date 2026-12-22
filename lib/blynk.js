// Token hanya dipakai di server, tidak pernah dikirim ke browser.
function alamat(jalur, param = {}) {
  const s = (process.env.BLYNK_SERVER || 'blynk.cloud').trim().replace(/\/+$/, '');
  const url = new URL(`${s.startsWith('http') ? s : `https://${s}`}/external/api/${jalur}`);
  url.searchParams.set('token', process.env.BLYNK_TOKEN.trim());
  for (const [k, v] of Object.entries(param)) url.searchParams.set(k, v);
  return url;
}

async function panggil(jalur, param) {
  const r = await fetch(alamat(jalur, param), { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  const teks = await r.text();
  if (!r.ok) {
    let pesan = `Blynk menjawab ${r.status}`;
    try { pesan = JSON.parse(teks).error.message; } catch {}
    throw new Error(
      pesan === 'Invalid token.' ? 'Token Blynk ditolak. Periksa BLYNK_TOKEN dan BLYNK_SERVER di Vercel.' : pesan
    );
  }
  return teks;
}

const angka = (v) => (v === undefined || v === null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));

let simpanan = null; // hemat kuota pesan bila beberapa HP membuka bersamaan

export async function bacaData(segar) {
  if (!segar && simpanan && Date.now() - simpanan.pada < 5000) return simpanan.data;
  const [semua, online] = await Promise.all([panggil('getAll'), panggil('isHardwareConnected')]);
  const d = JSON.parse(semua);
  const status = String(d.v5 ?? '');
  const sensorRusak = status.includes('Sensor');
  const data = {
    online: online.trim() === 'true',
    suhu: sensorRusak ? null : angka(d.v0),
    lembap: sensorRusak ? null : angka(d.v1),
    ac: angka(d.v2) === 1,
    target: angka(d.v3) ?? 24,
    setelan: angka(d.v4),
    status,
    lembur: angka(d.v6) === 1,
    jadwal: angka(d.v7) === 1,
  };
  simpanan = { pada: Date.now(), data };
  return data;
}

export async function tulis(pin, nilai) {
  await panggil('update', { [pin]: String(nilai) });
  simpanan = null;
}
