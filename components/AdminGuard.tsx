'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

export default function AdminGuard({ children }: { children: ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(r => {
      if (!r.ok) { router.push('/login'); return; }
      r.json().then(data => {
        if (data.role !== 'admin') { router.push('/'); return; }
        setAllowed(true);
        setLoading(false);
      });
    });
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-gray-400">验证权限...</div>;
  }

  if (!allowed) return null;

  return <>{children}</>;
}
