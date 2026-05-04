# 约麻搭子 🀄

基于牌品信用的本地麻将搭子匹配平台。

## 技术栈

- **前端**：Next.js 16 (App Router) + Tailwind CSS
- **后端**：Supabase (PostgreSQL + Auth + RLS)
- **地图**：腾讯地图 JavaScript API
- **部署**：Vercel

## 快速开始

### 1. 克隆并安装

```bash
git clone <repo-url>
cd yue-ma-dazi
npm install
```

### 2. 配置 Supabase

1. 注册 [Supabase](https://supabase.com)，创建新项目
2. 在 SQL Editor 中执行 `schema.sql` 的全部内容
3. 启用手机号认证：Authentication → Providers → Phone → 配置短信服务商（阿里云短信等）
4. 复制项目 URL 和 anon key

### 3. 配置环境变量

复制 `.env.local.example` 为 `.env.local`，填入：

```
NEXT_PUBLIC_SUPABASE_URL=你的supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon key
NEXT_PUBLIC_TENCENT_MAP_KEY=你的腾讯地图key
```

腾讯地图 Key 申请：https://lbs.qq.com/

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 部署（Vercel）

1. Push 到 GitHub
2. 在 Vercel 中 import 该项目
3. 添加环境变量
4. 自动部署

## 项目结构

```
├── app/
│   ├── layout.tsx          # 根布局
│   ├── page.tsx            # 首页（约局列表）
│   ├── login/page.tsx      # 手机号登录
│   ├── create/page.tsx     # 发起约局
│   ├── games/[id]/
│   │   ├── page.tsx        # 约局详情
│   │   └── review/page.tsx # 局后评价
│   ├── profile/page.tsx    # 个人中心
│   ├── terms/page.tsx      # 用户协议
│   ├── privacy/page.tsx    # 隐私政策
│   └── auth/callback/      # Auth 回调
├── components/
│   ├── Navbar.tsx          # 导航栏
│   ├── GameCard.tsx        # 约局卡片
│   ├── SmokeBadge.tsx      # 吸烟偏好标签
│   ├── MapPicker.tsx       # 地图选址组件
│   └── ReviewForm.tsx      # 评价表单
├── lib/supabase/
│   ├── client.ts           # 浏览器端 Supabase 客户端
│   └── server.ts           # 服务端 Supabase 客户端
├── types/index.ts          # TypeScript 类型定义
├── schema.sql              # 数据库建表 SQL
└── middleware.ts            # Auth 路由守卫
```

## 核心功能

- ✅ 手机号实名注册
- ✅ 发布约局（时间/地点/玩法/人数/吸烟偏好）
- ✅ 麻将馆搜索与手动输入
- ✅ 加入约局（满员自动变更状态）
- ✅ 局后评价（守时度 + 逃单标记 + 行为标签）
- ✅ 逃单自动永久封禁
- ✅ 个人信用主页
- ✅ 禁止赌博声明
- ✅ RLS 数据安全策略

## 合规

- 禁止赌博声明置于用户协议首部
- 无任何支付/保证金模块
- 身份证号加密存储
- ICP 备案后方可正式运营
