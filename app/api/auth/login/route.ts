import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyPassword, signToken, setAuthCookie } from '@/lib/auth';

export async function POST(request: Request) {
  const { username, password } = await request.json();
  if (!username || !password) {
    return NextResponse.json({ error: '请输入账号名和密码' }, { status: 400 });
  }

  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id, username, password_hash, role, status, full_name FROM users WHERE username = ?', [username]);
    const users = rows as any[];
    if (users.length === 0) {
      return NextResponse.json({ error: '账号名或密码错误' }, { status: 401 });
    }

    const user = users[0];
    if (user.status === 'banned') {
      return NextResponse.json({ error: '该账号已被封禁，无法登录' }, { status: 403 });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: '账号名或密码错误' }, { status: 401 });
    }

    // 没有昵称则自动生成
    let full_name = user.full_name;
    let newNickname = null;
    if (!full_name) {
      newNickname = '麻友' + Math.random().toString().slice(2, 6);
      await conn.query('UPDATE users SET full_name = ? WHERE id = ?', [newNickname, user.id]);
      full_name = newNickname;
    }

    const token = await signToken({ id: user.id, username: user.username, role: user.role || 'user' });
    await setAuthCookie(token);

    return NextResponse.json({
      id: user.id, username: user.username, role: user.role || 'user',
      status: user.status, full_name,
      ...(newNickname ? { new_nickname: newNickname } : {}),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  } finally {
    conn.release();
  }
}
