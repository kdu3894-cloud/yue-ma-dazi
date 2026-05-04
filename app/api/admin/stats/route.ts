import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const [[{ userCount }]] = await pool.query('SELECT COUNT(*) as userCount FROM users') as any;
  const [[{ gameCount }]] = await pool.query('SELECT COUNT(*) as gameCount FROM games') as any;
  const [[{ openCount }]] = await pool.query("SELECT COUNT(*) as openCount FROM games WHERE status = 'open'") as any;
  const [[{ reviewCount }]] = await pool.query('SELECT COUNT(*) as reviewCount FROM reviews') as any;
  const [[{ bannedCount }]] = await pool.query("SELECT COUNT(*) as bannedCount FROM users WHERE status = 'banned'") as any;
  const [[{ venueCount }]] = await pool.query('SELECT COUNT(*) as venueCount FROM venues') as any;

  return NextResponse.json({
    userCount, gameCount, openCount, reviewCount, bannedCount, venueCount,
  });
}
