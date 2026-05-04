'use client';

import { useEffect, useState } from 'react';

interface ContactRow {
  id: number;
  phone: string;
  wechat: string;
  address: string;
  note: string;
  status: string;
  created_at: string;
}

export default function AdminContacts() {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [newUser, setNewUser] = useState({ username: '', password: '', phone: '' });
  const [showCreate, setShowCreate] = useState<ContactRow | null>(null);

  useEffect(() => { loadContacts(); }, []);

  const loadContacts = async () => {
    const r = await fetch('/api/contact');
    if (r.ok) setContacts(await r.json());
    setLoading(false);
  };

  const handleStatus = async (id: number, status: string) => {
    const r = await fetch('/api/contact', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (r.ok) {
      setMsg('状态已更新');
      loadContacts();
      setTimeout(() => setMsg(''), 2000);
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.username || !newUser.password) {
      setMsg('请输入账号名和密码');
      return;
    }
    const r = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: newUser.username.trim(), password: newUser.password }),
    });
    if (r.ok) {
      await handleStatus(showCreate!.id, 'registered');
      setShowCreate(null);
      setNewUser({ username: '', password: '', phone: '' });
      setMsg('账号已创建');
      setTimeout(() => setMsg(''), 2000);
    } else {
      const data = await r.json();
      setMsg(data.error || '创建失败');
    }
  };

  if (loading) return <div className="text-center py-10 text-gray-400">加载中...</div>;

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">📞 账号申请</h2>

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
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs">手机号</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">微信</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">常在地址</th>
                <th className="text-left px-3 py-2.5 text-gray-500 font-medium text-xs hidden sm:table-cell">备注</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">状态</th>
                <th className="text-center px-3 py-2.5 text-gray-500 font-medium text-xs">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {contacts.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2.5 font-mono">{c.phone}</td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">{c.wechat || '-'}</td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">{c.address || '-'}</td>
                  <td className="px-3 py-2.5 text-gray-500 hidden sm:table-cell text-xs">{c.note || '-'}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      c.status === 'contacted' ? 'bg-blue-100 text-blue-700' :
                      c.status === 'registered' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {c.status === 'pending' ? '待处理' :
                       c.status === 'contacted' ? '已联系' :
                       c.status === 'registered' ? '已开通' : '忽略'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1 justify-center flex-wrap">
                      {c.status === 'pending' && (
                        <>
                          <button onClick={() => { setShowCreate(c); setNewUser({ username: c.phone, password: '123456', phone: c.phone }); }} className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200">开通</button>
                          <button onClick={() => handleStatus(c.id, 'contacted')} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">已联系</button>
                          <button onClick={() => handleStatus(c.id, 'ignored')} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">忽略</button>
                        </>
                      )}
                      {c.status === 'contacted' && (
                        <>
                          <button onClick={() => { setShowCreate(c); setNewUser({ username: c.phone, password: '123456', phone: c.phone }); }} className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200">开通</button>
                          <button onClick={() => handleStatus(c.id, 'ignored')} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">忽略</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400 text-sm">暂无申请</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 创建账号弹窗 */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold mb-4">为 {showCreate.phone} 创建账号</h3>
            <input
              type="text" value={newUser.username}
              onChange={e => setNewUser(prev => ({ ...prev, username: e.target.value }))}
              placeholder="账号名" className="w-full px-3 py-2 border rounded-lg text-sm mb-3"
            />
            <input
              type="text" value={newUser.password}
              onChange={e => setNewUser(prev => ({ ...prev, password: e.target.value }))}
              placeholder="密码" className="w-full px-3 py-2 border rounded-lg text-sm mb-4"
            />
            <div className="flex gap-2">
              <button onClick={handleCreateUser} className="flex-1 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600">
                创建账号
              </button>
              <button onClick={() => setShowCreate(null)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
