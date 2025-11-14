// Database configuration using PGlite for local development and Neon PostgreSQL for production
import * as schema from "@shared/schema";
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PGlite } from '@electric-sql/pglite';
import ws from "ws";

// Use PGlite for local development, Neon for production
const useNeon = process.env.DATABASE_URL?.includes('neon.tech');

let db: any;
let pool: Pool | undefined;

if (useNeon && process.env.DATABASE_URL) {
  // Use Neon PostgreSQL for production
  neonConfig.webSocketConstructor = ws;
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzleNeon({ client: pool, schema });
  console.log('📊 Using Neon PostgreSQL database');
} else {
  // Use PGlite for local development
  const pglite = new PGlite('./pglite-data');
  db = drizzlePglite(pglite, { schema });
  console.log('📊 Using PGlite local PostgreSQL database');
}

export { db, pool };
