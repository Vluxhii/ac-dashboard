import { COOKIE, buatSesi, cocok, siap } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(req) {
  if (!siap()) {
    return NextResponse.json(
      { pesan: 'BLYNK_TOKEN atau DASH_PASSWORD (minimal 8 karakter) belum diisi di Vercel.' },
      { status: 500 }
    );
  }
  const { password } = await req.json().catch(() => ({}));
  if (!password || !cocok(password, process.env.DASH_PASSWORD)) {
    await new Promise((r) => setTimeout(r, 1000)); // memperlambat tebak-tebakan
    return NextResponse.json({ pesan: 'Password salah. Coba lagi.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, buatSesi(), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
