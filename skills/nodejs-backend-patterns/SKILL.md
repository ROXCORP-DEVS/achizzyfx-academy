---
name: nodejs-backend-patterns
description: Build production-ready Node.js backend services with Express 5 and Fastify 5, covering middleware, error handling, authentication, database integration (PostgreSQL with raw pg and Drizzle ORM), Redis caching, cron jobs, Telegram Bot integration, and Railway deployment. Use when creating REST APIs, microservices, or backend infrastructure for AegisBot (Express 5) or AchizzyFX Academy (Fastify 5).
---

# Node.js Backend Patterns (2025/2026)

Comprehensive guidance for building scalable, maintainable, and production-ready Node.js backends using **Express 5** and **Fastify 5**, with real-world patterns for PostgreSQL, Redis, Telegram Bots, cron scheduling, and Railway deployment.

## Use this skill when

- Building REST APIs with Express 5 or Fastify 5
- Setting up PostgreSQL with raw `pg` pool or Drizzle ORM
- Implementing Redis caching and session management with ioredis
- Creating authentication flows (JWT, session cookies)
- Integrating Telegram Bot API (webhooks, Mini Apps)
- Scheduling background tasks with node-cron
- Configuring security (Helmet CSP, rate limiting, CORS)
- Deploying to Railway (Docker, monorepo, multi-service)
- Writing TypeScript with native `--experimental-strip-types`
- Designing middleware, hooks, decorators, or plugin architectures

## Do not use this skill when

- The task is unrelated to Node.js backend development
- The project uses a different runtime (Deno, Bun-specific APIs)
- You need frontend-only patterns (use a frontend skill instead)

## Instructions

- Clarify goals, constraints, and required inputs before generating code.
- Match the framework (Express 5 vs Fastify 5) to the target project.
- Apply security best practices by default (Helmet, rate limiting, input validation).
- Prefer async/await with native Promise handling over callback patterns.
- If detailed examples are required, open `resources/implementation-playbook.md`.

---

## 1. Runtime & TypeScript Setup

### Node.js Version Requirements

- **Express 5**: Requires Node.js 18+. Follow the LTS schedule (v20 LTS through April 2026, v22 LTS through April 2027).
- **Fastify 5**: Requires Node.js 18+. Same LTS alignment.

### Native TypeScript Execution (Node 22.6+)

```bash
# Run .ts files directly without ts-node or transpilation
node --experimental-strip-types src/server.ts

# In package.json scripts
{
  "scripts": {
    "dev": "node --experimental-strip-types --watch src/server.ts",
    "start": "node --experimental-strip-types src/server.ts"
  }
}
```

**Caveats**: No enum support (use `const` objects or `as const`), no namespaces, no `emitDecoratorMetadata`. Use type-only imports for type-only dependencies: `import type { Pool } from 'pg'`.

### tsconfig.json (strip-types compatible)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "noEmit": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src/**/*"]
}
```

---

## 2. Express 5 Patterns (AegisBot Stack)

### Key Changes from Express 4

1. **Removed regex-based routes** -- ReDoS prevention. Routes like `/user/:id(\\d+)` no longer work. Use middleware validation instead.
2. **Full Promise support** -- Returned rejected Promises are auto-caught by the error handler. No more `try-catch` wrappers in every route.
3. **Wildcard `*` routes** now properly capture parameters via `req.params`.
4. **Body parser `extended`** defaults to `false` (was `true` in Express 4).
5. **`res.json()`** no longer accepts `null` as a valid argument without explicit handling.

### Express 5 Server Bootstrap

```typescript
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';

const app = express();

// Security & performance
app.use(helmet());
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// Body parsing — extended defaults to false in Express 5
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false }));

// Routes
app.use('/api/v1', apiRouter);

// Global error handler — catches rejected Promises automatically in Express 5
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err.message, err.stack);
  const status = (err as any).statusCode ?? 500;
  res.status(status).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
  });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`AegisBot API running on :${PORT}`));
