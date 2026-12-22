import { sudahMasuk } from '@/lib/auth';
import { bacaData } from '@/lib/blynk';
import { NextResponse } from 'next/server';

export async function GET(req) {
  if (!(await sudahMasuk())) return NextResponse.json({ pesan: 'Silakan masuk lagi.' }, { status: 401 });
  try {
    return NextResponse.json(await bacaData(req.nextUrl.searchParams.has('segar')));
  } catch (e) {
    return NextResponse.json({ pesan: e.name === 'TimeoutError' ? 'Blynk tidak menjawab.' : e.message }, { status: 502 });
  }
}
