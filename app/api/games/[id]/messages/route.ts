import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { id } = await params;
  const gameId = parseInt(id);

  const [participants] = await pool.query(
    'SELECT 1 FROM game_players WHERE game_id = ? AND user_id = ?',
    [gameId, session.id]
  );
  if ((participants as any[]).length === 0) {
    return NextResponse.json({ error: '仅参与者可查看消息' }, { status: 403 });
  }

  const [rows] = await pool.query(
    `SELECT m.id, m.game_id, m.user_id, m.content, m.created_at, u.full_name
     FROM messages m
     LEFT JOIN users u ON m.user_id = u.id
     WHERE m.game_id = ?
     ORDER BY m.created_at ASC
     LIMIT 200`,
    [gameId]
  );

  const messages = (rows as any[]).map(row => ({
    id: row.id,
    game_id: row.game_id,
    user_id: row.user_id,
    content: row.content,
    created_at: row.created_at,
    sender: { full_name: row.full_name },
  }));

  return NextResponse.json(messages);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { id } = await params;
  const gameId = parseInt(id);

  const [participants] = await pool.query(
    'SELECT 1 FROM game_players WHERE game_id = ? AND user_id = ?',
    [gameId, session.id]
  );
  if ((participants as any[]).length === 0) {
    return NextResponse.json({ error: '仅参与者可发消息' }, { status: 403 });
  }

  let body: { content?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '无效的请求' }, { status: 400 });
  }

  if (!body.content || !body.content.trim()) {
    return NextResponse.json({ error: '消息不能为空' }, { status: 400 });
  }

  const content = body.content.trim();
  if (content.length > 500) {
    return NextResponse.json({ error: '消息不能超过500字' }, { status: 400 });
  }

  await pool.query(
    'INSERT INTO messages (game_id, user_id, content) VALUES (?, ?, ?)',
    [gameId, session.id, content]
  );

  return NextResponse.json({ ok: true });
}
