import type { Metadata } from "next";
import "./globals.css";
import NavbarWrapper from "@/components/NavbarWrapper";

export const metadata: Metadata = {
  title: "约麻搭子 - 牌品信用麻将搭子平台",
  description: "基于牌品信用的本地麻将搭子匹配平台，实名认证、黑名单体系、吸烟偏好前置。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full bg-[#f8faf9] text-gray-800 flex flex-col">
        <NavbarWrapper />
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-4 sm:py-6 pb-20 sm:pb-6">
          {children}
        </main>
      </body>
    </html>
  );
}
