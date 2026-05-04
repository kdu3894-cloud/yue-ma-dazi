'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReviewForm from '@/components/ReviewForm';
import type { Game } from '@/types';

interface ProfileData {
  id: string;
  full_name: string;
  credit_score: number;
  punctuality_avg: number;
  behavior_tags: string[];
  status: string;
  ban_reason?: string;
  role?: string;
  lat?: number;
  lng?: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [myGames, setMyGames] = useState<Game[]>([]);
  const [joinedGames, setJoinedGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [tab, setTab] = useState<'created' | 'joined'>('created');
  const [editName, setEditName] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    const load = async () => {
      const meRes = await fetch('/api/auth/me');
      if (!meRes.ok) { router.push('/login'); return; }
      const prof = await meRes.json();
      setProfile(prof);
      setNewName(prof.full_name || '');

      const gRes = await fetch('/api/me/games');
      if (gRes.ok) {
        const { created, joined } = await gRes.json();
        setMyGames(created || []);
        setJoinedGames(joined || []);
      }

      setLoading(false);
    };
    load();
  }, []);

  const saveName = async () => {
    if (!newName.trim()) return;
    const r = await fetch('/api/users/location', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: newName.trim() }),
    });
    if (r.ok) {
      setProfile(prev => prev ? { ...prev, full_name: newName.trim() } : prev);
      setEditName(false);
      setStatusMsg('昵称已更新');
      setTimeout(() => setStatusMsg(''), 2000);
    }
  };

  const handleMarkFinished = async (gameId: number) => {
    const r = await fetch(`/api/games/${gameId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'finished' }) });
    if (r.ok) {
      setMyGames(prev => prev.map(g => g.id === gameId ? { ...g, status: 'finished' as const } : g));
      setStatusMsg('已标记为结束'); setTimeout(() => setStatusMsg(''), 2000);
    }
  };

  const handleMarkOpen = async (gameId: number) => {
    const r = await fetch(`/api/games/${gameId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'open' }) });
    if (r.ok) {
      setMyGames(prev => prev.map(g => g.id === gameId ? { ...g, status: 'open' as const } : g));
      setStatusMsg('已重新开放'); setTimeout(() => setStatusMsg(''), 2000);
    }
  };

  if (loading) return <div className="max-w-lg mx-auto text-center py-20 text-gray-400">加载中...</div>;
  if (!profile) return <div className="max-w-lg mx-auto text-center py-20 text-gray-400">未找到用户信息</div>;

  const isBanned = profile.status === 'banned';

  return (
    <div className="max-w-lg mx-auto">
      {statusMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
          {statusMsg}
        </div>
      )}

      {/* 用户卡片 */}
      <div className={`rounded-2xl p-6 mb-6 ${isBanned ? 'bg-red-50 border-2 border-red-300' : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'}`}>
        {isBanned ? (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 rounded-full bg-red-200 text-red-700 flex items-center justify-center text-xl font-bold">
                {profile.full_name?.[0] || '?'}
              </div>
              <div>
                <h1 className="text-lg font-bold text-red-800">{profile.full_name}</h1>
                <span className="text-xs bg-red-200 text-red-700 px-2 py-0.5 rounded-full">已封禁</span>
              </div>
            </div>
            <div className="bg-red-100 rounded-lg p-3 text-sm text-red-700">
              <p className="font-medium">封禁原因：</p>
              <p>{profile.ban_reason || '被标记逃单/放鸽子'}</p>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold shrink-0">
                {profile.full_name?.[0] || '?'}
              </div>
              <div className="min-w-0">
                {editName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text" value={newName}
                      onChange={e => setNewName(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') setEditName(false); }}
                      className="w-full px-2 py-1 rounded text-gray-900 text-sm"
                      autoFocus
                    />
                    <button onClick={saveName} className="text-sm bg-white text-emerald-600 px-2 py-1 rounded font-medium shrink-0">保存</button>
                    <button onClick={() => setEditName(false)} className="text-sm text-white/70 hover:text-white shrink-0">取消</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold truncate">{profile.full_name}</h1>
                    <button onClick={() => setEditName(true)} className="text-white/60 hover:text-white text-xs shrink-0">
                      ✎ 修改
                    </button>
                  </div>
                )}
                <p className="text-emerald-100 text-xs mt-0.5">
                  {profile.role === 'admin' ? '管理员' : '麻友'}
                  {profile.status === 'temp_restricted' && ' · 受限'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white/15 rounded-xl py-2">
                <p className="text-2xl font-bold">{profile.credit_score}</p>
                <p className="text-xs text-emerald-100">信用分</p>
              </div>
              <div className="bg-white/15 rounded-xl py-2">
                <p className="text-2xl font-bold">{profile.punctuality_avg?.toFixed(1)}</p>
                <p className="text-xs text-emerald-100">守时均分</p>
              </div>
              <div className="bg-white/15 rounded-xl py-2">
                <p className="text-2xl font-bold">{myGames.length + joinedGames.length}</p>
                <p className="text-xs text-emerald-100">约局数</p>
              </div>
            </div>

            {profile.behavior_tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1">
                {profile.behavior_tags.map((tag: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{tag}</span>
                ))}
              </div>
            )}
          </>
        )}

        {/* 位置 */}
        <div className="mt-4 pt-4 border-t border-white/20">
          <p className="text-xs text-emerald-100 mb-2">📍 我的位置</p>
          {profile.lat != null && profile.lng != null ? (
            <div className="flex items-center gap-2">
              <span className="text-sm bg-white/15 px-3 py-1.5 rounded-lg flex-1">
                已设置（{profile.lat.toFixed(2)}, {profile.lng.toFixed(2)}）
              </span>
              <button onClick={() => router.refresh()} className="text-xs px-3 py-1.5 bg-white/20 rounded-lg hover:bg-white/30">刷新</button>
            </div>
          ) : (
            <span className="text-sm text-emerald-200">尚未设置，首页可自动定位</span>
          )}
        </div>
      </div>

      {/* 选项卡 */}
      <div className="flex bg-white rounded-xl border border-gray-200 p-1 mb-4">
        {[
          { key: 'created', label: '我发起的', count: myGames.length },
          { key: 'joined', label: '我参与的', count: joinedGames.length },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as 'created' | 'joined')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
              tab === t.key ? 'bg-emerald-500 text-white shadow' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* 列表 */}
      {tab === 'created' && (
        myGames.length > 0 ? (
          <div className="space-y-3">
            {myGames.map(g => (
              <div key={g.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow transition">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0">
                    <a href={`/games/${g.id}`} className="font-semibold text-sm hover:text-emerald-600 block truncate">
                      {g.title || g.play_type || '麻将约局'}
                    </a>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(g.start_time).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} · {g.venue?.name}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                    g.status === 'open' ? 'bg-emerald-100 text-emerald-700' :
                    g.status === 'full' ? 'bg-blue-100 text-blue-700' :
                    g.status === 'finished' ? 'bg-gray-100 text-gray-500' :
                    'bg-red-100 text-red-600'
                  }`}>
                    {g.status === 'open' ? '招募中' : g.status === 'full' ? '已满' : g.status === 'finished' ? '已结束' : '已取消'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => router.push(`/games/${g.id}`)} className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">详情</button>
                  {g.status === 'open' && <button onClick={() => handleMarkFinished(g.id)} className="text-xs px-3 py-1.5 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100">标记结束</button>}
                  {g.status === 'finished' && <button onClick={() => handleMarkOpen(g.id)} className="text-xs px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100">重新开放</button>}
                  <button onClick={() => router.push(`/games/${g.id}/review`)} className="text-xs px-3 py-1.5 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100">评价</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-3xl mb-3">🀄</p>
            <p className="text-sm">还未发起过约局</p>
            <button onClick={() => router.push('/create')} className="mt-3 text-emerald-500 text-sm font-medium hover:underline">去发起 →</button>
          </div>
        )
      )}

      {tab === 'joined' && (
        joinedGames.length > 0 ? (
          <div className="space-y-2">
            {joinedGames.map(g => (
              <a key={g.id} href={`/games/${g.id}`} className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4 hover:shadow transition">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{g.title || g.play_type || '麻将约局'}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(g.start_time).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} · {g.venue?.name}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                  g.status === 'open' ? 'bg-emerald-100 text-emerald-700' :
                  g.status === 'finished' ? 'bg-gray-100 text-gray-500' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {g.status === 'open' ? '招募中' : g.status === 'full' ? '已满' : g.status === 'finished' ? '已结束' : g.status}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-3xl mb-3">🀄</p>
            <p className="text-sm">还未参与过约局</p>
            <p className="text-xs mt-1">快去首页看看附近的局吧</p>
          </div>
        )
      )}
    </div>
  );
}
