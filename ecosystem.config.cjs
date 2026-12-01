module.exports = {
  apps: [
    {
      name: 'notutorr-api',
      script: './dist-server/server.cjs',
      instances: 'max',
      exec_mode: 'cluster',
      max_memory_restart: '750M',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3031,
      },
    },
  ],
};
