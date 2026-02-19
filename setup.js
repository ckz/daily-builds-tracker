#!/usr/bin/env node
/**
 * Daily Builds Tracker - Setup Script
 * Initializes the database and prepares the environment
 */

require('dotenv').config();
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  const dbPath = path.join(__dirname, 'tracker.db');
  const schemaPath = path.join(__dirname, 'init_db.sql');

  console.log('📦 Initializing SQL.js...');
  const SQL = await initSqlJs();

  let db;
  if (fs.existsSync(dbPath)) {
    console.log('🗄️  Loading existing database...');
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    console.log('🗄️  Creating new database...');
    db = new SQL.Database();
  }

  console.log('📋 Reading schema...');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  console.log('🔨 Executing schema...');
  db.run(schema);

  console.log('💾 Saving database to disk...');
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);

  db.close();

  console.log(`✅ Database initialized: ${dbPath}`);
  return dbPath;
}

async function main() {
  console.log('🚀 Daily Builds Tracker - Setup');
  console.log('-'.repeat(40));

  try {
    const dbPath = await initDatabase();
    console.log('\n✨ Setup complete!');
    console.log(`Database: ${dbPath}`);
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

main();
