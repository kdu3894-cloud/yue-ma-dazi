'use client';

import { useState } from 'react';
import { BEHAVIOR_TAGS } from '@/types';
import type { GamePlayer } from '@/types';
import { hasSensitiveWords } from '@/lib/sensitive-words';

interface ReviewFormProps {
  target: GamePlayer;
  onSubmit: (data: {
    punctuality_rating: number;
    is_escape: boolean;
    behavior_tags: string[];
    comment: string;
  }) => void;
  submitted: boolean;
}

export default function ReviewForm({ target, onSubmit, submitted }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [isEscape, setIsEscape] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  if (submitted) {
    return (
      <div className="text-sm text-emerald-600 py-2">
        ✅ 已评价 {target.profile?.full_name || (target as any).username || '未知用户'}
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
      <p className="font-medium text-sm">
        评价：{target.profile?.full_name || (target as any).username || '未知用户'}
      </p>

      <div>
        <label className="text-xs text-gray-500 block mb-1">守时度</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setRating(n)}
              className={`text-xl ${n <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">
          <input
            type="checkbox"
            checked={isEscape}
            onChange={e => setIsEscape(e.target.checked)}
            className="mr-1"
          />
          此人逃单/放鸽子（勾选后将永久封禁）
        </label>
      </div>

      <div>
        <label className="text-xs text-gray-500 block mb-1">牌桌行为标签（可多选）</label>
        <div className="flex flex-wrap gap-1">
          {BEHAVIOR_TAGS.map(tag => (
            <button
              key={tag}
              onClick={() =>
                setTags(prev =>
                  prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
                )
              }
              className={`px-2 py-0.5 rounded-full text-xs border ${
                tags.includes(tag)
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                  : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="文字备注（选填）"
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        onClick={() => {
          setError('');
          const blocked = hasSensitiveWords(comment);
          if (blocked) {
            setError('评论包含敏感词，请修改');
            return;
          }
          onSubmit({ punctuality_rating: rating, is_escape: isEscape, behavior_tags: tags, comment });
        }}
        className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm hover:bg-emerald-600"
      >
        提交评价
      </button>
    </div>
  );
}
