'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LocationPrompt() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const setLocation = async (lat: number, lng: number) => {
    setLoading(true);
    setError('');
    const r = await fetch('/api/users/location', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat, lng }),
    });
    if (!r.ok) {
      setError('位置设置失败');
    } else {
      setSuccess(true);
      router.refresh();
    }
    setLoading(false);
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) { setError('浏览器不支持定位'); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation(pos.coords.latitude, pos.coords.longitude),
      () => { setError('定位失败'); setLoading(false); },
      { timeout: 10000 },
    );
  };

  const handleIPLocation = async () => {
    setLoading(true);
    setError('');
    const r = await fetch('/api/location/auto', { method: 'POST' });
    if (!r.ok) { setError('IP 定位失败'); }
    else { setSuccess(true); router.refresh(); }
    setLoading(false);
  };

  const handleChengdu = () => setLocation(30.5728, 104.0668);

  if (success) return null;

  return (
    <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">📍</span>
        <p className="text-sm text-gray-700 font-medium">设置位置，发现附近的搭子</p>
      </div>
      <div className="flex gap-2">
        <button onClick={handleIPLocation} disabled={loading}
          className="flex-1 py-2 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 disabled:opacity-50 transition">
          IP 定位
        </button>
        <button onClick={handleGeolocation} disabled={loading}
          className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">
          GPS 定位
        </button>
        <button onClick={handleChengdu} disabled={loading}
          className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition">
          设为成都
        </button>
      </div>
      {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
    </div>
  );
}
