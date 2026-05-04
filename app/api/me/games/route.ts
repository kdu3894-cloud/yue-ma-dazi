import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const [created] = await pool.query(
    `SELECT g.*, v.name as venue_name, v.address as venue_address
     FROM games g
     LEFT JOIN venues v ON g.venue_id = v.id
     WHERE g.creator_id = ?
     ORDER BY g.created_at DESC
     LIMIT 50`,
    [session.id]
  );

  const [joined] = await pool.query(
    `SELECT g.*, v.name as venue_name, v.address as venue_address
     FROM games g
     LEFT JOIN venues v ON g.venue_id = v.id
     INNER JOIN game_players gp ON g.id = gp.game_id AND gp.user_id = ?
     WHERE g.creator_id != ?
     ORDER BY g.start_time DESC
     LIMIT 50`,
    [session.id, session.id]
  );

  const format = (rows: any[]) => rows.map((g: any) => ({
    id: g.id,
    creator_id: g.creator_id,
    venue_id: g.venue_id,
    title: g.title,
    play_type: g.play_type,
    start_time: g.start_time,
    duration: g.duration,
    max_players: g.max_players,
    smoke_policy: g.smoke_policy,
    status: g.status,
    notes: g.notes,
    created_at: g.created_at,
    venue: g.venue_name ? { id: g.venue_id, name: g.venue_name, address: g.venue_address } : null,
  }));

  return NextResponse.json({
    created: format(created as any[]),
    joined: format(joined as any[]),
  });
}
