import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json(null, { status: 401 });

  const [rows] = await pool.query(
    'SELECT id, username, full_name, role, credit_score, punctuality_avg, status, behavior_tags, lat, lng, created_at FROM users WHERE id = ?',
    [session.id]
  );
  const users = rows as any[];
  if (users.length === 0) return NextResponse.json(null, { status: 401 });

  return NextResponse.json(users[0]);
}
