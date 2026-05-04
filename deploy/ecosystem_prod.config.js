module.exports = {
  apps: [{
    name: 'yue-ma-dazi',
    script: 'server.js',
    env: {
      PORT: 3000,
      HOSTNAME: '0.0.0.0',
      MYSQL_HOST: 'rm-bp14k5d7b3911hb7rno.mysql.rds.aliyuncs.com',
      MYSQL_PORT: '3306',
      MYSQL_USER: 'male',
      MYSQL_PASSWORD: 'Aa4597@xue',
      MYSQL_DATABASE: 'yue_ma_dazi',
      JWT_SECRET: 'yM0P/OmcwSFkXoNNSzqUaY8hO7oXMdQAYYxmWVakIG5nT0uWbrZp0uYXDZIdOGSj',
      NEXT_PUBLIC_TENCENT_MAP_KEY: 'HGFBZ-JG5WZ-PSGXU-ZESSG-NCDVK-DFF57',
    },
    autorestart: true,
    max_memory_restart: '500M',
  }],
};
