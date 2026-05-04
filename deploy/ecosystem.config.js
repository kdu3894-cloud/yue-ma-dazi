module.exports = {
  apps: [{
    name: 'yue-ma-dazi',
    script: 'server.js',
    env: {
      PORT: 3000,
      HOSTNAME: '0.0.0.0',
    },
    autorestart: true,
    max_memory_restart: '500M',
  }],
};
