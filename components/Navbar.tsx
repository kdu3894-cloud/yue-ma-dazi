'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<{ full_name?: string; role?: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => {
      if (r.ok) r.json().then(data => setProfile(data));
    });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (!profile) return null;

  const isAdmin = profile.role === 'admin';

  return (
    <>
      <nav className="bg-white/80 backdrop-blur-lg sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 h-12 flex items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-emerald-600">
            约麻搭子
          </Link>

          <div className="flex items-center gap-3 text-sm">
            {isAdmin && (
              <Link href="/admin" className="text-gray-400 hover:text-gray-600 text-xs">管理</Link>
            )}
{/* <Link href="/sponsor" className="text-amber-500 hover:text-amber-600 text-xs">充电</Link> */}
            <Link href="/profile" className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-xs">
              <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold">
                {(profile.full_name || '?')[0]}
              </span>
            </Link>
            <button onClick={handleLogout} className="text-gray-300 hover:text-gray-500 text-xs">退出</button>
          </div>
        </div>
      </nav>

      {/* 移动端底部 tab 栏 */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-gray-100 z-50">
        <div className="flex items-center justify-around h-14">
          {[
            { href: '/', label: '首页', icon: '🏠' },
            { href: '/create', label: '发起', icon: '➕' },
            { href: '/profile', label: '我的', icon: '👤' },
          ].map(tab => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 px-4 ${
                pathname === tab.href ? 'text-emerald-600' : 'text-gray-400'
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="sm:hidden h-14" />
    </>
  );
}
