'use client';

import { useEffect, useState } from 'react';

export default function AdminGames() {
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { loadGames(); }, []);

  const loadGames = async () => {
    const r = await fetch('/api/admin/games');
    if (r.ok) setGames(await r.json());
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除此约局？此操作不可撤销。')) return;
    const r = await fetch('/api/admin/games', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: id }),
    });
    if (r.ok) {
      setMsg('已删除');
      loadGames();
      setTimeout(() => setMsg(''), 2000);
    }
  };

  const handleToggleStatus = async (id: number, status: string) => {
    const newStatus = status === 'open' ? 'cancelled' : 'open';
    const r = await fetch('/api/admin/games', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: id, status: newStatus }),
    });
    if (r.ok) {
      setMsg('状态已更新');
      loadGames();
      setTimeout(() => setMsg(''), 2000);
    }
  };

  const filtered = games.filter((g: any) => {
    const q = search.toLowerCase();
    return (
      (g.title || '').toLowerCase().includes(q) ||
      (g.play_type || '').toLowerCase().includes(q) ||
      (g.venue?.name || '').toLowerCase().includes(q) ||
      (g.creator?.full_name || '').toLowerCase().includes(q)
    );
  });

  if (loading) return <div className="text-center py-10 text-gray-400">加载中...</div>;

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">🎲 约局管理</h2>

      {msg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
          {msg}
        </div>
      )}

      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="搜索标题、玩法、场馆、发起人..."
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs">标题/玩法</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">场馆</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">发起人</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">状态</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((g: any) => (
                <tr key={g.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-gray-900">{g.title || g.play_type || '-'}</p>
                    <p className="text-xs text-gray-400 sm:hidden">{g.venue?.name}</p>
                  </td>
                  <td className="px-3 py-2.5 text-gray-500 hidden sm:table-cell">{g.venue?.name || '-'}</td>
                  <td className="px-3 py-2.5 text-gray-500 hidden sm:table-cell">{g.creator?.full_name || '-'}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      g.status === 'open' ? 'bg-emerald-100 text-emerald-700' :
                      g.status === 'full' ? 'bg-blue-100 text-blue-700' :
                      g.status === 'finished' ? 'bg-gray-100 text-gray-500' :
                      'bg-red-100 text-red-600'
                    }`}>
                      {g.status === 'open' ? '招募中' :
                       g.status === 'full' ? '已满' :
                       g.status === 'finished' ? '已结束' : g.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1 justify-center flex-wrap">
                      <button
                        onClick={() => handleToggleStatus(g.id, g.status)}
                        className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                      >
                        {g.status === 'open' ? '关闭' : '开放'}
                      </button>
                      <button
                        onClick={() => handleDelete(g.id)}
                        className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
