'use client';
import { useRef, useState } from 'react';
import { TARGET_MAKS, TARGET_MIN } from '@/lib/jadwal';

const DARI = 16, SAMPAI = 34, AWAL = 135, BUSUR = 270, R = 138, P = 170, N = 90;
const batas = (v, a, b) => Math.min(b, Math.max(a, v));
const sudut = (t) => AWAL + ((batas(t, DARI, SAMPAI) - DARI) / (SAMPAI - DARI)) * BUSUR;
const titik = (der, r) => {
  const a = (der * Math.PI) / 180;
  return [+(P + r * Math.cos(a)).toFixed(2), +(P + r * Math.sin(a)).toFixed(2)];
};
const koma = (v) => v.toFixed(1).replace('.', ',');

export default function Dial({ suhu, target, terkunci, onTarget }) {
  const svg = useRef(null);
  const [geser, setGeser] = useState(null);
  const t = geser ?? target;

  const dariJari = (e) => {
    const k = svg.current.getBoundingClientRect();
    let a = (Math.atan2(e.clientY - k.top - k.height / 2, e.clientX - k.left - k.width / 2) * 180) / Math.PI;
    a = (a - AWAL + 720) % 360;
    if (a > BUSUR) a = a > BUSUR + 45 ? 0 : BUSUR; // celah di bawah
    return batas(Math.round(DARI + (a / BUSUR) * (SAMPAI - DARI)), TARGET_MIN, TARGET_MAKS);
  };
  const ubah = (v) => {
    const b = batas(v, TARGET_MIN, TARGET_MAKS);
    if (b !== target && !terkunci) onTarget(b);
  };
  const lepas = () => {
    if (geser !== null) ubah(geser);
    setGeser(null);
  };

  const beda = suhu === null ? null : suhu - t;
  const kalimat =
    beda === null ? 'Sensor belum terbaca'
    : Math.abs(beda) <= 0.7 ? 'Sesuai target'
    : `${koma(Math.abs(beda))}° ${beda > 0 ? 'di atas' : 'di bawah'} target`;

  const bawah = suhu === null ? 0 : Math.min(suhu, t), atas = suhu === null ? 0 : Math.max(suhu, t);
  const [kx, ky] = titik(sudut(t), R);
  const [ax, ay] = titik(AWAL, R), [bx, by] = titik(AWAL + BUSUR, R);

  return (
    <section className="dial" aria-label="Suhu">
      <svg ref={svg} viewBox="0 0 340 340">
        {Array.from({ length: N + 1 }, (_, i) => {
          const nilai = DARI + (i / N) * (SAMPAI - DARI);
          const der = AWAL + (i / N) * BUSUR;
          const isi = nilai >= bawah - 0.05 && nilai <= atas + 0.05;
          const [x1, y1] = titik(der, R - 9), [x2, y2] = titik(der, R + 9);
          return <line key={i} className={isi ? 'tik isi' : 'tik'} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
        {[20, 25, 30].map((v) => {
          const [x, y] = titik(sudut(v), R + 24);
          return <text key={v} x={x} y={y}>{v}</text>;
        })}
        {suhu !== null && (() => {
          const [x1, y1] = titik(sudut(suhu), R - 17), [x2, y2] = titik(sudut(suhu), R + 13);
          return <line className="kini" x1={x1} y1={y1} x2={x2} y2={y2} />;
        })()}
        <path
          className="sentuh"
          d={`M${ax} ${ay}A${R} ${R} 0 1 1 ${bx} ${by}`}
          onPointerDown={(e) => {
            if (terkunci) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setGeser(dariJari(e));
          }}
          onPointerMove={(e) => geser !== null && setGeser(dariJari(e))}
          onPointerUp={lepas}
          onPointerCancel={() => setGeser(null)}
        />
        {!terkunci && (
          <g className={geser !== null ? 'kenop aktif' : 'kenop'}>
            <circle className="cincin" cx={kx} cy={ky} r="20" />
            <circle cx={kx} cy={ky} r="13" />
          </g>
        )}
      </svg>

      <div className="tengah">
        <p className="label">Suhu ruangan</p>
        <p className="angka">{suhu === null ? '–' : <>{Math.floor(+suhu.toFixed(1))}<small>,{suhu.toFixed(1).split('.')[1]}°</small></>}</p>
        <p className="kalimat">{kalimat}</p>
      </div>

      <div className="atur" role="group" aria-label="Suhu target">
        <button aria-label="Turunkan target" disabled={terkunci || t <= TARGET_MIN} onClick={() => ubah(t - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
        </button>
        <p aria-live="polite"><small>Target</small>{t}°</p>
        <button aria-label="Naikkan target" disabled={terkunci || t >= TARGET_MAKS} onClick={() => ubah(t + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" /></svg>
        </button>
      </div>
    </section>
  );
}
