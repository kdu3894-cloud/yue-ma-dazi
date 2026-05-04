import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const session = await getSession();
  if (!session || session.role !== 'admin') redirect('/');

  const [[{ userCount }]] = await pool.query('SELECT COUNT(*) as userCount FROM users') as any;
  const [[{ gameCount }]] = await pool.query('SELECT COUNT(*) as gameCount FROM games') as any;
  const [[{ openCount }]] = await pool.query("SELECT COUNT(*) as openCount FROM games WHERE status = 'open'") as any;
  const [[{ reviewCount }]] = await pool.query('SELECT COUNT(*) as reviewCount FROM reviews') as any;
  const [[{ bannedCount }]] = await pool.query("SELECT COUNT(*) as bannedCount FROM users WHERE status = 'banned'") as any;
  const [[{ venueCount }]] = await pool.query('SELECT COUNT(*) as venueCount FROM venues') as any;

  const stats = [
    { label: '用户总数', value: userCount || 0, color: 'bg-blue-50 text-blue-700' },
    { label: '约局总数', value: gameCount || 0, color: 'bg-emerald-50 text-emerald-700' },
    { label: '进行中', value: openCount || 0, color: 'bg-green-50 text-green-700' },
    { label: '评价总数', value: reviewCount || 0, color: 'bg-orange-50 text-orange-700' },
    { label: '封禁用户', value: bannedCount || 0, color: 'bg-red-50 text-red-700' },
    { label: '场馆数量', value: venueCount || 0, color: 'bg-purple-50 text-purple-700' },
  ];

  return (
    <div>
      <h2 className="text-lg font-bold mb-6">📊 平台概览</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {stats.map(s => (
          <div key={s.label} className={`rounded-xl p-4 sm:p-5 ${s.color}`}>
            <p className="text-2xl sm:text-3xl font-bold">{s.value}</p>
            <p className="text-xs sm:text-sm mt-1 opacity-70">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
