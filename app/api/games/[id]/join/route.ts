import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { id } = await params;
  const gameId = parseInt(id);

  const [users] = await pool.query('SELECT status FROM users WHERE id = ?', [session.id]);
  const u = (users as any[])[0];
  if (u?.status === 'banned') {
    return NextResponse.json({ error: '您的账号已被封禁，无法参与约局' }, { status: 403 });
  }
  if (u?.status === 'temp_restricted') {
    return NextResponse.json({ error: '您的账号已被限制，待管理员审核评价后方可参与约局' }, { status: 403 });
  }

  try {
    await pool.query(
      'INSERT INTO game_players (game_id, user_id) VALUES (?, ?)',
      [gameId, session.id]
    );
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: '已加入此局' }, { status: 409 });
    }
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
