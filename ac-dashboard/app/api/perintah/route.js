import { sudahMasuk } from '@/lib/auth';
import { tulis } from '@/lib/blynk';
import { TARGET_MAKS, TARGET_MIN } from '@/lib/jadwal';
import { NextResponse } from 'next/server';

const PIN = { ac: ['v2', 0, 1], target: ['v3', TARGET_MIN, TARGET_MAKS], lembur: ['v6', 0, 1], jadwal: ['v7', 0, 1] };

export async function POST(req) {
  if (!(await sudahMasuk())) return NextResponse.json({ pesan: 'Silakan masuk lagi.' }, { status: 401 });
  const { nama, nilai } = await req.json().catch(() => ({}));
  const aturan = Object.hasOwn(PIN, nama ?? '') ? PIN[nama] : null;
  if (!aturan || !Number.isInteger(nilai) || nilai < aturan[1] || nilai > aturan[2]) {
    return NextResponse.json({ pesan: 'Perintah tidak dikenal.' }, { status: 400 });
  }
  try {
    await tulis(aturan[0], nilai);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ pesan: e.name === 'TimeoutError' ? 'Blynk tidak menjawab.' : e.message }, { status: 502 });
  }
}
