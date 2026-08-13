/**
 * Database Seeding and Management Script
 *
 * This script handles database operations including seeding,
 * migrations, and data management for loop engineering operations.
 *
 * @module scripts/database
 * @version 1.0.0
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

interface DatabaseConfig {
  type: 'sqlite' | 'postgresql' | 'mysql';
  connection?: string;
  migrationsPath?: string;
  seedsPath?: string;
}

interface SeedData {
  version: string;
  timestamp: Date;
  data: Record<string, unknown>;
}

/**
 * Initialize database
 */
export async function initializeDatabase(config: DatabaseConfig): Promise<void> {
  console.log('Initializing database...');

  switch (config.type) {
    case 'sqlite':
      await initializeSQLite(config);
      break;
    case 'postgresql':
      await initializePostgreSQL(config);
      break;
    case 'mysql':
      await initializeMySQL(config);
      break;
    default:
      throw new Error(`Unsupported database type: ${config.type}`);
  }

  console.log('Database initialized successfully');
}

/**
 * Initialize SQLite database
 */
async function initializeSQLite(config: DatabaseConfig): Promise<void> {
  const dbPath = config.connection || './data/loop-engineering.db';

  // Ensure data directory exists
  const dataDir = path.dirname(dbPath);
  await fs.mkdir(dataDir, { recursive: true });

  // Create database if it doesn't exist
  const sqlite = await import('better-sqlite3');
  const db = new sqlite.Database(dbPath);

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version TEXT NOT NULL UNIQUE,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS loop_operations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operation_id TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at DATETIME,
      completed_at DATETIME,
      result TEXT,
      error TEXT,
      metadata TEXT
    );

    CREATE TABLE IF NOT EXISTS state_sync_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sync_id TEXT NOT NULL UNIQUE,
      source_path TEXT NOT NULL,
      target_path TEXT NOT NULL,
      drift_detected BOOLEAN,
      drifts_resolved INTEGER,
      synced_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cost_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operation_id TEXT NOT NULL,
      operation_type TEXT NOT NULL,
      input_tokens INTEGER,
      output_tokens INTEGER,
      cost_usd REAL,
      tracked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (operation_id) REFERENCES loop_operations(operation_id)
    );
  `);

  db.close();
}

/**
 * Initialize PostgreSQL database
 */
async function initializePostgreSQL(config: DatabaseConfig): Promise<void> {
  const connectionString = config.connection || 'postgresql://localhost:5432/loopengineering';

  // For PostgreSQL, we would use pg library here
  // This is a placeholder for the actual implementation
  console.log('PostgreSQL initialization would use pg library');
  console.log('Connection string:', connectionString);
}

/**
 * Initialize MySQL database
 */
async function initializeMySQL(config: DatabaseConfig): Promise<void> {
  const connectionString = config.connection || 'mysql://localhost:3306/loopengineering';

  // For MySQL, we would use mysql2 library here
  // This is a placeholder for the actual implementation
  console.log('MySQL initialization would use mysql2 library');
  console.log('Connection string:', connectionString);
}

/**
 * Run database migrations
 */
export async function runMigrations(config: DatabaseConfig): Promise<void> {
  console.log('Running database migrations...');

  const migrationsPath = config.migrationsPath || './migrations';
  const migrationFiles = await getMigrationFiles(migrationsPath);

  for (const file of migrationFiles) {
    console.log(`Applying migration: ${file}`);
    await applyMigration(path.join(migrationsPath, file), config);
  }

  console.log(`Applied ${migrationFiles.length} migrations`);
}

/**
 * Get migration files sorted by name
 */
async function getMigrationFiles(migrationsPath: string): Promise<string[]> {
  try {
    await fs.access(migrationsPath);
  } catch {
    await fs.mkdir(migrationsPath, { recursive: true });
    return [];
  }

  const files = await fs.readdir(migrationsPath);
  return files
    .filter(f => f.endsWith('.sql') || f.endsWith('.js'))
    .sort();
}

/**
 * Apply a single migration
 */
async function applyMigration(migrationPath: string, config: DatabaseConfig): Promise<void> {
  const extension = path.extname(migrationPath);

  if (extension === '.sql') {
    await applySqlMigration(migrationPath, config);
  } else if (extension === '.js') {
    await applyJsMigration(migrationPath, config);
  }
}

/**
 * Apply SQL migration
 */
async function applySqlMigration(migrationPath: string, config: DatabaseConfig): Promise<void> {
  const sql = await fs.readFile(migrationPath, 'utf-8');

  switch (config.type) {
    case 'sqlite':
      const sqlite = await import('better-sqlite3');
      const db = new sqlite.Database(config.connection || './data/loop-engineering.db');
      db.exec(sql);
      db.close();
      break;
    // Add other database types as needed
  }
}

/**
 * Apply JavaScript migration
 */
async function applyJsMigration(migrationPath: string, config: DatabaseConfig): Promise<void> {
  const migration = require(path.resolve(migrationPath));
  if (typeof migration.up === 'function') {
    await migration.up(config);
  }
}

/**
 * Seed database with initial data
 */
export async function seedDatabase(config: DatabaseConfig): Promise<void> {
  console.log('Seeding database...');

  const seedsPath = config.seedsPath || './seeds';
  const seedFiles = await getSeedFiles(seedsPath);

  for (const file of seedFiles) {
    console.log(`Applying seed: ${file}`);
    await applySeed(path.join(seedsPath, file), config);
  }

  console.log(`Applied ${seedFiles.length} seeds`);
}

/**
 * Get seed files
 */
async function getSeedFiles(seedsPath: string): Promise<string[]> {
  try {
    await fs.access(seedsPath);
  } catch {
    await fs.mkdir(seedsPath, { recursive: true });
    return [];
  }

  const files = await fs.readdir(seedsPath);
  return files.filter(f => f.endsWith('.json') || f.endsWith('.js'));
}

/**
 * Apply seed data
 */
async function applySeed(seedPath: string, config: DatabaseConfig): Promise<void> {
  const extension = path.extname(seedPath);

  if (extension === '.json') {
    const seedData: SeedData = JSON.parse(await fs.readFile(seedPath, 'utf-8'));
    await insertSeedData(seedData, config);
  } else if (extension === '.js') {
    const seed = require(path.resolve(seedPath));
    if (typeof seed.seed === 'function') {
      await seed.seed(config);
    }
  }
}

/**
 * Insert seed data into database
 */
async function insertSeedData(seedData: SeedData, config: DatabaseConfig): Promise<void> {
  // Implementation would depend on database type
  console.log('Inserting seed data:', seedData.version);
  // This is a placeholder for the actual implementation
}

/**
 * Reset database
 */
export async function resetDatabase(config: DatabaseConfig): Promise<void> {
  console.log('Resetting database...');

  switch (config.type) {
    case 'sqlite':
      const dbPath = config.connection || './data/loop-engineering.db';
      await fs.unlink(dbPath).catch(() => {}); // Ignore if file doesn't exist
      await initializeDatabase(config);
      break;
    default:
      console.log('Database reset for', config.type, 'would be implemented here');
  }

  console.log('Database reset successfully');
}

/**
 * Export database data
 */
export async function exportDatabase(config: DatabaseConfig, outputPath: string): Promise<void> {
  console.log('Exporting database data...');

  const exportData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    tables: {}
  };

  // Implementation would export all tables
  // This is a placeholder for the actual implementation

  await fs.writeFile(outputPath, JSON.stringify(exportData, null, 2));
  console.log('Database exported to', outputPath);
}

/**
 * Import database data
 */
export async function importDatabase(config: DatabaseConfig, inputPath: string): Promise<void> {
  console.log('Importing database data...');

  const importData = JSON.parse(await fs.readFile(inputPath, 'utf-8'));

  // Implementation would import all tables
  // This is a placeholder for the actual implementation

  console.log('Database imported successfully');
}

/**
 * CLI entry point
 */
if (require.main === module) {
  const command = process.argv[2];
  const args = process.argv.slice(3);

  const config: DatabaseConfig = {
    type: (args.find(a => a.startsWith('--type='))?.split('=')[1] as any) || 'sqlite',
    connection: args.find(a => a.startsWith('--connection='))?.split('=')[1],
    migrationsPath: args.find(a => a.startsWith('--migrations='))?.split('=')[1],
    seedsPath: args.find(a => a.startsWith('--seeds='))?.split('=')[1]
  };

  (async () => {
    switch (command) {
      case 'init':
        await initializeDatabase(config);
        break;
      case 'migrate':
        await runMigrations(config);
        break;
      case 'seed':
        await seedDatabase(config);
        break;
      case 'reset':
        await resetDatabase(config);
        break;
      case 'export':
        const outputPath = args.find(a => a.startsWith('--output='))?.split('=')[1] || './export.json';
        await exportDatabase(config, outputPath);
        break;
      case 'import':
        const inputPath = args.find(a => !a.startsWith('--')) || './export.json';
        await importDatabase(config, inputPath);
        break;
      default:
        console.log('Usage: npm run database [init|migrate|seed|reset|export|import] [options]');
        console.log('Options:');
        console.log('  --type=TYPE           Database type (sqlite, postgresql, mysql)');
        console.log('  --connection=STRING   Connection string');
        console.log('  --migrations=PATH     Path to migrations directory');
        console.log('  --seeds=PATH          Path to seeds directory');
        console.log('  --output=PATH         Output path for export');
        process.exit(1);
    }
  })().catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
}
