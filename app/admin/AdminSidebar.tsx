'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: '概览', icon: '📊' },
  { href: '/admin/contacts', label: '账号申请', icon: '📞' },
  { href: '/admin/users', label: '用户管理', icon: '👥' },
  { href: '/admin/games', label: '约局管理', icon: '🎲' },
  { href: '/admin/reviews', label: '评价管理', icon: '⭐' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-48 sm:w-56 bg-white border-r border-gray-200 shrink-0 hidden sm:block">
      <div className="p-4 border-b border-gray-100">
        <p className="text-sm font-bold text-gray-800">管理后台</p>
      </div>
      <nav className="p-3 space-y-1">
        {links.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
              pathname === link.href
                ? 'bg-emerald-50 text-emerald-700 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-100 mt-auto hidden sm:block">
        <Link href="/" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-600">
          ← 返回前台
        </Link>
      </div>

      {/* 移动端底部导航 */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex-1 text-center py-2 text-xs ${
                pathname === link.href
                  ? 'text-emerald-600 font-medium'
                  : 'text-gray-400'
              }`}
            >
              <span className="block text-lg">{link.icon}</span>
              {link.label}
            </Link>
          ))}
          <Link href="/" className="flex-1 text-center py-2 text-xs text-gray-400">
            <span className="block text-lg">🏠</span>
            返回前台
          </Link>
        </div>
      </div>
    </aside>
  );
}
