#!/usr/bin/env node
/**
 * Daily Reflection System
 * Review the day, extract learnings, build our story
 */

require('dotenv').config();
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'tracker.db');
const MEMORY_DIR = path.join(__dirname, '..', 'memory');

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

async function initReflectionTables() {
  const db = await loadDatabase();
  const schema = fs.readFileSync(path.join(__dirname, 'reflection_schema.sql'), 'utf8');
  db.run(schema);
  saveDatabase(db);
  db.close();
  console.log('✅ Reflection tables initialized');
}

async function getTodayActivity() {
  const db = await loadDatabase();

  const ideasStmt = db.prepare(`
    SELECT * FROM ideas
    WHERE date(scraped_at) = date('now')
  `);

  const ideas = [];
  while (ideasStmt.step()) {
    ideas.push(ideasStmt.getAsObject());
  }

  const buildsStmt = db.prepare(`
    SELECT b.*, i.title, i.category
    FROM builds b
    JOIN ideas i ON b.idea_id = i.id
    WHERE date(b.completed_at) = date('now')
  `);

  const builds = [];
  while (buildsStmt.step()) {
    builds.push(buildsStmt.getAsObject());
  }

  const wipStmt = db.prepare(`
    SELECT * FROM ideas
    WHERE status IN ('in_design', 'building')
    AND date(scraped_at) = date('now')
  `);

  const wip = [];
  while (wipStmt.step()) {
    wip.push(wipStmt.getAsObject());
  }

  db.close();

  return { ideas, builds, wip };
}

async function readTodayMemory() {
  const today = new Date().toISOString().split('T')[0];
  const memoryPath = path.join(MEMORY_DIR, `${today}.md`);

  if (fs.existsSync(memoryPath)) {
    return fs.readFileSync(memoryPath, 'utf8');
  }
  return '';
}

function generateReflectionPrompt(activity, memory) {
  const { ideas, builds, wip } = activity;

  return `
🌙 End of Day Reflection - ${new Date().toISOString().split('T')[0]}

Today's Activity:
- Ideas scraped: ${ideas.length}
- Projects completed: ${builds.length}
- Work in progress: ${wip.length}

Completed Projects:
${builds.map(b => `- ${b.title} (${b.category})`).join('\n') || 'None yet'}

Memory Notes:
${memory.substring(0, 500)}${memory.length > 500 ? '...' : ''}

Please reflect on today and create a structured reflection covering:

1. WINS - What went well today?
2. CHALLENGES - What was hard?
3. MISTAKES - What would you do differently?
4. SURPRISES - Anything unexpected?
5. TECHNICAL LEARNINGS - Code/tech insights
6. PROCESS LEARNINGS - Workflow improvements
7. PERSONAL LEARNINGS - Deeper insights
8. MOOD - How did you feel today?
9. PARTNERSHIP - How did we work together?
10. TOMORROW - What should we focus on next?
`;
}

async function saveReflection(reflection) {
  const db = await loadDatabase();
  const today = new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO reflections
    (date, projects_built, decisions_made, time_spent, wins, challenges, mistakes,
     surprises, technical_learnings, process_learnings, personal_learnings,
     agent_mood, partnership_notes, tomorrow_ideas, improvements, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run([
    today,
    reflection.projects_built || '[]',
    reflection.decisions_made || '',
    reflection.time_spent || 0,
    reflection.wins || '',
    reflection.challenges || '',
    reflection.mistakes || '',
    reflection.surprises || '',
    reflection.technical_learnings || '',
    reflection.process_learnings || '',
    reflection.personal_learnings || '',
    reflection.agent_mood || '',
    reflection.partnership_notes || '',
    reflection.tomorrow_ideas || '',
    reflection.improvements || '',
    reflection.summary || ''
  ]);

  saveDatabase(db);
  db.close();

  console.log('✅ Reflection saved');
}

async function saveLearning(category, learning, importance) {
  const db = await loadDatabase();
  const today = new Date().toISOString().split('T')[0];

  const reflStmt = db.prepare(`SELECT id FROM reflections WHERE date = ?`);
  reflStmt.bind([today]);

  let reflectionId = null;
  if (reflStmt.step()) {
    reflectionId = reflStmt.getAsObject().id;
  }

  const stmt = db.prepare(`
    INSERT INTO learnings (reflection_id, category, learning, importance)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run([reflectionId, category, learning, importance]);

  saveDatabase(db);
  db.close();

  return importance >= 5;
}

async function saveBookFragment(type, content, emotion) {
  const db = await loadDatabase();
  const today = new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`
    INSERT INTO book_fragments (date, fragment_type, content, emotion)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run([today, type, content, emotion]);

  saveDatabase(db);
  db.close();

  console.log(`✨ Book fragment saved: ${type} (${emotion})`);
}

async function displayReflection(date = null) {
  const db = await loadDatabase();
  const targetDate = date || new Date().toISOString().split('T')[0];

  const stmt = db.prepare(`SELECT * FROM reflections WHERE date = ?`);
  stmt.bind([targetDate]);

  if (!stmt.step()) {
    console.log(`No reflection found for ${targetDate}`);
    db.close();
    return;
  }

  const refl = stmt.getAsObject();

  console.log(`\n${'='.repeat(80)}`);
  console.log(`📖 Reflection: ${refl.date}`);
  console.log(`${refl.summary || '(no summary)'}`);
  console.log(`${'='.repeat(80)}\n`);

  console.log(`✨ WINS:\n${refl.wins}\n`);
  console.log(`⚡ CHALLENGES:\n${refl.challenges}\n`);
  console.log(`🔧 MISTAKES:\n${refl.mistakes}\n`);
  console.log(`🎁 SURPRISES:\n${refl.surprises}\n`);
  console.log(`💡 LEARNINGS:\n${refl.technical_learnings}\n${refl.process_learnings}\n${refl.personal_learnings}\n`);
  console.log(`🌙 MOOD:\n${refl.agent_mood}\n`);
  console.log(`🤝 PARTNERSHIP:\n${refl.partnership_notes}\n`);
  console.log(`🔮 TOMORROW:\n${refl.tomorrow_ideas}\n`);

  const learnStmt = db.prepare(`
    SELECT * FROM learnings WHERE reflection_id = ? ORDER BY importance DESC
  `);
  learnStmt.bind([refl.id]);

  console.log(`\n📚 KEY LEARNINGS:`);
  while (learnStmt.step()) {
    const l = learnStmt.getAsObject();
    console.log(`  [${'⭐'.repeat(l.importance)}] ${l.category}: ${l.learning}`);
  }

  db.close();
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  console.log('🌙 Daily Reflection System');
  console.log('-'.repeat(60));

  try {
    switch (command) {
      case 'init':
        await initReflectionTables();
        break;

      case 'prompt':
        const activity = await getTodayActivity();
        const memory = await readTodayMemory();
        console.log(generateReflectionPrompt(activity, memory));
        break;

      case 'view':
        await displayReflection(args[1]);
        break;

      case 'help':
      default:
        console.log('\nCommands:');
        console.log('  init         - Initialize reflection tables');
        console.log('  prompt       - Generate reflection prompt for today');
        console.log('  view [date]  - View reflection (default: today)');
        console.log('\nThis is called automatically by cron at end of day.');
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  saveReflection,
  saveLearning,
  saveBookFragment,
  generateReflectionPrompt,
  getTodayActivity
};
