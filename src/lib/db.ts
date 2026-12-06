import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
let pool: pg.Pool | undefined;
let local: Promise<PGlite> | undefined;
let seeding: Promise<void> | undefined;

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== "") {
    pool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await pool.query(text, params)).rows as T[];
  }
  local ??= startLocal().catch((error: unknown) => {
    local = undefined;
    throw error;
  });
  const db = await local;
  await ensureSeed(db);
  return (await db.query<T>(text, params)).rows;
}

async function startLocal(): Promise<PGlite> {
  const dataDir = path.join(process.cwd(), "data", "pglite");
  await mkdir(dataDir, { recursive: true });
  const db = new PGlite(dataDir);
  const migrationsDir = path.join(process.cwd(), "migrations");
  const files = (await readdir(migrationsDir).catch(() => []))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    await db.exec(await readFile(path.join(migrationsDir, file), "utf8"));
  }
  return db;
}

async function ensureSeed(db: PGlite) {
  if (!seeding) {
    seeding = (async () => {
      await db.exec(`
        insert into comunidades (nombre) values
          ('Base Parroquial'),
          ('María de Nazareth'),
          ('Sagrada Familia'),
          ('San Pablo')
        on conflict (nombre) do nothing;
      `);
    })().catch((error: unknown) => {
      seeding = undefined;
      throw error;
    });
  }
  await seeding;
}

export async function ensureCommunities() {
  await sql(
    `insert into comunidades (nombre) values
      ('Base Parroquial'),
      ('María de Nazareth'),
      ('Sagrada Familia'),
      ('San Pablo')
     on conflict (nombre) do nothing`,
  );
}
