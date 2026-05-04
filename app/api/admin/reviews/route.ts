import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const [rows] = await pool.query(
    `SELECT r.id, r.game_id, r.reviewer_id, r.target_id, r.punctuality_rating, r.is_escape,
            r.behavior_tags, r.comment, r.created_at,
            rv.full_name as reviewer_name,
            tg.full_name as target_name,
            tg.username as target_phone,
            tg.status as target_status,
            tg.credit_score as target_credit
     FROM reviews r
     LEFT JOIN users rv ON r.reviewer_id = rv.id
     LEFT JOIN users tg ON r.target_id = tg.id
     ORDER BY r.created_at DESC
     LIMIT 200`
  );

  const reviews = (rows as any[]).map(row => ({
    id: row.id,
    game_id: row.game_id,
    reviewer_id: row.reviewer_id,
    target_id: row.target_id,
    punctuality_rating: row.punctuality_rating,
    is_escape: !!row.is_escape,
    behavior_tags: (() => { try { return JSON.parse(row.behavior_tags || '[]'); } catch { return []; } })(),
    comment: row.comment,
    created_at: row.created_at,
    reviewer: { full_name: row.reviewer_name },
    target: {
      full_name: row.target_name,
      phone: row.target_phone,
      status: row.target_status,
      credit_score: row.target_credit,
    },
  }));

  return NextResponse.json(reviews);
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const body = await request.json();
  const { targetId, action } = body;

  if (!targetId || !['approve_ban', 'reject_restore'].includes(action)) {
    return NextResponse.json({ error: '参数错误' }, { status: 400 });
  }

  if (action === 'approve_ban') {
    // 查找该用户最近的被标记评价，计算扣分
    const [flagged] = await pool.query(
      `SELECT is_escape, punctuality_rating FROM reviews
       WHERE target_id = ? AND (is_escape = 1 OR punctuality_rating <= 2)
       ORDER BY created_at DESC LIMIT 1`,
      [targetId]
    );
    const f = (flagged as any[])[0];
    let penalty = 0;
    if (f) {
      if (f.is_escape) {
        penalty = -20;
      } else if (f.punctuality_rating) {
        const map: Record<number, number> = { 1: -10, 2: -5 };
        penalty = map[f.punctuality_rating] || 0;
      }
    }

    await pool.query(
      'UPDATE users SET status = ?, ban_reason = ?, credit_score = GREATEST(0, credit_score + ?) WHERE id = ?',
      ['banned', '管理员审核确认封禁', penalty, targetId]
    );
  } else if (action === 'reject_restore') {
    await pool.query(
      "UPDATE users SET status = 'active', ban_reason = NULL WHERE id = ?",
      [targetId]
    );
  }

  return NextResponse.json({ ok: true });
}
