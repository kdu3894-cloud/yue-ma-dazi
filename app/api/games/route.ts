import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  let userLat: number | null = null;
  let userLng: number | null = null;

  if (session) {
    const [rows] = await pool.query(
      'SELECT lat, lng FROM users WHERE id = ?',
      [session.id]
    );
    const u = (rows as any[])[0];
    if (u?.lat != null && u?.lng != null) {
      userLat = u.lat;
      userLng = u.lng;
    }
  }

  const [games] = await pool.query(
    `SELECT g.*, v.name as venue_name, v.address as venue_address, v.lat as venue_lat, v.lng as venue_lng,
            u.full_name as creator_name,
            COALESCE(gp.player_count, 0) as player_count
     FROM games g
     LEFT JOIN venues v ON g.venue_id = v.id
     LEFT JOIN users u ON g.creator_id = u.id
     LEFT JOIN (SELECT game_id, COUNT(*) as player_count FROM game_players GROUP BY game_id) gp ON g.id = gp.game_id
     WHERE g.status IN ('open', 'full')
     ORDER BY g.start_time ASC
     LIMIT 50`
  );

  const enriched = (games as any[]).map((g: any) => ({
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
    player_count: g.player_count,
  }));

  return NextResponse.json(enriched);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  // 检查用户状态
  const [users] = await pool.query('SELECT status FROM users WHERE id = ?', [session.id]);
  const u = (users as any[])[0];
  if (u?.status === 'banned') {
    return NextResponse.json({ error: '您的账号已被封禁，无法发起约局' }, { status: 403 });
  }
  if (u?.status === 'temp_restricted') {
    return NextResponse.json({ error: '您的账号已被限制，待管理员审核评价后方可发起约局' }, { status: 403 });
  }

  const body = await request.json();
  const { title, play_type, start_time, duration, max_players, smoke_policy, notes, venue } = body;

  if (!venue?.name || !start_time) {
    return NextResponse.json({ error: '场馆和时间不能为空' }, { status: 400 });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let venueId = venue.id;
    if (!venueId) {
      const [v] = await conn.query(
        'INSERT INTO venues (name, address, lat, lng) VALUES (?, ?, ?, ?)',
        [venue.name, venue.address || '', venue.lat || null, venue.lng || null]
      );
      venueId = (v as any).insertId;
    }

    const [g] = await conn.query(
      `INSERT INTO games (creator_id, venue_id, title, play_type, start_time, duration, max_players, smoke_policy, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [session.id, venueId, title || play_type || '麻将约局', play_type || '',
       (() => { const d = new Date(start_time); const pad = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`; })(),
       duration || '', max_players || 4, smoke_policy || 'no_limit', notes || '']
    );
    const gameId = (g as any).insertId;

    await conn.query(
      'INSERT INTO game_players (game_id, user_id) VALUES (?, ?)',
      [gameId, session.id]
    );

    await conn.commit();
    return NextResponse.json({ id: gameId });
  } catch (e: any) {
    await conn.rollback();
    return NextResponse.json({ error: e.message }, { status: 500 });
  } finally {
    conn.release();
  }
}
