import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createProxyMiddleware } from 'http-proxy-middleware'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000
const DIST = path.join(__dirname, 'dist')

// Two upstreams share the /api namespace:
//   /api/v1  → this academy's own Fastify API (LMS: curriculum, lessons, progress)
//   /api/*   → the shared auth + billing host, which owns sessions and entitlements
const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'https://achizzyfx.com'
const LMS_PROXY_TARGET = process.env.LMS_PROXY_TARGET || 'https://achizzyfx-api-production.up.railway.app'

function upstream(target: string, label: string) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    xfwd: true,
    selfHandleResponse: false,
    // A stopped or unreachable upstream must not hang the request or take the SPA down.
    // v3 exposes events through this `on` option; the returned middleware has no .on().
    on: {
      error: (err: Error) => {
        console.error(`[proxy] ${label} upstream ${target} failed: ${err.message}`)
      },
    },
  })
}

const lms = upstream(LMS_PROXY_TARGET, 'lms')
const auth = upstream(API_PROXY_TARGET, 'auth/billing')

// Dispatched from a pathless middleware on purpose. Mounted as app.use('/api/v1', …),
// Express strips the prefix from req.url before the proxy reads it, so the LMS would
// receive /lms/catalog and the auth host would receive /me.
app.use((req, res, next) => {
  if (!req.url.startsWith('/api')) return next()
  return (req.url.startsWith('/api/v1') ? lms : auth)(req, res, next)
})

// No cookieDomainRewrite or cookie handling on either rule: the auth API sets
// aegis_session with Domain=.achizzyfx.com so the main site and this portal share one
// session, and the LMS API verifies that same cookie to identify the member. Stripping
// it would leave the LMS anonymous; rewriting it would break the shared sign-in.

const INDEX = path.join(DIST, 'index.html')
const NO_CACHE = 'no-cache, no-store, must-revalidate'

// Content-hashed assets are safe to cache forever, but a new build changes their
// filenames — so index.html must never be cached. Serving it immutable pinned
// clients to stale HTML that requests deleted chunks, producing ENOENT floods.
app.use(express.static(DIST, {
  maxAge: '1y',
  immutable: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', NO_CACHE)
  },
}))

// A request for a hashed asset that isn't on disk is genuinely gone (stale client).
// Return 404 so the SPA reloads fresh HTML instead of throwing ENOENT → 500.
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
  console.log(`API proxy: /api/v1 → ${LMS_PROXY_TARGET}`)
  console.log(`API proxy: /api    → ${API_PROXY_TARGET}`)
})
