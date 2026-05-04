export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4 prose prose-sm">
      <h1>隐私政策</h1>
      <p>最后更新：2026年5月</p>

      <h2>一、信息收集</h2>
      <p>我们收集以下信息：</p>
      <ul>
        <li><strong>手机号</strong>：用于账户注册与登录验证</li>
        <li><strong>真实姓名、身份证号</strong>：用于实名认证，加密存储</li>
        <li><strong>位置信息</strong>：用于场馆搜索功能</li>
        <li><strong>约局记录与评价数据</strong>：用于牌品信用体系计算</li>
      </ul>

      <h2>二、信息使用</h2>
      <ul>
        <li>身份证号仅用于实名验证，以加密（哈希）形式存储</li>
        <li>手机号仅用于登录和必要的安全通知</li>
        <li>牌品评价数据会在用户个人主页公开展示</li>
      </ul>

      <h2>三、信息共享</h2>
      <p>我们不会将您的个人信息出售或共享给第三方，除非：</p>
      <ul>
        <li>获得您的明确授权</li>
        <li>法律法规要求或政府机关依法要求</li>
      </ul>

      <h2>四、数据安全</h2>
      <p>用户数据存储于 Supabase（AWS 数据中心），使用 PostgreSQL 行级安全策略（RLS）保护数据访问。身份证号以密文形式存储。</p>

      <h2>五、您的权利</h2>
      <p>您可以随时：</p>
      <ul>
        <li>查看和修改个人资料</li>
        <li>删除账户（联系客服）</li>
        <li>对封禁决定提出申诉</li>
      </ul>
    </div>
  );
}
