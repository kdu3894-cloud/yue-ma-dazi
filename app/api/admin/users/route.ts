import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession, hashPassword } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const [rows] = await pool.query(
    'SELECT id, username, full_name, id_card, credit_score, punctuality_avg, status, role, behavior_tags, ban_reason, lat, lng, created_at FROM users ORDER BY created_at DESC LIMIT 100'
  );

  return NextResponse.json(rows);
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const body = await request.json();
  const { userId, action } = body;

  switch (action) {
    case 'ban':
      await pool.query("UPDATE users SET status = 'banned', ban_reason = '管理员封禁' WHERE id = ?", [userId]);
      break;
    case 'unban':
      await pool.query("UPDATE users SET status = 'active', ban_reason = NULL WHERE id = ?", [userId]);
      break;
    case 'set_admin':
      await pool.query("UPDATE users SET role = 'admin' WHERE id = ?", [userId]);
      break;
    case 'remove_admin':
      await pool.query("UPDATE users SET role = 'user' WHERE id = ?", [userId]);
      break;
    case 'update':
      if (body.password && body.password.trim()) {
        const hash = await hashPassword(body.password.trim());
        await pool.query(
          'UPDATE users SET username = ?, full_name = ?, id_card = ?, credit_score = ?, password_hash = ? WHERE id = ?',
          [body.username, body.full_name || '', body.id_card || '', body.credit_score ?? 100, hash, userId]
        );
      } else {
        await pool.query(
          'UPDATE users SET username = ?, full_name = ?, id_card = ?, credit_score = ? WHERE id = ?',
          [body.username, body.full_name || '', body.id_card || '', body.credit_score ?? 100, userId]
        );
      }
      break;
    default:
      return NextResponse.json({ error: '未知操作' }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
