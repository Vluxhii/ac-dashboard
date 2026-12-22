'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { JADWAL } from '@/lib/jadwal';
import Hari, { jamTeks, sekarang } from './Hari';
import Dial from './Dial';

const JEDA_AKTIF = 15000, JEDA_DIAM = 60000, BATAS_DIAM = 120000;

// Cahaya layar mengikuti jarak suhu ruangan dari target.
const TITIK = [[-3, [92, 156, 255]], [0.7, [64, 214, 200]], [3, [255, 196, 92]], [6, [255, 112, 84]]];
function cahaya(d) {
  if (d.suhu === null || !d.online) return 'rgb(134, 150, 178)';
  const b = Math.min(6, Math.max(-3, d.suhu - d.target));
  const i = Math.max(1, TITIK.findIndex(([v]) => b <= v));
  const [a, A] = TITIK[i - 1], [z, Z] = TITIK[i];
  const k = Math.max(0, (b - a) / (z - a));
  return `rgb(${A.map((v, n) => Math.round(v + (Z[n] - v) * k)).join(', ')})`;
}

function masalah(d) {
  if (!d.online) return 'ESP32 tidak terhubung. Periksa listrik dan WiFi-nya; angka ini mungkin sudah lama.';
  if (d.status.includes('belum dipilih')) return 'Merek AC belum dipilih, jadi perintah belum sampai ke AC.';
  if (d.status.includes('Sensor')) return 'Sensor suhu tidak terbaca. Periksa kabelnya.';
  if (d.status.includes('tidak mendingin')) return 'AC menyala tetapi ruangan tidak mendingin. Periksa AC dan arah LED IR.';
  if (d.status.includes('Menunggu')) return 'ESP32 sedang mengambil jam dari internet. Jadwal belum berjalan.';
  return '';
}

