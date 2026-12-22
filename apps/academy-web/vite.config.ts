import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: '/',
  build: {
    sourcemap: false,
    minify: true,
    chunkSizeWarningLimit: 300,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/react-router-dom')) return 'vendor'
          if (id.includes('node_modules/@radix-ui')) return 'ui'
          if (id.includes('node_modules/@tanstack')) return 'query'
          if (id.includes('node_modules/lucide-react')) return 'icons'
        },
      },
    },
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5180,
    strictPort: true,
    proxy: {
      // Mirrors the dispatch in server.ts: /api/v1 is this repo's LMS API, every
      // other /api path belongs to the shared auth/billing host. Key order matters
      // — Vite matches the more specific prefix first.
      // Cookie sign-in cannot complete against localhost (aegis_session is scoped
      // to .achizzyfx.com), so test auth flows on the deployed subdomain.
      '/api/v1': {
        target: process.env.LMS_PROXY_TARGET || 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api': {
        target: process.env.API_PROXY_TARGET || 'https://achizzyfx.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 5180,
  },
})
