# 部署指南

## 一、服务器准备

推荐配置：**2核4G Linux 服务器**（阿里云/腾讯云/华为云均可）

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Docker
curl -fsSL https://get.docker.com | sudo bash
sudo usermod -aG docker $USER
# 退出重新登录使权限生效

# 安装 Node.js（本地构建用）
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx
```

## 二、上传项目

将项目文件夹上传到服务器 `/opt/yue-ma-dazi/`

```bash
# 本地打包（排除 node_modules）
tar --exclude='node_modules' --exclude='.next' -czf yue-ma-dazi.tar.gz yue-ma-dazi/

# 上传到服务器
scp yue-ma-dazi.tar.gz root@你的服务器IP:/opt/
ssh root@你的服务器IP
cd /opt && tar -xzf yue-ma-dazi.tar.gz
```

## 三、配置环境变量

```bash
cd /opt/yue-ma-dazi
cp .env.production .env.local
nano .env.local
```

填入真实的 Supabase 和腾讯地图 Key。

## 四、启动服务

```bash
cd /opt/yue-ma-dazi

# 构建并启动
docker compose up -d --build

# 查看日志
docker compose logs -f

# 检查服务
curl http://localhost:3000
```

## 五、配置 Nginx

```bash
sudo cp nginx.conf /etc/nginx/sites-available/yue-ma-dazi
sudo ln -s /etc/nginx/sites-available/yue-ma-dazi /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

修改 `nginx.conf` 中的 `your-domain.com` 为真实域名。

## 六、SSL 证书（Let's Encrypt）

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 七、更新部署

```bash
cd /opt/yue-ma-dazi
git pull
docker compose up -d --build
```

## 常见问题

### Supabase 在国内被墙
两个方案：
1. **自建 Supabase**：`git clone https://github.com/supabase/supabase && cd supabase/docker && docker compose up -d`
2. **代理模式**：取消 nginx.conf 中 Supabase 代理部分的注释，通过服务器转发 API 请求

### 端口被占用
`sudo lsof -i :3000` → `sudo kill -9 PID`

### 数据库迁移
在 Supabase SQL Editor 中执行 `schema.sql` 中的所有语句。
