import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

const connectionString = process.env.DATABASE_URL || "postgres://achizzy_admin:achizzy_secure_password@localhost:5432/achizzyfx_academy";

export const client = postgres(connectionString);
export const db = drizzle(client, { schema });
export { schema };
