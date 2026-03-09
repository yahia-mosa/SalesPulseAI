import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  
  // In Docker, this will be http://salespulse-api:8080
  // Locally, it defaults to http://localhost:5244
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:5244';

  return {
    plugins: [react()],
    server: {
      host: true, // Needed for Docker mapping
      port: 5173,
      watch: {
        usePolling: true // Needed for some Docker environments
      },
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
        }
      }
    }
  };
});