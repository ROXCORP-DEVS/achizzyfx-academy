import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createProxyMiddleware } from 'http-proxy-middleware'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000
const DIST = path.join(__dirname, 'dist')

const API_PROXY_TARGET = process.env.API_PROXY_TARGET || 'https://achizzyfx.com'

// No cookieDomainRewrite: the auth API sets aegis_session with Domain=.achizzyfx.com
// so the main site and this portal share one session. Rewriting it would pin the
// cookie to academy.achizzyfx.com and break that shared auth.
app.use('/api', createProxyMiddleware({
  target: API_PROXY_TARGET,
  changeOrigin: true,
  selfHandleResponse: false,
}))

app.use(express.static(DIST, { maxAge: '1y', immutable: true }))

app.get('/assets/*', (_req, res) => {
  res.sendFile(path.join(DIST, _req.path), { maxAge: '1y', immutable: true })
})

app.get('*', (_req, res) => {
  res.sendFile(path.join(DIST, 'index.html'))
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Academy web server running on port ${PORT}`)
  console.log(`API proxy: /api → ${API_PROXY_TARGET}`)
})
