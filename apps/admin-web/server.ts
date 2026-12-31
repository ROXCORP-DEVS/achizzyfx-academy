import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createProxyMiddleware } from 'http-proxy-middleware'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const DIST = path.join(__dirname, 'dist')

// Proxy /api to the Academy API
const API_TARGET = process.env.VITE_API_URL || 'https://achizzyfx-api-production.up.railway.app'

app.use('/api', createProxyMiddleware({
  target: API_TARGET,
  changeOrigin: true,
  xfwd: true,
  selfHandleResponse: false,
}))

const INDEX = path.join(DIST, 'index.html')
const NO_CACHE = 'no-cache, no-store, must-revalidate'

app.use(express.static(DIST, {
  maxAge: '1y',
  immutable: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', NO_CACHE)
  },
}))

app.get('*', (_req, res) => {
  res.sendFile(INDEX, { headers: { 'Cache-Control': NO_CACHE } })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Admin web server running on port ${PORT}`)
  console.log(`API proxy: /api → ${API_TARGET}`)
})