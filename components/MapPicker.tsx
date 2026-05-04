'use client';

import { useState, useEffect } from 'react';
import type { Venue } from '@/types';

declare global {
  interface Window {
    TMap: any;
  }
}

interface MapPickerProps {
  onSelect: (venue: Venue) => void;
  selectedVenue?: Venue | null;
}

export default function MapPicker({ onSelect, selectedVenue }: MapPickerProps) {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [manualVenue, setManualVenue] = useState({ name: '', address: '' });
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.TMap) {
      const script = document.createElement('script');
      script.src = `https://map.qq.com/api/js?v=2.exp&key=${process.env.NEXT_PUBLIC_TENCENT_MAP_KEY}&libraries=place`;
      script.onload = () => setMapLoaded(true);
      document.head.appendChild(script);
      return () => { script.remove(); };
    } else {
      setMapLoaded(true);
    }
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) return;
    setLoading(true);
    setSearchError('');
    setResults([]);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/venues?keyword=${encodeURIComponent(search)}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || `请求失败 (${res.status})`);
      const items = body;
      if (!Array.isArray(items)) throw new Error('返回数据格式错误');
      setResults(items.map((item: any) => ({
        id: 0,
        ...item,
        created_at: new Date().toISOString(),
      })));
    } catch (e: any) {
      setSearchError(e.message || '搜索失败，请稍后重试');
    }
    setLoading(false);
  };

  const handleManualAdd = () => {
    if (!manualVenue.name || !manualVenue.address) return;
    onSelect({
      id: 0,
      name: manualVenue.name,
      address: manualVenue.address,
      lat: 30.5728,
      lng: 104.0668,
      created_at: new Date().toISOString(),
    });
  };

  if (selectedVenue) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center justify-between">
        <div>
          <p className="font-medium text-emerald-800">{selectedVenue.name}</p>
          <p className="text-sm text-emerald-600">{selectedVenue.address}</p>
        </div>
        <button
          onClick={() => onSelect(null as any)}
          className="text-sm text-gray-500 hover:text-red-500"
        >
          重选
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="搜索麻将馆名称..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm hover:bg-emerald-600 disabled:opacity-50"
        >
          {loading ? '搜索中...' : '搜索'}
        </button>
      </div>

      {searchError && (
        <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{searchError}</p>
      )}

      {results.length > 0 && (
        <ul className="border border-gray-200 rounded-lg divide-y max-h-48 overflow-y-auto">
          {results.map((venue, i) => (
            <li
              key={i}
              onClick={() => onSelect(venue)}
              className="px-3 py-2 hover:bg-emerald-50 cursor-pointer text-sm"
            >
              <p className="font-medium">{venue.name}</p>
              <p className="text-gray-500 text-xs">{venue.address}</p>
            </li>
          ))}
        </ul>
      )}

      {!loading && !searchError && hasSearched && results.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-2">未找到匹配的场馆，试试其他关键词或手动输入</p>
      )}

      <div className="border-t border-gray-200 pt-3">
        <p className="text-xs text-gray-500 mb-2">或手动输入场馆信息：</p>
        <input
          type="text"
          value={manualVenue.name}
          onChange={e => setManualVenue(prev => ({ ...prev, name: e.target.value }))}
          placeholder="场馆名称（如：三缺一麻将馆）"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="flex gap-2">
          <input
            type="text"
            value={manualVenue.address}
            onChange={e => setManualVenue(prev => ({ ...prev, address: e.target.value }))}
            placeholder="地址（如：成都市锦江区XX路XX号）"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            onClick={handleManualAdd}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200"
          >
            确认
          </button>
        </div>
      </div>
    </div>
  );
}
