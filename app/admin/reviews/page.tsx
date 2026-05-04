'use client';

import { useEffect, useState } from 'react';

interface ReviewRow {
  id: number;
  game_id: number;
  reviewer_id: string;
  target_id: string;
  punctuality_rating: number;
  is_escape: boolean;
  behavior_tags: string[];
  comment: string;
  created_at: string;
  reviewer: { full_name: string };
  target: {
    full_name: string;
    phone: string;
    status: string;
    credit_score: number;
  };
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'flagged'>('flagged');
  const [msg, setMsg] = useState('');

  useEffect(() => { loadReviews(); }, []);

  const loadReviews = async () => {
    const r = await fetch('/api/admin/reviews');
    if (r.ok) setReviews(await r.json());
    setLoading(false);
  };

  const handleAction = async (targetId: string, action: 'approve_ban' | 'reject_restore') => {
    const r = await fetch('/api/admin/reviews', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId, action }),
    });
    if (r.ok) {
      setMsg(action === 'approve_ban' ? '已封禁' : '已恢复');
      loadReviews();
      setTimeout(() => setMsg(''), 2000);
    }
  };

  const displayed = filter === 'flagged'
    ? reviews.filter(r => r.is_escape || r.punctuality_rating <= 2)
    : reviews;

  if (loading) return <div className="text-center py-10 text-gray-400">加载中...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">⭐ 评价管理</h2>
        <div className="flex gap-1 text-xs">
          <button
            onClick={() => setFilter('flagged')}
            className={`px-3 py-1.5 rounded-lg ${filter === 'flagged' ? 'bg-red-100 text-red-700 font-medium' : 'bg-gray-100 text-gray-500'}`}
          >
            待处理
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg ${filter === 'all' ? 'bg-emerald-100 text-emerald-700 font-medium' : 'bg-gray-100 text-gray-500'}`}
          >
            全部
          </button>
        </div>
      </div>

      {msg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
          {msg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs">评价者</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs">被评者</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">评分</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">标签</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">备注</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">状态</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displayed.map(r => (
                <tr key={r.id} className={`hover:bg-gray-50 ${r.is_escape ? 'bg-red-50/50' : ''}`}>
                  <td className="px-3 py-2.5">{r.reviewer.full_name || '-'}</td>
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-xs">{r.target.phone}</span>
                    <span className="text-gray-500 ml-1">{r.target.full_name}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      r.punctuality_rating <= 2 ? 'bg-red-100 text-red-700' :
                      r.punctuality_rating >= 4 ? 'bg-emerald-100 text-emerald-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {'⭐'.repeat(r.punctuality_rating)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <div className="flex gap-1 justify-center flex-wrap">
                      {r.is_escape && <span className="text-xs px-1 py-0.5 bg-red-100 text-red-700 rounded">逃局</span>}
                      {r.behavior_tags?.map(tag => (
                        <span key={tag} className="text-xs px-1 py-0.5 bg-gray-100 text-gray-600 rounded">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-gray-500 hidden sm:table-cell text-xs max-w-32 truncate">
                    {r.comment || '-'}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      r.target.status === 'temp_restricted' ? 'bg-yellow-100 text-yellow-700' :
                      r.target.status === 'banned' ? 'bg-red-100 text-red-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {r.target.status === 'temp_restricted' ? '待审核' :
                       r.target.status === 'banned' ? '已封禁' : '正常'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1 justify-center">
                      {r.target.status === 'temp_restricted' && (
                        <>
                          <button
                            onClick={() => handleAction(r.target_id, 'approve_ban')}
                            className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                          >
                            确认封禁
                          </button>
                          <button
                            onClick={() => handleAction(r.target_id, 'reject_restore')}
                            className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200"
                          >
                            恢复
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {displayed.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400 text-sm">暂无评价记录</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
