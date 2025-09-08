import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import config from "../config/index.js";

// Config
const DB = config.db;
const MIGRATIONS_DIR = "./migrations";
const MIGRATION_TABLE = "schema_migrations";

// Ensure database file exists
if (!fs.existsSync(DB)) {
  console.log(`Creating SQLite DB at ${DB}`);
  const tmpDb = new Database(DB);
  tmpDb.pragma("vacuum");
  tmpDb.close();
}

const db = new Database(DB);

// Create migration tracking table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS ${MIGRATION_TABLE} (
    id TEXT PRIMARY KEY,
    applied_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Apply migrations
const migrationFiles = fs
  .readdirSync(MIGRATIONS_DIR)
  .filter((file) => file.endsWith(".sql"))
  .sort();

for (const file of migrationFiles) {
  const migrationPath = path.join(MIGRATIONS_DIR, file);

  // Check if migration already applied
  const alreadyApplied = db
    .prepare(`SELECT COUNT(1) as count FROM ${MIGRATION_TABLE} WHERE id = ?`)
    .get(file).count;

  if (alreadyApplied === 0) {
    console.log(`Applying migration: ${file}`);
    const sql = fs.readFileSync(migrationPath, "utf-8");

    try {
      db.exec(sql);
      db.prepare(`INSERT INTO ${MIGRATION_TABLE} (id) VALUES (?)`).run(file);
      console.log(`✅ Applied ${file}`);
    } catch (err) {
      console.error(`❌ Failed to apply ${file}:`, err.message);
      process.exit(1);
    }
  } else {
    console.log(`⏭️  Skipping already applied migration: ${file}`);
  }
}

console.log("🎉 All migrations applied successfully.");