```

### Express 5 Async Route (No try-catch needed)

```typescript
// Express 5 auto-catches rejected Promises — no wrapper needed
router.get('/users/:id', async (req, res) => {
  const user = await db.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
  if (!user.rows[0]) {
    const err = new Error('User not found');
    (err as any).statusCode = 404;
    throw err; // Automatically caught by error handler
  }
  res.json(user.rows[0]);
});

// Wildcard with param capture (new in Express 5)
app.get('/files/*path', (req, res) => {
  // req.params.path captures everything after /files/
  res.sendFile(req.params.path, { root: './uploads' });
});
```

### Express 5 Middleware Pattern (replaces regex routes)

```typescript
// Instead of removed regex routes like /user/:id(\\d+)
// Use a validation middleware:
const validateId = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID format' });
  }
  next();
};

router.get('/user/:id', validateId, async (req, res) => {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
  res.json(result.rows[0]);
});
```

### AegisBot Stack: pg Pool (Raw SQL)

```typescript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

// Query helper with typed results
async function query<T extends Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}

// Transaction pattern
async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

### AegisBot Stack: Redis Caching with ioredis

```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  retryStrategy(times) {
    return Math.min(times * 200, 5000);
  },
});

// Cache-aside pattern
async function cachedQuery<T>(key: string, ttl: number, fetcher: () => Promise<T>): Promise<T> {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached) as T;

  const data = await fetcher();
  await redis.set(key, JSON.stringify(data), 'EX', ttl);
  return data;
}

// Invalidate pattern
async function invalidatePattern(pattern: string): Promise<void> {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

### AegisBot Stack: node-cron Scheduled Tasks

```typescript
import cron from 'node-cron';

// Cleanup expired sessions every hour
cron.schedule('0 * * * *', async () => {
  console.log('[CRON] Cleaning expired sessions...');
  await pool.query("DELETE FROM sessions WHERE expires_at < NOW()");
});

