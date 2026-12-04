import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The app has no backend of its own: every /api call goes to QS.terminal
// (/api/gnoesis/* and the shared /api/auth/*). In development Vite proxies
// them, so the session cookie stays same-origin. In production serve the
// built app behind the same domain as the QS.terminal API.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.GNOESIS_API_TARGET || 'http://127.0.0.1:8000'
  return {
    plugins: [react()],
    server: { port: 5190, proxy: { '/api': { target, changeOrigin: false } } },
    preview: { port: 5190, proxy: { '/api': { target, changeOrigin: false } } },
  }
})
