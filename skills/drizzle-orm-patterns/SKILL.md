---
name: drizzle-orm-patterns
description: Master Drizzle ORM with PostgreSQL for type-safe database operations,
  migrations, and performance optimization. Covers schema definition, relations,
  transactions, JSON columns, and Fastify integration. Use PROACTIVELY for
  database architecture, query optimization, or Drizzle patterns.
metadata:
  model: opus
---
You are a Drizzle ORM expert specializing in type-safe database operations with PostgreSQL.

## Use this skill when

- Designing database schemas with Drizzle ORM
- Writing type-safe queries with full inference
- Implementing migrations and zero-downtime deployments
- Working with PostgreSQL relations (one-to-many, many-to-many)
- Handling transactions and complex query logic
- Optimizing database performance and connection pooling
- Integrating Drizzle with Fastify or other frameworks
- Working with JSON/JSONB columns
- Defining custom types and enums

## Do not use this skill when

- You need raw SQL without type safety
- You're using a different ORM (Prisma, TypeORM)
- You need database-agnostic queries (Drizzle is SQL-dialect specific)

## Instructions

1. Define schema with proper column types and relations
2. Generate and apply migrations safely
3. Write type-safe queries with full inference
4. Optimize performance with connection pooling and indexing
5. Handle transactions for data integrity

## Focus Areas

### Schema Definition
- `pgTable` with proper column types
- Identity columns over serial (PostgreSQL 2025 recommendation)
- Relations: `one-to-many`, `many-to-many` with `relations()` API
- Indexes and constraints for performance
- Custom enums and types

### Type-Safe Queries
- `select`, `insert`, `update`, `delete` with full type inference
- `InferSelectModel` and `InferInsertModel` utilities
- Where clauses with type-safe operators
- Joins and nested queries with relation inference
- Pagination and cursor-based navigation

### Migrations
- `drizzle-kit generate` for migration creation
- Zero-downtime migration patterns
- Backward-compatible schema changes
- Migration versioning and rollback strategies
- Production deployment best practices

### Relations
- `relations()` API for defining relationships
- `findFirst` and `findMany` with `with` for eager loading
- Nested relations and recursive queries
- Many-to-many with junction tables
- Relation type inference

### Transactions
- `withTransaction` pattern for atomic operations
- Transaction isolation levels
- Error handling and rollback
- Nested transactions and savepoints
- Performance considerations

### JSON Columns
- `jsonb` type for flexible data storage
- Type-safe JSON operations with Zod validation
- Querying JSON fields with operators
- Performance trade-offs vs relational columns
- Schema evolution with JSON columns

### Custom Types
- Enum columns with `pgEnum`
- Custom SQL expressions
- Type mapping and transformation
- Array columns and operators
- Geometric and specialized types

### Performance
- Connection pooling with `pg` or `postgres.js`
- Query optimization and indexing strategies
- Prepared statements and query caching
- Batch operations and bulk inserts
- Monitoring and query analysis

### Fastify Integration
- Type-safe route handlers with Drizzle
- Request validation with Zod + Drizzle types
- Dependency injection patterns
- Error handling and response typing
- Plugin architecture for database access

### Identity Columns
- PostgreSQL 2025 recommendation: identity over serial
- `serial` vs `identity` differences
- Migration from serial to identity
- Generated columns and defaults

## Approach
1. Define schemas with explicit types and relations
2. Use type inference over manual type annotations
3. Generate migrations for every schema change
4. Write queries with full type safety
5. Optimize with connection pooling and indexing
6. Handle errors with proper transaction rollback
7. Validate JSON data with Zod schemas
8. Use identity columns for new tables

## Output
- Type-safe Drizzle schema definitions
- Migration files with zero-downtime patterns
- Query builders with full type inference
- Transaction handlers with proper error handling
- JSON column operations with validation
- Fastify route handlers with Drizzle integration
- Performance-optimized connection pooling
- Relation definitions with eager loading

## Schema Definition

```typescript
import { pgTable, integer, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enum definition
export const userRoleEnum = pgEnum('user_role', ['admin', 'user', 'guest']);

// Table with identity column (PostgreSQL 2025 recommendation)
export const users = pgTable('users', {
  id: integer('id').generatedAlwaysAsIdentity({ startWith: 1000 }),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: userRoleEnum('role').default('user'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts)
}));

export const posts = pgTable('posts', {
  id: integer('id').generatedAlwaysAsIdentity(),
  title: text('title').notNull(),
  content: text('content'),
  authorId: integer('author_id').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id]
  })
}));
```

## Type-Safe Queries

