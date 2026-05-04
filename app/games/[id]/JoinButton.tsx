'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function JoinButton({ gameId, canJoin, isFull }: {
  gameId: number;
  canJoin: boolean;
  isFull: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleJoin = async () => {
    setLoading(true);
    setError('');
    const r = await fetch(`/api/games/${gameId}/join`, { method: 'POST' });
    const data = await r.json();

    if (!r.ok) {
      setError(data.error || '加入失败');
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  if (isFull && !canJoin) {
    return <p className="text-center text-sm text-gray-400 py-2">该局已满</p>;
  }

  return (
    <div>
      {canJoin && (
        <button
          onClick={handleJoin}
          disabled={loading}
          className="w-full py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 disabled:opacity-50 transition"
        >
          {loading ? '加入中...' : '加入此局'}
        </button>
      )}
      {error && <p className="text-sm text-red-500 mt-2 text-center">{error}</p>}
    </div>
  );
}
