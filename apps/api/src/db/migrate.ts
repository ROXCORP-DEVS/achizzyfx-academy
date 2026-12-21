import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db, client } from "./index.js";

async function runMigrate() {
  console.log("Running Drizzle PostgreSQL database migrations...");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations applied successfully.");
  await client.end();
}

runMigrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