// Daily summary at 9:00 AM UTC
cron.schedule('0 9 * * *', async () => {
  console.log('[CRON] Sending daily summary...');
  const stats = await pool.query(`
    SELECT COUNT(*) as total_users,
           COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '1 day') as new_today
    FROM users
  `);
  await bot.sendMessage(ADMIN_CHAT_ID, `Daily stats: ${JSON.stringify(stats.rows[0])}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  cron.getTasks().forEach(task => task.stop());
  await pool.end();
  redis.disconnect();
  process.exit(0);
});
```

### AegisBot Stack: Telegram Bot Integration

```typescript
import TelegramBot from 'node-telegram-bot-api';

// Webhook mode (production)
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN!);
if (process.env.NODE_ENV === 'production') {
  await bot.setWebhook(`${process.env.RAILWAY_PUBLIC_DOMAIN}/webhook/telegram`);
}

// Webhook endpoint in Express
app.post('/webhook/telegram', (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

// Mini App data validation
import crypto from 'node:crypto';

function validateMiniAppData(initData: string): Record<string, unknown> | null {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(process.env.TELEGRAM_BOT_TOKEN!)
    .digest();

  const computed = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  if (computed !== hash) return null;
  return JSON.parse(params.get('user') || '{}');
}

// Command handler pattern
bot.onText(/\/start(?:\s+(.*))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const deepLinkParam = match?.[1]; // /start ref123
  await bot.sendMessage(chatId, 'Welcome to AegisBot!', {
    reply_markup: { inline_keyboard: [[{ text: 'Open App', web_app: { url: `${process.env.APP_URL}/mini` } }]] },
  });
});
```

---

## 3. Fastify 5 Patterns (AchizzyFX Academy Stack)

### Key Fastify 5 Concepts

1. **Type Provider System** -- Pluggable type inference from Zod, TypeBox, or json-schema-to-ts schemas.
2. **Plugin Architecture** -- Everything is a plugin. Use `fastify-plugin` to break encapsulation for shared decorators.
3. **Decorators** -- Attach shared state/methods to the Fastify instance (`fastify.authenticateJwt`, `fastify.requireRole`).
4. **Hooks** -- Lifecycle hooks: `onRequest`, `preParsing`, `preHandler`, `onResponse`, `onError`, `onSend`.
5. **Schema-based Validation** -- Declarative JSON Schema for request validation and response serialization.
6. **Auto-generated Docs** -- `@fastify/swagger` + `@fastify/swagger-ui` for OpenAPI.

### Fastify 5 Server Bootstrap

```typescript
import Fastify from 'fastify';
import { validatorCompiler, serializerCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { z } from 'zod';

const app = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { translateTime: 'HH:MM:ss Z', ignore: 'pid,hostname' },
    },
  },
});

// Zod type provider
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Register plugins
await app.register(import('@fastify/cors'), { origin: true, credentials: true });
await app.register(import('@fastify/helmet'), { contentSecurityPolicy: false });
await app.register(import('@fastify/swagger'), {
  openapi: { info: { title: 'AchizzyFX Academy', version: '1.0.0' } },
});
await app.register(import('@fastify/swagger-ui'), { routePrefix: '/docs' });
await app.register(import('@fastify/jwt'), { secret: process.env.JWT_SECRET! });
await app.register(import('@fastify/rate-limit'), { max: 100, timeWindow: '1 minute' });

// Start
await app.listen({ port: Number(process.env.PORT) || 3000, host: '0.0.0.0' });
```

### Fastify 5 Typed Routes with Zod

```typescript
const app = Fastify().withTypeProvider<ZodTypeProvider>();

app.post('/api/auth/login', {
  schema: {
    tags: ['auth'],
    body: z.object({
      email: z.string().email(),
      password: z.string().min(8),
    }),
    response: {
      200: z.object({
        token: z.string(),
        user: z.object({ id: z.string(), email: z.string(), role: z.string() }),
      }),
      401: z.object({ error: z.string() }),
    },
  },
}, async (request, reply) => {
  const { email, password } = request.body; // Fully typed from Zod schema
  // ... authentication logic
  return reply.status(200).send({ token, user });
});
```

### Fastify 5 Plugin Architecture with fastify-plugin

```typescript
import fp from 'fastify-plugin';

// Database plugin — breaks encapsulation so all routes can access fastify.db
const drizzlePlugin = fp(async (fastify) => {
  const db = drizzle(pool, { schema });
  fastify.decorate('db', db);

  fastify.addHook('onClose', async () => {
    await pool.end();
  });
}, { name: 'drizzle-orm' });

// Auth decorator plugin
const authPlugin = fp(async (fastify) => {
  fastify.decorate('authenticateJwt', async function (request, reply) {
    try {
      const decoded = request.jwtVerify();
      request.user = decoded;
    } catch {
      reply.status(401).send({ error: 'Invalid or expired token' });
    }
  });

  fastify.decorate('requireRole', function (...roles: string[]) {
    return async function (request, reply) {
      if (!roles.includes(request.user.role)) {
        reply.status(403).send({ error: 'Insufficient permissions' });
      }
    };
  });
}, { name: 'auth-decorators', dependencies: ['fastify-jwt'] });

await app.register(drizzlePlugin);
await app.register(authPlugin);
```

### Fastify 5 Hooks System

```typescript
// Request timing
app.addHook('onRequest', async (request) => {
  (request as any).startTime = performance.now();
});

app.addHook('onResponse', async (request, reply) => {
  const duration = (performance.now() - (request as any).startTime).toFixed(2);
  reply.header('X-Response-Time', `${duration}ms`);
  request.log.info({ duration, method: request.method, url: request.url }, 'request completed');
});

// Auth hook on protected routes
app.addHook('preHandler', async (request, reply) => {
  await request.authenticateJwt(request, reply);
});

// Global error handler
app.setErrorHandler((error, request, reply) => {
  request.log.error(error);
  const statusCode = error.statusCode ?? 500;
  reply.status(statusCode).send({
    error: statusCode >= 500 ? 'Internal Server Error' : error.message,
  });
});
```

### AchizzyFX Academy Stack: Drizzle ORM

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { pgTable, uuid, varchar, text, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';
import { eq, and, desc } from 'drizzle-orm';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool);

// Schema definition
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 50 }).default('student').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const courses = pgTable('courses', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Query patterns
const activeCourses = await db
  .select()
  .from(courses)
  .where(eq(courses.isActive, true))
  .orderBy(desc(courses.createdAt))
  .limit(20);

// Insert with returning
const [newUser] = await db
  .insert(users)
  .values({ email, passwordHash, role: 'student' })
  .returning();

// Transaction
await db.transaction(async (tx) => {
  const [enrollment] = await tx
    .insert(enrollments)
    .values({ userId, courseId })
    .returning();
  await tx.update(courses)
    .set({ updatedAt: new Date() })
    .where(eq(courses.id, courseId));
});
```

### Drizzle Migrations

```bash
# Generate migrations from schema changes
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate

# Studio for visual inspection
npx drizzle-kit studio

# drizzle.config.ts
import { defineConfig } from 'drizzle-kit';
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL! },
});
```

### AchizzyFX Academy Stack: Swagger Auto-Docs

```typescript
// After registering @fastify/swagger and @fastify/swagger-ui:
// Access auto-generated API docs at /docs

