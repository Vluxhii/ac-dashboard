# Dashboard AC Kantor

Dashboard mobile (Next.js + React) untuk ESP32 AC lewat Blynk. Token Blynk hanya disimpan di server.

## Environment Variables

| Nama | Isi |
|---|---|
| `BLYNK_TOKEN` | Auth Token dari Device Info di Blynk |
| `DASH_PASSWORD` | Password masuk dashboard, minimal 8 karakter |
| `BLYNK_SERVER` | Alamat server sesuai region di pojok kanan bawah Blynk Console, misalnya `sgp1.blynk.cloud` |

## Coba di laptop

1. Salin `.env.example` menjadi `.env.local`, lalu isi.
2. `npm install`
3. `npm run dev`, lalu buka http://localhost:3000

## Mengubah jam

Jam sebenarnya diatur di kode ESP32. Setelah mengubahnya di sana, samakan `lib/jadwal.js` agar tampilannya cocok.
