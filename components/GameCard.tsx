import type { Game } from '@/types';
import { formatDistance } from '@/lib/distance';
import Link from 'next/link';

export default function GameCard({ game }: { game: Game & { distance?: number | null } }) {
  const playerCount = game.player_count ?? game.players?.length ?? 0;
  const isFull = game.status === 'full' || playerCount >= game.max_players;
  const now = new Date();
  const startTime = new Date(game.start_time);
  const isToday = startTime.toDateString() === now.toDateString();
  const isTomorrow = startTime.toDateString() === new Date(now.getTime() + 86400000).toDateString();
  const dateLabel = isToday ? '今天' : isTomorrow ? '明天' : startTime.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

  return (
    <Link href={`/games/${game.id}`} className="block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98]">
        {/* 顶部色条 */}
        <div className="h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500" />

        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[15px] text-gray-900 truncate">
                {game.title || game.play_type || '麻将约局'}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {game.venue?.name || '待定场馆'}
              </p>
            </div>
            {game.distance != null && (
              <span className="shrink-0 ml-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {formatDistance(game.distance)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              🕐 {dateLabel} {startTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              🎲 {game.play_type || '麻将'}
            </span>
            {game.smoke_policy === 'smoke_free' && (
              <span className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">
                🚭 无烟
              </span>
            )}
            {game.smoke_policy === 'smoking_ok' && (
              <span className="inline-flex items-center gap-1 text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">
                🚬 可抽烟
              </span>
            )}
            {game.duration && (
              <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                ⏱ {game.duration}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-50">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold">
                {(game.creator?.full_name || '?')[0]}
              </span>
              <span className="text-xs text-gray-400">{game.creator?.full_name || '未知'}</span>
            </div>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              isFull
                ? 'bg-gray-100 text-gray-400'
                : 'bg-emerald-500 text-white'
            }`}>
              {playerCount}/{game.max_players}人{isFull ? ' · 已满' : ''}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
