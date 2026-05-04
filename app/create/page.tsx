'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MapPicker from '@/components/MapPicker';
import type { Venue, SmokePolicy } from '@/types';
import { SMOKE_LABELS } from '@/types';
import { hasSensitiveWords } from '@/lib/sensitive-words';

const PLAY_TYPES = [
  '血战到底', '血流成河', '换三张',
  '成都麻将', '广东麻将', '长沙麻将', '杭州麻将',
  '推倒胡', '红中麻将', '贵州麻将',
];

const TITLE_MAP: Record<string, string> = {
  '血战到底': '血战到底',
  '血流成河': '血流成河',
  '换三张': '换三张',
  '成都麻将': '成都麻将局',
  '广东麻将': '广东麻将局',
  '长沙麻将': '长沙麻将局',
  '杭州麻将': '杭州麻将局',
  '推倒胡': '推倒胡',
  '红中麻将': '红中麻将局',
  '贵州麻将': '贵州麻将局',
};

export default function CreatePage() {
  const router = useRouter();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [form, setForm] = useState({
    title: '',
    play_type: '',
    start_time: '',
    duration: '',
    max_players: 4,
    smoke_policy: 'no_limit' as SmokePolicy,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myPhone, setMyPhone] = useState('');

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setMyPhone(d.username || ''));
  }, []);

  const toLocalDatetime = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const setQuickTime = (minutesOffset: number) => {
    const d = new Date(Date.now() + minutesOffset * 60000);
    setForm(prev => ({ ...prev, start_time: toLocalDatetime(d), duration: prev.duration || '4小时' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!venue) { setError('请选择或输入场馆'); return; }
    if (!form.start_time) { setError('请选择时间'); return; }

    const checkText = [form.title, form.play_type, form.notes].filter(Boolean).join(' ');
    const blocked = hasSensitiveWords(checkText);
    if (blocked) {
      setError('内容包含敏感词，请修改后发布');
      return;
    }

    setLoading(true);
    const r = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title,
        play_type: form.play_type,
        start_time: form.start_time,
        duration: form.duration,
        max_players: form.max_players,
        smoke_policy: form.smoke_policy,
        notes: form.notes,
        venue: {
          id: venue.id,
          name: venue.name,
          address: venue.address,
          lat: venue.lat,
          lng: venue.lng,
        },
      }),
    });
    const data = await r.json();

    if (!r.ok) {
      setError(data.error || '发布失败');
      setLoading(false);
      return;
    }

    router.push(`/games/${data.id}`);
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-6">发起约局</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">玩法 *</label>
          <select
            value={form.play_type}
            onChange={e => {
              const val = e.target.value;
              setForm(prev => ({
                ...prev,
                play_type: val,
                title: val ? TITLE_MAP[val] || val : prev.title,
              }));
            }}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">请选择玩法</option>
            {PLAY_TYPES.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
          <input
            type="text"
            value={form.title}
            onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
            placeholder="自动生成或手动输入"
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">时间 *</label>
          <div className="flex gap-1.5 mb-2 flex-wrap">
            {[
              { label: '现在', offset: 0 },
              { label: '30分钟后', offset: 30 },
              { label: '1小时后', offset: 60 },
              { label: '今晚 19:00', offset: () => { const d = new Date(); d.setHours(19, 0, 0, 0); return d; } },
              { label: '明天 14:00', offset: () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(14, 0, 0, 0); return d; } },
            ].map(btn => (
              <button
                key={btn.label}
                type="button"
                onClick={() => {
                  const ts = typeof btn.offset === 'function' ? btn.offset() : new Date(Date.now() + btn.offset * 60000);
                  setForm(prev => ({ ...prev, start_time: toLocalDatetime(ts), duration: prev.duration || '4小时' }));
                }}
                className="text-xs px-2.5 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 transition"
              >
                {btn.label}
              </button>
            ))}
          </div>
          <input
            type="datetime-local"
            value={form.start_time}
            onChange={e => setForm(prev => ({ ...prev, start_time: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">预计时长</label>
          <input
            type="text"
            value={form.duration}
            onChange={e => setForm(prev => ({ ...prev, duration: e.target.value }))}
            placeholder="如：3小时、一个下午"
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">人数上限</label>
          <select
            value={form.max_players}
            onChange={e => setForm(prev => ({ ...prev, max_players: parseInt(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {[4, 5, 6, 7, 8].map(n => (
              <option key={n} value={n}>{n}人</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">吸烟偏好 *</label>
          <div className="flex gap-2">
            {(Object.keys(SMOKE_LABELS) as SmokePolicy[]).map(policy => (
              <button
                key={policy}
                type="button"
                onClick={() => setForm(prev => ({ ...prev, smoke_policy: policy }))}
                className={`flex-1 px-3 py-2 rounded-lg text-sm border-2 transition ${
                  form.smoke_policy === policy
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                }`}
              >
                {SMOKE_LABELS[policy].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            联系方式/备注
            {myPhone && (
              <button
                type="button"
                onClick={() => setForm(prev => ({
                  ...prev,
                  notes: prev.notes ? `${prev.notes}\n电话：${myPhone}` : `电话：${myPhone}`
                }))}
                className="ml-2 text-xs text-emerald-600 hover:text-emerald-700 font-normal"
              >
                填入我的手机号
              </button>
            )}
          </label>
          <textarea
            value={form.notes}
            onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="如：加微信 xxx、电话 138xxxx、到了找穿红衣服的…"
            rows={2}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-xs text-gray-400 mt-1">加入后对方可见，活动满员后自动隐藏</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">场馆 *</label>
          <MapPicker onSelect={setVenue} selectedVenue={venue} />
        </div>

        {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg p-3">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 disabled:opacity-50 transition shadow-sm"
        >
          {loading ? '发布中...' : '发布约局'}
        </button>
      </form>
    </div>
  );
}
