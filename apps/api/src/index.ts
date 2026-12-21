import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import jwt from "@fastify/jwt";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db, client } from "./db/index.js";
import { authRoutes } from "./routes/auth.js";
import { studentRoutes } from "./routes/student.js";
import { adminRoutes } from "./routes/admin.js";
import { integrationRoutes } from "./routes/integrations.js";
import { authenticateJwt } from "./middleware/auth.js";

const server = Fastify({
  logger: true
});

// Register JWT
server.register(jwt, {
  secret: process.env.JWT_SECRET || "achizzyfx_dev_jwt_secret_key_2026"
});

// Decorate request with authenticateJwt helper
server.decorate("authenticateJwt", authenticateJwt);

// Register CORS, Helmet, Rate Limit
await server.register(cors, {
  origin: true
});

await server.register(helmet, {
  contentSecurityPolicy: false
});

await server.register(rateLimit, {
  max: 100,
  timeWindow: "1 minute"
});

// Register Swagger OpenAPI Documentation
await server.register(swagger, {
  openapi: {
    info: {
      title: "AchizzyFX Academy API Engine",
      description: "Production API for Forex Education, Interactive Drills, and CMS Course Builder",
      version: "1.0.0"
    }
  }
});

await server.register(swaggerUi, {
  routePrefix: "/documentation"
});

// Register API Route Modules
await server.register(authRoutes);
await server.register(studentRoutes);
await server.register(adminRoutes);
await server.register(integrationRoutes);

// Health check endpoint
server.get("/health", async () => {
  return { status: "ok", service: "achizzyfx-academy-api", timestamp: new Date().toISOString() };
});

const start = async () => {
  try {
    console.log("[AchizzyFX API Engine] Running database migrations...");
    await migrate(db, { migrationsFolder: "./drizzle" });
    console.log("[AchizzyFX API Engine] Migrations applied successfully.");

    const port = Number(process.env.PORT) || 3000;
    const host = process.env.HOST || "0.0.0.0";
    await server.listen({ port, host });
    console.log(`[AchizzyFX API Engine] Server listening at http://${host}:${port}`);
    console.log(`[OpenAPI Documentation] Available at http://${host}:${port}/documentation`);
  } catch (err) {
    server.log.error(err);
    await client.end();
    process.exit(1);
  }
};

start();
