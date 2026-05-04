'use client';

import { useEffect, useState } from 'react';

interface UserRow {
  id: string;
  username: string;
  full_name: string;
  id_card: string;
  credit_score: number;
  status: string;
  role: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [editForm, setEditForm] = useState({ username: '', full_name: '', id_card: '', credit_score: 100, password: '' });

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    const r = await fetch('/api/admin/users');
    if (r.ok) setUsers(await r.json());
    setLoading(false);
  };

  const handleAction = async (userId: string, action: string) => {
    const r = await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action }),
    });
    if (r.ok) {
      setMsg(`操作完成: ${action}`);
      loadUsers();
      setTimeout(() => setMsg(''), 2000);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    const r = await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: editing.id, action: 'update', ...editForm }),
    });
    if (r.ok) {
      setEditing(null);
      setMsg('用户信息已更新');
      loadUsers();
      setTimeout(() => setMsg(''), 2000);
    } else {
      const data = await r.json();
      setMsg(data.error || '更新失败');
    }
  };

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.id_card?.includes(search)
  );

  if (loading) return <div className="text-center py-10 text-gray-400">加载中...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">👥 用户管理</h2>
      </div>

      {msg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
          {msg}
        </div>
      )}

      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="搜索手机号、昵称或身份证号..."
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs">手机号</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">昵称</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">身份证</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">信用分</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs whitespace-nowrap">状态</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2.5 font-mono">
                    {u.username}
                    {u.role === 'admin' && <span className="ml-1 text-xs text-red-500">管理</span>}
                  </td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">{u.full_name || '-'}</td>
                  <td className="px-3 py-2.5 text-gray-500 hidden sm:table-cell">{u.id_card || '-'}</td>
                  <td className="px-3 py-2.5 text-center">{u.credit_score}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      u.status === 'banned' ? 'bg-red-100 text-red-700' :
                      u.status === 'temp_restricted' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {u.status === 'banned' ? '封禁' : u.status === 'temp_restricted' ? '受限' : '正常'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1 justify-center flex-wrap">
                      <button
                        onClick={() => {
                          setEditing(u);
                          setEditForm({
                            username: u.username,
                            full_name: u.full_name || '',
                            id_card: u.id_card || '',
                            credit_score: u.credit_score,
                            password: '',
                          });
                        }}
                        className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                      >
                        编辑
                      </button>
                      {u.status === 'banned' ? (
                        <button onClick={() => handleAction(u.id, 'unban')} className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200">解封</button>
                      ) : (
                        <button onClick={() => handleAction(u.id, 'ban')} className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">封禁</button>
                      )}
                      {u.role === 'admin' ? (
                        <button onClick={() => handleAction(u.id, 'remove_admin')} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">取消管理</button>
                      ) : (
                        <button onClick={() => handleAction(u.id, 'set_admin')} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">设为管理</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 编辑弹窗 */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold mb-4">编辑用户 {editing.username}</h3>
            <label className="block text-xs text-gray-500 mb-1">手机号</label>
            <input
              type="text" value={editForm.username}
              onChange={e => setEditForm(prev => ({ ...prev, username: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg text-sm mb-3"
            />
            <label className="block text-xs text-gray-500 mb-1">昵称</label>
            <input
              type="text" value={editForm.full_name}
              onChange={e => setEditForm(prev => ({ ...prev, full_name: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg text-sm mb-3"
            />
            <label className="block text-xs text-gray-500 mb-1">身份证</label>
            <input
              type="text" value={editForm.id_card}
              onChange={e => setEditForm(prev => ({ ...prev, id_card: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg text-sm mb-3"
            />
            <label className="block text-xs text-gray-500 mb-1">信用分</label>
            <input
              type="number" value={editForm.credit_score}
              onChange={e => setEditForm(prev => ({ ...prev, credit_score: parseInt(e.target.value) || 0 }))}
              className="w-full px-3 py-2 border rounded-lg text-sm mb-3"
            />
            <label className="block text-xs text-gray-500 mb-1">新密码（留空则不修改）</label>
            <input
              type="text" value={editForm.password}
              onChange={e => setEditForm(prev => ({ ...prev, password: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg text-sm mb-4"
            />
            <div className="flex gap-2">
              <button onClick={handleUpdate} className="flex-1 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600">
                保存
              </button>
              <button onClick={() => setEditing(null)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
