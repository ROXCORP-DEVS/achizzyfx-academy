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

app.use(express.static(DIST, { maxAge: '1y', immutable: true }))

app.get('/assets/*', (_req, res) => {
  res.sendFile(path.join(DIST, _req.path), { maxAge: '1y', immutable: true })
})

app.get('*', (_req, res) => {
  res.sendFile(path.join(DIST, 'index.html'))
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Academy web server running on port ${PORT}`)
  console.log(`API proxy: /api/v1 → ${LMS_PROXY_TARGET}`)
  console.log(`API proxy: /api    → ${API_PROXY_TARGET}`)
})