// Each route contributes to the OpenAPI spec via schema.tags and schema.summary:
app.get('/api/courses', {
  schema: {
    tags: ['courses'],
    summary: 'List all active courses',
    querystring: z.object({
      page: z.coerce.number().default(1),
      limit: z.coerce.number().default(20).max(100),
    }),
    response: {
      200: z.object({
        data: z.array(courseSchema),
        total: z.number(),
        page: z.number(),
      }),
    },
  },
}, async (request) => {
  const { page, limit } = request.query;
  // ...
});
```

---

## 4. Security Patterns (Both Frameworks)

### Helmet CSP Configuration

```typescript
// Express 5
import helmet from 'helmet';
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", process.env.API_URL!],
    },
  },
  crossOriginEmbedderPolicy: false, // Needed for Telegram Mini App
}));

// Fastify 5
await app.register(import('@fastify/helmet'), {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
    },
  },
});
```

### Rate Limiting

```typescript
// Express 5 — express-rate-limit
import rateLimit from 'express-rate-limit';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip ?? 'unknown',
  skip: (req) => req.path === '/health',
});
app.use('/api/', apiLimiter);

// Fastify 5 — @fastify/rate-limit (already registered above)
// Per-route override:
app.post('/api/auth/login', {
  config: { rateLimit: { max: 5, timeWindow: '15 minutes' } },
}, async (request, reply) => { /* ... */ });
```

### Session Cookies

```typescript
// For cookie-based sessions (when not using JWT)
import cookie from '@fastify/cookie'; // Fastify
import cookieParser from 'cookie-parser'; // Express

// Set secure cookie
reply.setCookie('session', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60, // 7 days
});
```

---

## 5. Redis Patterns (Both Frameworks)

### ioredis Setup with Connection Resilience

```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: true,
  retryStrategy(times) {
    if (times > 10) return null; // Stop retrying
    return Math.min(times * 200, 5000);
  },
});

redis.on('error', (err) => console.error('[REDIS]', err.message));
redis.on('connect', () => console.log('[REDIS] Connected'));

