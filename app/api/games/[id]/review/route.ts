import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { id } = await params;
  const gameId = parseInt(id);

  const [players] = await pool.query(
    `SELECT gp.id, gp.game_id, gp.user_id, gp.state, u.full_name, u.username
     FROM game_players gp
     LEFT JOIN users u ON gp.user_id = u.id
     WHERE gp.game_id = ? AND gp.user_id != ?`,
    [gameId, session.id]
  );

  return NextResponse.json(players);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { id } = await params;
  const gameId = parseInt(id);
  const body = await request.json();
  const { target_id, punctuality_rating, is_escape, behavior_tags, comment } = body;

  if (!target_id) {
    return NextResponse.json({ error: '缺少评价对象' }, { status: 400 });
  }

  await pool.query(
    `INSERT INTO reviews (game_id, reviewer_id, target_id, punctuality_rating, is_escape, behavior_tags, comment)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [gameId, session.id, target_id, punctuality_rating || 5, is_escape ? 1 : 0,
     JSON.stringify(behavior_tags || []), comment || '']
  );

  // 重新计算目标用户的平均守时评分（评分始终即时更新）
  const [avgResult] = await pool.query(
    'SELECT AVG(punctuality_rating) as avg_rating FROM reviews WHERE target_id = ?',
    [target_id]
  );
  const newAvg = Math.round(((avgResult as any[])[0]?.avg_rating || 5) * 10) / 10;

  // 正面评价即时加分，负面评价不立即扣分（待管理员审核）
  let creditDelta = 0;
  if (!is_escape && punctuality_rating) {
    const map: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2 };
    creditDelta = map[punctuality_rating] || 0;
  }

  await pool.query(
    'UPDATE users SET punctuality_avg = ?, credit_score = GREATEST(0, credit_score + ?) WHERE id = ?',
    [newAvg, creditDelta, target_id]
  );

  // 逃局或评分 <= 2 时，自动限制目标用户（待管理员审核，扣分在后台确认后执行）
  if (is_escape || (punctuality_rating && punctuality_rating <= 2)) {
    const reason = is_escape ? '被举报逃局，待管理员审核' : `被差评（${punctuality_rating}分），待管理员审核`;
    await pool.query(
      "UPDATE users SET status = 'temp_restricted', ban_reason = ? WHERE id = ? AND status = 'active'",
      [reason, target_id]
    );
  }

  return NextResponse.json({ ok: true });
}
