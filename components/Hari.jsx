'use client';
import { JADWAL, ZONA } from '@/lib/jadwal';

const DARI = 5, SAMPAI = 21;
const x = (jam) => `${((Math.min(SAMPAI, Math.max(DARI, jam)) - DARI) / (SAMPAI - DARI)) * 100}%`;
const lebar = (a, b) => `${((b - a) / (SAMPAI - DARI)) * 100}%`;
export const jamTeks = (j) => `${String(j).padStart(2, '0')}.00`;

export function sekarang() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: ZONA, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map((b) => [b.type, b.value])
  );
  return {
    jam: Number(p.hour) + Number(p.minute) / 60,
    kerja: JADWAL.hariKerja.includes(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday)),
  };
}

// Garis waktu hari ini: jam kerja, lembur, dan posisi sekarang.
export default function Hari({ jadwal, lembur, waktu }) {
  const aktif = jadwal && waktu.kerja;
  const akhir = lembur ? JADWAL.lembur : JADWAL.mati;
  const teks = !jadwal ? 'Jadwal otomatis nonaktif'
    : !waktu.kerja ? 'Akhir pekan, jadwal tidak berjalan'
    : `Jadwal hari ini ${jamTeks(JADWAL.nyala)} sampai ${jamTeks(akhir)}`;
  return (
    <div className={aktif ? 'kaca hari' : 'kaca hari redup'}>
      <p>{teks}</p>
      <div className="jalur" aria-hidden="true">
        <i className="kerja" style={{ left: x(JADWAL.nyala), width: lebar(JADWAL.nyala, akhir) }} />
        <i className="jarum" style={{ left: x(waktu.jam) }} />
      </div>
      <div className="jamjam" aria-hidden="true">
        <span style={{ left: x(JADWAL.nyala) }}>{jamTeks(JADWAL.nyala)}</span>
        <span style={{ left: x(akhir) }}>{jamTeks(akhir)}</span>
      </div>
    </div>
  );
}
