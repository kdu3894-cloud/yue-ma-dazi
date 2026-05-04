'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import SmokeBadge from '@/components/SmokeBadge';
import JoinButton from './JoinButton';

import type { Game, GamePlayer } from '@/types';

export default function GameDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [game, setGame] = useState<Game | null>(null);
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      const meRes = await fetch('/api/auth/me');
      if (meRes.ok) {
        const me = await meRes.json();
        setUserId(me.id);
      }

      const gRes = await fetch(`/api/games/${id}`);
      if (gRes.ok) {
        const g = await gRes.json();
        setGame(g);
        setPlayers(g.players || []);
      }

      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  if (!game) {
    return <div className="text-center py-20 text-gray-400">约局不存在或已删除</div>;
  }

  const isCreator = userId === game.creator_id;
  const isJoined = players.some(p => p.user_id === userId);
  const isFull = players.length >= game.max_players;
  const canJoin = !isJoined && !isFull && game.status === 'open';
  const showContact = isJoined && game.status === 'open';

  const handleMarkFinished = async () => {
    const r = await fetch(`/api/games/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'finished' }),
    });
    if (r.ok) {
      setGame({ ...game, status: 'finished' });
      setStatusMsg('已标记为结束');
      setTimeout(() => setStatusMsg(''), 2000);
    }
  };

  const handleReopen = async () => {
    const r = await fetch(`/api/games/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'open' }),
    });
    if (r.ok) {
      setGame({ ...game, status: 'open' });
      setStatusMsg('已重新开放');
      setTimeout(() => setStatusMsg(''), 2000);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      {statusMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
          {statusMsg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-xl font-bold">{game.title || game.play_type || '麻将约局'}</h1>
          <SmokeBadge policy={game.smoke_policy} />
        </div>

        <div className="space-y-2 text-sm text-gray-600 mb-6">
          <p>📍 {game.venue?.name} — {game.venue?.address}</p>
          <p>🕐 {new Date(game.start_time).toLocaleString('zh-CN', {
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
          })}</p>
          {game.duration && <p>⏱️ 预计 {game.duration}</p>}
          <p>🎲 {game.play_type || '麻将'}</p>
          <p>👤 发起人：{game.creator?.full_name}</p>
        </div>

        {showContact && (game as any).notes && (
          <div className="border-t border-gray-100 pt-4 mb-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-500 mb-1">📞 联系方式/备注（仅参与者可见）</p>
              <p className="text-sm text-blue-800 whitespace-pre-wrap">{(game as any).notes}</p>
            </div>
          </div>
        )}

        {isFull && !isJoined && game.status === 'open' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-sm text-yellow-700">
            该局人数已满，联系方式已隐藏
          </div>
        )}

        <div className="border-t border-gray-100 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium text-sm">
              参与者（{players.length}/{game.max_players}）
            </h2>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              game.status === 'open' ? 'bg-emerald-100 text-emerald-700' :
              game.status === 'full' ? 'bg-red-100 text-red-700' :
              game.status === 'cancelled' ? 'bg-red-100 text-red-600' :
              'bg-gray-100 text-gray-600'
            }`}>
              {game.status === 'open' ? '招募中' :
               game.status === 'full' ? '已满' :
               game.status === 'cancelled' ? '已取消' : '已结束'}
            </span>
          </div>

          <ul className="space-y-2 mb-4">
            {players.map(p => (
              <li key={p.id} className="flex items-center gap-2 text-sm">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                  {(p.profile?.full_name || (p.profile as any)?.username || '?')[0]}
                </span>
                {p.profile?.full_name || (p.profile as any)?.username || '未知'}
                {p.user_id === game.creator_id && (
                  <span className="text-xs text-emerald-500 font-medium">发起人</span>
                )}
              </li>
            ))}
          </ul>

          <JoinButton gameId={game.id} canJoin={canJoin} isFull={isFull} />
        </div>

{/* {isJoined && (
          <ChatBox gameId={game.id} />
        )} */}

        {isCreator && game.status === 'open' && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <button
              onClick={handleMarkFinished}
              className="w-full py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium hover:bg-orange-200 transition"
            >
              标记活动已结束
            </button>
          </div>
        )}
        {isCreator && game.status === 'finished' && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <button
              onClick={handleReopen}
              className="w-full py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-200 transition"
            >
              重新开放活动
            </button>
          </div>
        )}

        {isJoined && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <button
              onClick={() => router.push(`/games/${id}/review`)}
              className="w-full py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition"
            >
              评价玩家 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