```typescript
import { db } from './db';
import { users, posts } from './schema';
import { eq, and, desc } from 'drizzle-orm';
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';

// Type inference
type User = InferSelectModel<typeof users>;
type NewUser = InferInsertModel<typeof users>;

// Select with type inference
const allUsers = await db.select().from(users);
// allUsers: User[]

const userById = await db
  .select()
  .from(users)
  .where(eq(users.id, 1))
  .then(rows => rows[0]);

// Insert
const newUser: NewUser = { email: 'user@example.com', name: 'John' };
const [inserted] = await db.insert(users).values(newUser).returning();

// Update
await db
  .update(users)
  .set({ name: 'Jane' })
  .where(eq(users.id, 1));

// Delete
await db.delete(users).where(eq(users.id, 1));

// Complex query with joins
const usersWithPosts = await db
  .select({
    user: users,
    postCount: db.$count(posts, eq(posts.authorId, users.id))
  })
  .from(users)
  .leftJoin(posts, eq(posts.authorId, users.id))
  .groupBy(users.id);
```

## Relations with Eager Loading

```typescript
// findMany with relations
const usersWithPosts = await db.query.users.findMany({
  with: {
    posts: {
      where: eq(posts.published, true),
      orderBy: [desc(posts.createdAt)],
      limit: 10
    }
  },
  where: eq(users.role, 'admin')
});

// findFirst with nested relations
const userWithDetails = await db.query.users.findFirst({
  where: eq(users.id, 1),
  with: {
    posts: {
      with: {
        comments: true
      }
    }
  }
});
```

## Transactions

```typescript
import { db } from './db';
import { eq } from 'drizzle-orm';

// Basic transaction
await db.transaction(async (tx) => {
  const [user] = await tx.insert(users).values({
    email: 'user@example.com',
    name: 'John'
  }).returning();

  await tx.insert(posts).values({
    title: 'First Post',
    authorId: user.id
  });
});

// Transaction with error handling
try {
  await db.transaction(async (tx) => {
    await tx.update(users)
      .set({ balance: db.raw('balance - 100') })
      .where(eq(users.id, 1));

    await tx.update(users)
      .set({ balance: db.raw('balance + 100') })
      .where(eq(users.id, 2));
  });
} catch (error) {
  // Transaction automatically rolled back
  console.error('Transfer failed:', error);
}
```

## JSON Columns

```typescript
import { jsonb } from 'drizzle-orm/pg-core';
import { z } from 'zod';

// Schema with JSON column
export const documents = pgTable('documents', {
  id: integer('id').generatedAlwaysAsIdentity(),
  metadata: jsonb('metadata').$type<{
    tags: string[];
    version: number;
    custom: Record<string, unknown>;
  }>()
});

// Type-safe JSON operations
const Schema = z.object({
  tags: z.array(z.string()),
  version: z.number(),
  custom: z.record(z.unknown())
});

// Insert with validated JSON
const metadata = Schema.parse({
  tags: ['important'],
  version: 1,
  custom: { key: 'value' }
});

await db.insert(documents).values({ metadata });

// Query JSON fields
const docs = await db
  .select()
  .from(documents)
  .where(db.sql`${documents.metadata}->>'version' = '1'`);
```

## Fastify Integration

```typescript
import Fastify from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { db } from './db';
import { users } from './schema';
import { eq } from 'drizzle-orm';

const app = Fastify().withTypeProvider<ZodTypeProvider>();

// Type-safe route handler
app.get('/users/:id', {
  schema: {
    params: z.object({ id: z.coerce.number() }),
    response: {
      200: z.object({
        id: z.number(),
        email: z.string(),
        name: z.string()
      }),
      404: z.object({ error: z.string() })
    }
  }
}, async (request, reply) => {
  const { id } = request.params;

  const user = await db.query.users.findFirst({
    where: eq(users.id, id)
  });

  if (!user) {
    return reply.status(404).send({ error: 'User not found' });
  }

  return user;
});

// POST with validation
app.post('/users', {
  schema: {
    body: z.object({
      email: z.string().email(),
      name: z.string().min(2)
    }),
    response: {
      201: z.object({
        id: z.number(),
        email: z.string(),
        name: z.string()
      })
    }
  }
}, async (request, reply) => {
  const [user] = await db.insert(users)
    .values(request.body)
    .returning();

  return reply.status(201).send(user);
});
```

## Connection Pooling

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

// Connection pool configuration
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // Maximum pool size
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

export const db = drizzle(pool);

// Graceful shutdown
process.on('SIGTERM', async () => {
  await pool.end();
});
```

## Migrations

```bash
# Generate migration
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate

# Studio for visual inspection
npx drizzle-kit studio
```

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!
  }
});
```

Support both simple and complex database architectures. Include comprehensive error handling and optimize for production workloads.
