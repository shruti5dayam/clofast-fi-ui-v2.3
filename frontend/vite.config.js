import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// CloFast Financial Intelligence — V5A local development config.
// The approved V4.2 React UI now proxies /api to the local FastAPI ingestion
// service and keeps the existing /ollama proxy for the assistant.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const ollamaBaseUrl = env.VITE_OLLAMA_BASE_URL || 'http://localhost:11434';
  const backendBaseUrl = env.VITE_BACKEND_BASE_URL || 'http://localhost:8000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      host: '0.0.0.0',
      allowedHosts: ['terminal.local'],
      proxy: {
        // V5A real-upload backend. Browser calls /api/v1/* and Vite forwards
        // to the local FastAPI service. This keeps the V4.2 UI unchanged.
        '/api': {
          target: backendBaseUrl,
          changeOrigin: true,
        },

        // Browser calls "/ollama/api/chat" (see src/services/ai/ollamaProvider.js);
        // Vite forwards it to the real Ollama server. Dev-server only — this
        // proxy is not available under `vite preview` or a static build.
        '/ollama': {
          target: ollamaBaseUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ollama/, ''),
        },
      },
    },
  };
});
