'use client';
import { useState } from 'react';

export default function Masuk() {
  const [pesan, setPesan] = useState('');
  const [sibuk, setSibuk] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setSibuk(true);
    setPesan('');
    try {
      const r = await fetch('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: new FormData(e.target).get('password') }),
      });
      if (r.ok) return location.reload();
      setPesan((await r.json()).pesan);
    } catch {
      setPesan('Tidak ada koneksi internet.');
    }
    setSibuk(false);
  }

  return (
    <main className="layar masuk">
      <h1>AC Kantor</h1>
      <form onSubmit={kirim}>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
        <p className="galat" role="alert">{pesan}</p>
        <button disabled={sibuk}>{sibuk ? 'Memeriksa…' : 'Masuk'}</button>
      </form>
    </main>
  );
}
