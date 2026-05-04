'use client';

import { useEffect, useRef, useState } from 'react';
import type { Message } from '@/types';

export default function ChatBox({ gameId }: { gameId: number }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const fetchMessages = async () => {
    try {
      const r = await fetch(`/api/games/${gameId}/messages`);
      if (r.ok) {
        const data = await r.json();
        setMessages(data);
      }
    } catch {
      // 忽略网络错误
    }
  };

  useEffect(() => {
    fetchMessages();
    pollingRef.current = setInterval(fetchMessages, 3000);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [gameId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    const r = await fetch(`/api/games/${gameId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: text.trim() }),
    });
    if (r.ok) {
      setText('');
      fetchMessages();
    }
    setSending(false);
  };

  return (
    <div className="border-t border-gray-100 pt-4">
      <h3 className="font-medium text-sm mb-3">💬 群聊</h3>

      <div className="bg-gray-50 rounded-lg p-3 h-48 overflow-y-auto mb-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-8">
            暂无消息，发送第一条消息开始沟通吧
          </p>
        )}
        {messages.map(m => (
          <div key={m.id} className="text-sm">
            <span className="font-medium text-gray-700">{m.sender?.full_name || '未知'}</span>
            <span className="text-gray-400 text-xs ml-2">
              {new Date(m.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <p className="text-gray-600 mt-0.5">{m.content}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
          placeholder="输入消息..."
          maxLength={500}
          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || sending}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 disabled:opacity-50 transition"
        >
          发送
        </button>
      </div>
    </div>
  );
}
