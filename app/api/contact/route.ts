import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { phone, wechat, address, note } = await request.json();
    if (!phone || !/^1\d{10}$/.test(phone.trim())) {
      return NextResponse.json({ error: '请输入正确的手机号' }, { status: 400 });
    }

    await pool.query(
      'INSERT INTO contact_requests (phone, wechat, address, note) VALUES (?, ?, ?, ?)',
      [phone.trim(), (wechat || '').trim(), (address || '').trim(), (note || '').trim()]
    );

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || '提交失败' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') || '';

  let query = 'SELECT * FROM contact_requests';
  const params: any[] = [];
  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }
  query += ' ORDER BY created_at DESC LIMIT 100';

  const [rows] = await pool.query(query, params);
  return NextResponse.json(rows);
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id, status } = await request.json();
  if (!id || !['contacted', 'registered', 'ignored'].includes(status)) {
    return NextResponse.json({ error: '参数错误' }, { status: 400 });
  }

  await pool.query('UPDATE contact_requests SET status = ? WHERE id = ?', [status, id]);
  return NextResponse.json({ ok: true });
}
