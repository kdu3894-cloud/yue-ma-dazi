import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const [rows] = await pool.query(
    `SELECT g.*, v.name as venue_name, u.full_name as creator_name
     FROM games g
     LEFT JOIN venues v ON g.venue_id = v.id
     LEFT JOIN users u ON g.creator_id = u.id
     ORDER BY g.created_at DESC
     LIMIT 100`
  );

  const games = (rows as any[]).map((g: any) => ({
    id: g.id,
    title: g.title,
    play_type: g.play_type,
    status: g.status,
    start_time: g.start_time,
    created_at: g.created_at,
    venue: { name: g.venue_name },
    creator: { full_name: g.creator_name },
  }));

  return NextResponse.json(games);
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { gameId, status } = await request.json();
  await pool.query('UPDATE games SET status = ? WHERE id = ?', [status, gameId]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { gameId } = await request.json();
  await pool.query('DELETE FROM games WHERE id = ?', [gameId]);
  return NextResponse.json({ ok: true });
}
