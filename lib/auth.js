import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'ac_sesi';

export function siap() {
  return Boolean(process.env.BLYNK_TOKEN) && (process.env.DASH_PASSWORD || '').length >= 8;
}

const hmac = (teks) =>
  createHmac('sha256', `${process.env.DASH_PASSWORD}|${process.env.BLYNK_TOKEN}`).update(teks).digest();

export const buatSesi = () => hmac('ac-dashboard-v1').toString('hex');
export const cocok = (a, b) => timingSafeEqual(hmac(String(a)), hmac(String(b)));

export async function sudahMasuk() {
  if (!siap()) return false;
  const nilai = (await cookies()).get(COOKIE)?.value;
  return Boolean(nilai) && cocok(nilai, buatSesi());
}
