import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createProxyMiddleware } from 'http-proxy-middleware'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000
const DIST = path.join(__dirname, 'dist')

// Single upstream: Academy's own Fastify API (identity, LMS, signals, billing)
const LMS_PROXY_TARGET = process.env.LMS_PROXY_TARGET || 'https://achizzyfx-api-production.up.railway.app'

function upstream(target: string, label: string) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    xfwd: true,
    selfHandleResponse: false,
    on: {
      error: (err: Error) => {
        console.error(`[proxy] ${label} upstream ${target} failed: ${err.message}`)
      },
    },
  })
}

const lms = upstream(LMS_PROXY_TARGET, 'lms')

// All /api routes go to the Academy API
app.use('/api', lms)

// No cookieDomainRewrite. The Academy API sets `academy_session`
// with no Domain attribute, so the browser stores it host-only on academy.achizzyfx.com.

const INDEX = path.join(DIST, 'index.html')
const NO_CACHE = 'no-cache, no-store, must-revalidate'

app.use(express.static(DIST, {
  maxAge: '1y',
  immutable: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', NO_CACHE)
  },
}))

app.get('/assets/*', (_req, res) => {
  res.status(404).type('text/plain').send('Asset not found')
})

app.get('*', (_req, res) => {
  res.sendFile(INDEX, { headers: { 'Cache-Control': NO_CACHE } }, (err) => {
    if (err && !res.headersSent) res.status(500).end()
  })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Academy web server running on port ${PORT}`)
  console.log(`API proxy: /api → ${LMS_PROXY_TARGET}`)
})