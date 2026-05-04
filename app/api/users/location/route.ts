import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const body = await request.json();

  if (body.lat != null && body.lng != null) {
    await pool.query('UPDATE users SET lat = ?, lng = ? WHERE id = ?', [body.lat, body.lng, session.id]);
  }

  if (body.full_name != null) {
    await pool.query('UPDATE users SET full_name = ? WHERE id = ?', [body.full_name.trim(), session.id]);
  }

  return NextResponse.json({ ok: true });
}
