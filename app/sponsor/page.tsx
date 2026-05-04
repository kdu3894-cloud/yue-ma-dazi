'use client';

import { useEffect, useState } from 'react';

export default function SponsorPage() {
  const [profile, setProfile] = useState<{ full_name?: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => {
      if (r.ok) r.json().then(d => setProfile(d));
    });
  }, []);

  return (
    <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">⚡ 充电支持</h1>
        <p className="text-sm text-gray-500 mt-2">
          约麻搭子靠爱发电，你的每一份支持都让这个平台走得更远
        </p>
      </div>

      <div className="grid gap-4">
        {/* 支付宝 */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <h3 className="font-bold text-gray-700 mb-3">💙 支付宝支持</h3>
          <div className="w-48 h-48 mx-auto bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/alipay-qr.png"
              alt="支付宝收款码"
              className="w-full h-full object-contain rounded-lg"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.innerHTML =
                  '<span class="text-gray-400 text-xs">请将支付宝收款码保存为<br/>public/alipay-qr.png</span>';
              }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-3">打开支付宝扫一扫，支持我们</p>
        </div>
      </div>

      <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-100">
        <p className="text-sm text-emerald-700">
          {profile?.full_name
            ? `${profile.full_name}，感谢你的每一份心意！`
            : '感谢你的每一份心意！'}
        </p>
        <p className="text-xs text-emerald-500 mt-1">
          所有赞助将用于服务器维护和产品改进
        </p>
      </div>
    </div>
  );
}
