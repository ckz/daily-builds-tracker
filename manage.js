#!/usr/bin/env node
/**
 * Daily Builds Tracker - Management CLI
 * View and manage ideas, designs, and builds
 */

require('dotenv').config();
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'tracker.db');

async function loadDatabase() {
  const SQL = await initSqlJs();
  const buffer = fs.readFileSync(DB_PATH);
  return new SQL.Database(buffer);
}

function saveDatabase(db) {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

async function listIdeas(filter = 'pending') {
  const db = await loadDatabase();

  const stmt = db.prepare(`
    SELECT * FROM ideas
    WHERE status = ?
    ORDER BY scraped_at DESC, complexity_score ASC
  `);

  stmt.bind([filter]);

  const ideas = [];
  while (stmt.step()) {
    ideas.push(stmt.getAsObject());
  }

  db.close();

  console.log(`\n📋 ${filter.toUpperCase()} Ideas (${ideas.length}):`);
  console.log('='.repeat(80));

  ideas.forEach((idea) => {
    console.log(`\n[ID: ${idea.id}] ${idea.title}`);
    console.log(`  📅 ${new Date(idea.scraped_at).toLocaleDateString()}`);
    console.log(`  📊 Complexity: ${idea.complexity_score}/10 | Time: ${idea.build_time_estimate}h | ${idea.category}`);
    console.log(`  🔗 ${idea.source_url}`);
    if (idea.description) {
      console.log(`  💬 ${idea.description.substring(0, 120)}...`);
    }
  });
}

async function updateStatus(id, status) {
  const validStatuses = ['pending', 'in_design', 'building', 'completed', 'skipped'];
  if (!validStatuses.includes(status)) {
    console.log(`❌ Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    process.exit(1);
  }

  const db = await loadDatabase();

  const stmt = db.prepare(`UPDATE ideas SET status = ? WHERE id = ?`);
  stmt.run([status, id]);

  saveDatabase(db);
  db.close();

  console.log(`✅ Idea #${id} status updated to: ${status}`);
}

async function stats() {
  const db = await loadDatabase();

  const counts = {};
  const statuses = ['pending', 'in_design', 'building', 'completed', 'skipped'];

  statuses.forEach(status => {
    const stmt = db.prepare(`SELECT COUNT(*) as count FROM ideas WHERE status = ?`);
    stmt.bind([status]);
    stmt.step();
    counts[status] = stmt.getAsObject().count;
  });

  const totalStmt = db.prepare(`SELECT COUNT(*) as count FROM ideas`);
  totalStmt.step();
  const total = totalStmt.getAsObject().count;

  db.close();

  console.log('\n📊 Daily Builds Stats');
  console.log('='.repeat(40));
  console.log(`Total Ideas: ${total}`);
  console.log(`  Pending:    ${counts.pending}`);
  console.log(`  In Design:  ${counts.in_design}`);
  console.log(`  Building:   ${counts.building}`);
  console.log(`  Completed:  ${counts.completed}`);
  console.log(`  Skipped:    ${counts.skipped}`);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  console.log('🚀 Daily Builds Tracker - Management');
  console.log('-'.repeat(60));

  try {
    switch (command) {
      case 'list':
        await listIdeas(args[1] || 'pending');
        break;

      case 'status':
        if (!args[1] || !args[2]) {
          console.log('Usage: node manage.js status <id> <status>');
          console.log('Statuses: pending, in_design, building, completed, skipped');
          process.exit(1);
        }
        await updateStatus(parseInt(args[1]), args[2]);
        break;

      case 'stats':
        await stats();
        break;

      case 'help':
      default:
        console.log('\nCommands:');
        console.log('  list [status]        - List ideas (default: pending)');
        console.log('  status <id> <status> - Update idea status');
        console.log('  stats                - Show statistics');
        console.log('\nExamples:');
        console.log('  node manage.js list pending');
        console.log('  node manage.js status 1 building');
        console.log('  node manage.js stats');
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
