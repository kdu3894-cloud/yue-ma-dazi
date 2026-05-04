'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showContact, setShowContact] = useState(false);
  const [contact, setContact] = useState({ phone: '', wechat: '', address: '', note: '' });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactDone, setContactDone] = useState(false);

  if (!agreed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <p className="text-4xl mb-3">🀄</p>
            <h1 className="text-xl font-bold text-gray-900">约麻搭子</h1>
            <p className="text-sm text-gray-500 mt-1">麻将搭子社交平台</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6 text-sm text-amber-800 space-y-3">
            <p className="font-bold text-base">用户须知</p>
            <p>
              本平台是<strong>社交匹配工具</strong>，旨在帮助麻友联系搭子、组织线下娱乐活动。
            </p>
            <p className="text-red-600 font-medium">
              本平台不涉及任何形式的赌博活动，严禁利用本平台进行赌博、下注、现金局等违法活动。
            </p>
            <p>
              用户之间的线下活动属个人行为，平台不对活动中产生的任何纠纷、金钱往来承担责任。如发现违法内容，平台有权封禁账号并配合执法机关调查。
            </p>
            <ul className="list-disc list-inside space-y-1 text-amber-700">
              <li>禁止发布赌博、下注相关信息</li>
              <li>禁止发布色情、低俗内容</li>
              <li>禁止发布毒品、违禁品信息</li>
              <li>禁止任何违法违规行为</li>
            </ul>
          </div>

          <button
            onClick={() => setAgreed(true)}
            className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold text-lg hover:bg-emerald-600 transition"
          >
            我已阅读并同意，开始使用
          </button>

          <div className="mt-4 text-center text-xs text-gray-400 space-x-3">
            <a href="/terms" className="hover:text-gray-600">用户协议</a>
            <a href="/privacy" className="hover:text-gray-600">隐私政策</a>
          </div>
        </div>
      </div>
    );
  }

  const handleLogin = async () => {
    setError('');
    if (!username.trim() || !password) {
      setError('请输入账号名和密码');
      return;
    }
    setLoading(true);

    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = await r.json();

    if (!r.ok) {
      setError(data.error || '操作失败');
      setLoading(false);
      return;
    }

    router.push('/');
  };

  const handleContact = async () => {
    if (!contact.phone || !/^1\d{10}$/.test(contact.phone.trim())) {
      setError('请输入正确的手机号');
      return;
    }
    setContactLoading(true);
    setError('');

    const r = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contact),
    });

    if (!r.ok) {
      const data = await r.json();
      setError(data.error || '提交失败');
    } else {
      setContactDone(true);
    }
    setContactLoading(false);
  };

  if (showContact) {
    if (contactDone) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm text-center">
            <p className="text-4xl mb-4">✅</p>
            <p className="text-lg font-bold mb-2">申请已提交</p>
            <p className="text-sm text-gray-500 mb-1">管理员会通过微信联系你</p>
            <p className="text-sm text-gray-500 mb-4">请留意微信好友申请</p>
            <button
              onClick={() => { setShowContact(false); setContactDone(false); }}
              className="text-emerald-500 font-medium text-sm hover:underline"
            >
              ← 返回登录
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <p className="text-4xl mb-2">📞</p>
            <h1 className="text-lg font-bold text-gray-900">申请账号</h1>
            <p className="text-sm text-gray-500 mt-1">留下联系方式，管理员将加微信核实后开通账号</p>
          </div>

          <input
            type="tel"
            value={contact.phone}
            onChange={e => setContact(prev => ({ ...prev, phone: e.target.value }))}
            placeholder="手机号 *"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            value={contact.wechat}
            onChange={e => setContact(prev => ({ ...prev, wechat: e.target.value }))}
            placeholder="微信号（选填）"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            value={contact.address}
            onChange={e => setContact(prev => ({ ...prev, address: e.target.value }))}
            placeholder="常在地址，如：成都金牛区"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            value={contact.note}
            onChange={e => setContact(prev => ({ ...prev, note: e.target.value }))}
            placeholder="备注（选填）"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <button
            onClick={handleContact}
            disabled={contactLoading || !contact.phone}
            className="w-full py-2.5 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 disabled:opacity-50 transition"
          >
            {contactLoading ? '提交中...' : '提交申请'}
          </button>

          <button
            onClick={() => { setShowContact(false); setError(''); }}
            className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600"
          >
            ← 返回登录
          </button>

          {error && (
            <p className="mt-3 text-sm text-red-500 text-center bg-red-50 rounded-lg py-2">{error}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <p className="text-4xl mb-2">🀄</p>
          <h1 className="text-xl font-bold text-gray-900">约麻搭子</h1>
          <p className="text-sm text-gray-500 mt-1">登录账号</p>
        </div>

        <input
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="账号名"
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm mb-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="密码"
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />

        <button
          onClick={handleLogin}
          disabled={loading || !username || !password}
          className="w-full py-2.5 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 disabled:opacity-50 transition"
        >
          {loading ? '处理中...' : '登录'}
        </button>

        <button
          onClick={() => { setShowContact(true); setError(''); }}
          className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600"
        >
          没有账号？联系管理员申请
        </button>

        {error && (
          <p className="mt-3 text-sm text-red-500 text-center bg-red-50 rounded-lg py-2">{error}</p>
        )}

        <div className="mt-6 text-center text-xs text-gray-400 space-x-3">
          <a href="/terms" className="hover:text-gray-600">用户协议</a>
          <a href="/privacy" className="hover:text-gray-600">隐私政策</a>
        </div>
      </div>
    </div>
  );
}
