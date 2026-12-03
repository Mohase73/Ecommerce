module.exports = {
  apps: [
    {
      name: 'digital-store',
      cwd: __dirname + '/backend',
      script: 'index.js',
      env: { NODE_ENV: 'production', PORT: 8510, TZ: 'UTC' },
      max_memory_restart: '300M',
    },
  ],
};