await redis.connect();
```

### Distributed Lock Pattern

```typescript
async function withLock<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T | null> {
  const token = crypto.randomUUID();
  const acquired = await redis.set(`lock:${key}`, token, 'EX', ttl, 'NX');
  if (!acquired) return null;

  try {
    return await fn();
  } finally {
    // Only release if we still own the lock
    const script = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`;
    await redis.eval(script, 1, `lock:${key}`, token);
  }
}
```

### Redis as Fastify Decorator

```typescript
const redisPlugin = fp(async (fastify) => {
  fastify.decorate('redis', redis);
  fastify.addHook('onClose', async () => { redis.disconnect(); });
}, { name: 'redis' });
```

---

## 6. Railway Deployment Patterns

### Monorepo Structure

```
project-root/
  packages/
    aegisbot/          # Express 5 service
      src/
      package.json
    academy-api/       # Fastify 5 service
      src/
      package.json
    shared/            # Shared types, utils
      src/
      package.json
  docker/
    Dockerfile.aegisbot
    Dockerfile.academy
  railway.toml         # Railway config
  package.json         # Workspace root
```

### Dockerfile (Multi-stage, for each service)

```dockerfile
# Dockerfile.aegisbot
FROM node:22-slim AS base
RUN corepack enable

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
COPY packages/shared/package.json packages/shared/
COPY packages/aegisbot/package.json packages/aegisbot/
RUN pnpm install --frozen-lockfile --prod=false

FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# No build step needed with --experimental-strip-types

FROM base AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 3000
CMD ["node", "--experimental-strip-types", "packages/aegisbot/src/server.ts"]
```

### railway.toml

```toml
[build]
builder = "dockerfile"
dockerfilePath = "docker/Dockerfile.aegisbot"

[deploy]
numReplicas = 1
healthcheckPath = "/health"
healthcheckTimeout = 100
restartPolicyType = "on_failure"
restartPolicyMaxRetries = 3
```

### Health Check Endpoint

```typescript
// Express 5
app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'error', message: (err as Error).message });
  }
});

// Fastify 5
app.get('/health', async (_request, reply) => {
  try {
    await db.execute(sql`SELECT 1`);
    await redis.ping();
    return { status: 'ok', timestamp: new Date().toISOString() };
  } catch (err) {
    return reply.status(503).send({ status: 'error', message: (err as Error).message });
  }
});
```

### Environment Variables (Railway)

```bash
# Shared
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
NODE_ENV=production

# AegisBot
TELEGRAM_BOT_TOKEN=...
RAILWAY_PUBLIC_DOMAIN=...

# AchizzyFX Academy
JWT_SECRET=...
APP_URL=https://academy.achizzyfx.com
```

---

## 7. Common Patterns (Both Frameworks)

### Structured Error Classes

```typescript
class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR',
  ) {
    super(message);
    this.name = 'AppError';
  }
}

class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}
```

### Graceful Shutdown (Both Frameworks)

```typescript
const shutdown = async (signal: string) => {
  console.log(`[SHUTDOWN] Received ${signal}, closing gracefully...`);

  // Stop accepting new requests
  await app.close();

  // Close database connections
  await pool.end();

  // Close Redis
  redis.disconnect();

  // Stop cron jobs
  cron.getTasks().forEach(task => task.stop());

  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
```

### Request Logging Middleware

```typescript
// Express 5
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Fastify 5 — built-in via Pino logger (configured in bootstrap)
// Additional context:
app.addHook('onRequest', async (request) => {
  request.log.info({ method: request.method, url: request.url }, 'incoming request');
});
```

---

## 8. Project-Specific Quick Reference

### AegisBot (Express 5)

| Concern | Package | Pattern |
|---------|---------|---------|
| Framework | `express@5` | Express 5 with auto Promise catching |
| Database | `pg` | Raw SQL with Pool, typed query helper |
| Cache | `ioredis` | Cache-aside, distributed locks |
| Bot | `node-telegram-bot-api` | Webhook mode, Mini App validation |
| Cron | `node-cron` | Scheduled cleanup, daily reports |
| Security | `helmet`, `compression` | CSP headers, gzip |
| Runtime | Node 22+ | `--experimental-strip-types` |

### AchizzyFX Academy (Fastify 5)

| Concern | Package | Pattern |
|---------|---------|---------|
| Framework | `fastify@5` | Plugin architecture, Zod type provider |
| ORM | `drizzle-orm` | Schema definition, migrations, transactions |
| Validation | `zod` + `@fastify/type-provider-zod` | Schema-based request/response validation |
| Auth | `@fastify/jwt` | Decorators: authenticateJwt, requireRole |
| Docs | `@fastify/swagger` + `@fastify/swagger-ui` | Auto-generated OpenAPI at /docs |
| Cache | `ioredis` | Decorated on Fastify instance |
| Security | `@fastify/helmet`, `@fastify/rate-limit` | Per-route rate limits, CSP |
| Runtime | Node 22+ | `--experimental-strip-types` |

---

## Resources

- `resources/implementation-playbook.md` for detailed patterns, full code examples, and step-by-step implementation guides.
