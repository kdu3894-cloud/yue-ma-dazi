'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ReviewForm from '@/components/ReviewForm';
import type { GamePlayer } from '@/types';

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.id as string;
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [userId, setUserId] = useState('');
  const [submitted, setSubmitted] = useState<Set<number>>(new Set());
  const [allDone, setAllDone] = useState(false);

  useEffect(() => {
    const load = async () => {
      const meRes = await fetch('/api/auth/me');
      if (!meRes.ok) { router.push('/login'); return; }
      const me = await meRes.json();
      setUserId(me.id);

      const r = await fetch(`/api/games/${gameId}/review`);
      if (r.ok) {
        const data = await r.json();
        setPlayers(data);
      }
    };
    load();
  }, []);

  const handleSubmit = async (targetId: string, data: {
    punctuality_rating: number;
    is_escape: boolean;
    behavior_tags: string[];
    comment: string;
  }) => {
    const r = await fetch(`/api/games/${gameId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_id: targetId,
        punctuality_rating: data.punctuality_rating,
        is_escape: data.is_escape,
        behavior_tags: data.behavior_tags,
        comment: data.comment,
      }),
    });

    if (r.ok) {
      setSubmitted(prev => new Set([...prev, players.find(p => p.user_id === targetId)?.id || 0]));
      if (submitted.size + 1 >= players.length) {
        setAllDone(true);
      }
    }
  };

  if (allDone) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <p className="text-4xl mb-4">✅</p>
        <p className="text-lg font-medium">评价完成</p>
        <button onClick={() => router.push('/')} className="mt-4 text-emerald-500 font-medium hover:underline">
          返回首页
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-2">局后评价</h1>
      <p className="text-sm text-gray-500 mb-6">请对每位参与者进行评价</p>

      <div className="space-y-4">
        {players.map(player => (
          <ReviewForm
            key={player.id}
            target={player}
            onSubmit={(data) => handleSubmit(player.user_id, data)}
            submitted={submitted.has(player.id)}
          />
        ))}
      </div>
    </div>
  );
}
