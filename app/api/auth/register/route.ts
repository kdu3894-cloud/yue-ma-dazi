import { NextResponse } from 'next/server';
import crypto from 'crypto';
import pool from '@/lib/db';
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth';

export async function POST(request: Request) {
  const { username, password } = await request.json();
  if (!username || !/^1\d{10}$/.test(username)) {
    return NextResponse.json({ error: '请输入正确的手机号' }, { status: 400 });
  }
  if (!password || password.length < 1) {
    return NextResponse.json({ error: '请输入密码' }, { status: 400 });
  }

  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.query('SELECT id, status FROM users WHERE username = ?', [username]);
    const rows = existing as any[];
    if (rows.length > 0) {
      if (rows[0].status === 'banned') {
        return NextResponse.json({ error: '该手机号已被封禁，无法重新注册' }, { status: 403 });
      }
      return NextResponse.json({ error: '此账号名已被使用' }, { status: 409 });
    }

    const id = crypto.randomUUID();
    const hash = await hashPassword(password);

    await conn.query(
      'INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)',
      [id, username, hash, 'user']
    );

    const token = await signToken({ id, username, role: 'user' });
    await setAuthCookie(token);

    return NextResponse.json({ id, username, role: 'user' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  } finally {
    conn.release();
  }
}
