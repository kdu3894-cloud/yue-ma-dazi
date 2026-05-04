// 创建管理员账号：admin / 123456789
// 运行方式：node scripts/create-admin.js
// 需要 .env.local 中设置 NEXT_PUBLIC_SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY

const { createClient } = require('@supabase/supabase-js');
const path = require('path');
const fs = require('fs');

async function main() {
  const envPath = path.join(__dirname, '..', '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf-8');

  const url = envContent.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)?.[1]?.trim();
  const serviceKey = envContent.match(/SUPABASE_SERVICE_ROLE_KEY=(.+)/)?.[1]?.trim();

  if (!url || !serviceKey) {
    console.error('请在 .env.local 中添加 SUPABASE_SERVICE_ROLE_KEY（从 Supabase Dashboard → Settings → API → service_role key 获取）');
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const email = 'admin@yue-ma-dazi.local';
  const password = '123456789';

  // 先检查是否已存在
  const { data: existing } = await supabase.auth.admin.listUsers();
  const found = existing?.users?.find(u => u.email === email);

  let userId;
  if (found) {
    console.log('管理员用户已存在，更新密码...');
    userId = found.id;
    await supabase.auth.admin.updateUserById(userId, { password });
  } else {
    console.log('创建管理员用户...');
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) {
      console.error('创建失败:', error.message);
      process.exit(1);
    }
    userId = data.user.id;
  }

  // 确保 profile 存在且 role 为 admin
  const { data: profile } = await supabase.from('profiles').select('id').eq('id', userId).single();
  if (!profile) {
    await supabase.from('profiles').insert({
      id: userId,
      full_name: 'admin',
      id_card: '',
      role: 'admin',
    });
  } else {
    await supabase.from('profiles').update({ role: 'admin' }).eq('id', userId);
  }

  console.log(`管理员账号已就绪：`);
  console.log(`  账号名: admin`);
  console.log(`  密码: 123456789`);
}

main();
