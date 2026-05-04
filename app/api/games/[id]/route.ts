import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gameId = parseInt(id);

  const [games] = await pool.query(
    `SELECT g.*, v.name as venue_name, v.address as venue_address, v.lat as venue_lat, v.lng as venue_lng,
            u.full_name as creator_name
     FROM games g
     LEFT JOIN venues v ON g.venue_id = v.id
     LEFT JOIN users u ON g.creator_id = u.id
     WHERE g.id = ?`,
    [gameId]
  );
  const rows = games as any[];
  if (rows.length === 0) {
    return NextResponse.json({ error: '约局不存在' }, { status: 404 });
  }

  const g = rows[0];

  const [players] = await pool.query(
    `SELECT gp.id, gp.game_id, gp.user_id, gp.state, u.full_name, u.username
     FROM game_players gp
     LEFT JOIN users u ON gp.user_id = u.id
     WHERE gp.game_id = ?`,
    [gameId]
  );

  const game = {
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
    venue: g.venue_name ? {
      id: g.venue_id,
      name: g.venue_name,
      address: g.venue_address,
      lat: g.venue_lat,
      lng: g.venue_lng,
    } : null,
    creator: { full_name: g.creator_name },
    players: (players as any[]).map((p: any) => ({
      id: p.id,
      game_id: p.game_id,
      user_id: p.user_id,
      state: p.state,
      profile: { full_name: p.full_name, username: p.username },
    })),
  };

  return NextResponse.json(game);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { id } = await params;
  const gameId = parseInt(id);
  const body = await request.json();

  const [games] = await pool.query('SELECT creator_id FROM games WHERE id = ?', [gameId]);
  const rows = games as any[];
  if (rows.length === 0) {
    return NextResponse.json({ error: '约局不存在' }, { status: 404 });
  }

  if (rows[0].creator_id !== session.id && session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  if (body.status) {
    await pool.query('UPDATE games SET status = ? WHERE id = ?', [body.status, gameId]);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: '无权限' }, { status: 403 });

  const { id } = await params;
  const gameId = parseInt(id);
  await pool.query('DELETE FROM games WHERE id = ?', [gameId]);

  return NextResponse.json({ ok: true });
}