const GAMBAR = {
  daya: 'M12 3v8M6.6 6.8a8 8 0 1 0 10.8 0',
  bulan: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
  jam: 'M12 7v5l3.2 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z',
};
const Ikon = ({ nama }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={GAMBAR[nama]} /></svg>;

function Petak({ judul, ket, ikon, nyala, terkunci, onUbah }) {
  return (
    <button className="kaca petak" role="switch" aria-checked={nyala} disabled={terkunci} onClick={() => onUbah(!nyala)}>
      <span className="atas"><Ikon nama={ikon} /><i aria-hidden="true" /></span>
      <b>{judul}</b>
      <small>{ket}</small>
    </button>
  );
}

export default function Dashboard() {
  const [server, setServer] = useState(null);
  const [tunda, setTunda] = useState({}); // perintah yang belum dikonfirmasi alat
  const [galat, setGalat] = useState('');
  const [waktu, setWaktu] = useState(null);
  const sentuh = useRef(0);
  const urut = useRef(0);
  const susulan = useRef({}); // pengecekan ulang per perintah
  const kirimTarget = useRef(null);

  const muat = useCallback(async (segar) => {
    const no = ++urut.current;
    try {
      const r = await fetch(`/api/data${segar ? '?segar=1' : ''}`, { cache: 'no-store' });
      if (r.status === 401) return location.reload();
      const isi = await r.json();
      if (no !== urut.current) return; // sudah ada permintaan yang lebih baru
      if (!r.ok) return setGalat(isi.pesan);
      setServer(isi);
      setGalat('');
    } catch {
      if (no === urut.current) setGalat('Tidak ada koneksi internet.');
    }
  }, []);

  // Muat berkala hanya saat layar terbuka, lebih jarang bila tidak disentuh, agar hemat kuota Blynk.
  useEffect(() => {
    sentuh.current = Date.now();
    let terakhir = Date.now();
    muat();
    setWaktu(sekarang());
    const detak = setInterval(() => {
      if (document.hidden) return;
      setWaktu(sekarang());
      const jeda = Date.now() - sentuh.current > BATAS_DIAM ? JEDA_DIAM : JEDA_AKTIF;
      if (Date.now() - terakhir >= jeda) { terakhir = Date.now(); muat(); }
    }, 1000);
    const kembali = () => {
      if (document.hidden) return;
      sentuh.current = terakhir = Date.now();
      muat();
    };
    const tandai = () => { sentuh.current = Date.now(); };
    document.addEventListener('visibilitychange', kembali);
    addEventListener('pointerdown', tandai);
    return () => {
      clearInterval(detak);
      Object.values(susulan.current).forEach(clearTimeout);
      clearTimeout(kirimTarget.current);
      document.removeEventListener('visibilitychange', kembali);
      removeEventListener('pointerdown', tandai);
    };
  }, [muat]);

  async function perintah(nama, nilai) {
    setTunda((t) => ({ ...t, [nama]: nilai }));
    urut.current++; // abaikan jawaban lama yang masih di jalan
    const lepas = () => setTunda(({ [nama]: _, ...sisa }) => sisa);
    try {
      const r = await fetch('/api/perintah', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ nama, nilai: Number(nilai) }),
      });
      if (r.status === 401) return location.reload();
      if (!r.ok) throw new Error((await r.json()).pesan);
      setGalat('');
      clearTimeout(susulan.current[nama]);
      susulan.current[nama] = setTimeout(async () => { await muat(true); lepas(); }, 2500); // ESP32 sudah menjawab
    } catch (e) {
      lepas();
      setGalat(e instanceof TypeError ? 'Tidak ada koneksi internet.' : e.message);
    }
  }

  // Tunggu sebentar supaya beberapa ketukan + / - menjadi satu perintah saja.
  function aturTarget(v) {
    setTunda((t) => ({ ...t, target: v }));
    clearTimeout(susulan.current.target);
    clearTimeout(kirimTarget.current);
    kirimTarget.current = setTimeout(() => perintah('target', v), 800);
  }

  if (!server || !waktu) {
    return (
      <main className="layar memuat">
        <h1>AC Kantor</h1>
        <p role="status">{galat || 'Mengambil data dari Blynk…'}</p>
        {galat && <button onClick={() => muat(true)}>Coba lagi</button>}
      </main>
    );
  }

  const d = { ...server, ...tunda };
  const kunci = !d.online;
  const peringatan = galat || masalah(d);

  return (
    <main className="layar" style={{ '--cahaya': cahaya(d) }}>
      <header>
        <h1>AC Kantor</h1>
        <span className={d.online ? 'sambung' : 'sambung putus'}>{d.online ? 'Terhubung' : 'Terputus'}</span>
      </header>
      {peringatan && <p className="peringatan" role="status">{peringatan}</p>}

      <Dial suhu={d.suhu} target={d.target} terkunci={kunci} onTarget={aturTarget} />

      <section className="kaca daya" data-nyala={d.ac}>
        <div>
          <h2>{d.ac ? 'AC menyala' : 'AC mati'}</h2>
          <p>
            {d.ac && d.setelan ? `Remote ${d.setelan}°` : d.status.includes('manual') ? d.status : 'Menunggu jadwal'}
            {d.lembap !== null && <span>Kelembapan {Math.round(d.lembap)}%</span>}
          </p>
        </div>
        <button aria-label={d.ac ? 'Matikan AC' : 'Nyalakan AC'} disabled={kunci} onClick={() => perintah('ac', !d.ac)}>
          <Ikon nama="daya" />
        </button>
      </section>

      <div className="dua">
        <Petak judul="Lembur" ket={`Sampai ${jamTeks(JADWAL.lembur)}`} ikon="bulan" nyala={d.lembur}
          terkunci={kunci} onUbah={(v) => perintah('lembur', v)} />
        <Petak judul="Jadwal" ket="Senin–Jumat" ikon="jam" nyala={d.jadwal}
          terkunci={kunci} onUbah={(v) => perintah('jadwal', v)} />
      </div>

      <Hari jadwal={d.jadwal} lembur={d.lembur} waktu={waktu} />
    </main>
  );
}
