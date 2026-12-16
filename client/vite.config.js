import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import process from 'node:process';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const usePolling = env.VITE_USE_POLLING === 'true' || env.CHOKIDAR_USEPOLLING === 'true';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      watch: {
        usePolling,
        ...(usePolling ? { interval: 1500, binaryInterval: 3000 } : {}),
        ignored: ['**/node_modules/**', '**/.git/**', '**/dist/**'],
      },
      proxy: {
        '/api': {
          target: env.VITE_API_TARGET || process.env.VITE_API_TARGET || 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  };
});
