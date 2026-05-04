import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  // 获取客户端 IP（国内服务器会过代理，取 x-forwarded-for 或 x-real-ip）
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0]?.trim() || realIp || '';

  const key = process.env.NEXT_PUBLIC_TENCENT_MAP_KEY || '';
  let lat: number | null = null;
  let lng: number | null = null;

  // 调用腾讯地图 IP 定位 API
  if (ip && ip !== '127.0.0.1' && ip !== '::1') {
    try {
      const url = `https://apis.map.qq.com/ws/location/v1/ip?ip=${ip}&key=${key}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === 0 && data.result?.location) {
        lat = data.result.location.lat;
        lng = data.result.location.lng;
      }
    } catch {
      // IP 定位失败，忽略
    }
  }

  // 如果 IP 定位失败，兜底成都
  if (lat == null) {
    lat = 30.5728;
    lng = 104.0668;
  }

  await pool.query('UPDATE users SET lat = ?, lng = ? WHERE id = ?', [lat, lng, session.id]);

  return NextResponse.json({ lat, lng, source: ip ? 'ip' : 'fallback' });
}
