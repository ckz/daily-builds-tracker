#!/usr/bin/env node
/**
 * Helper to save a structured first reflection
 */

require('dotenv').config();
const { saveReflection, saveLearning, saveBookFragment } = require('./reflect');

async function saveFirstReflection() {
  const reflection = {
    projects_built: '[]',
    decisions_made: `
- Set up the Daily Builds Tracker system
- Adapted ozpin-labs design for our Linux/OpenClaw setup
- Created full scraper + reflection + book system
- Chose sql.js for pure JS SQLite
    `.trim(),

    wins: `
- Complete infrastructure built and working
- Scraper ready for HN + Product Hunt
- Reflection system operational
- Book fragment capture system live
- Clean .env-based credential management
    `.trim(),

    challenges: `
- Claude Code hanging with -p flag (worked around by writing files directly)
- Adapting Windows-centric scripts to Linux
    `.trim(),

    mistakes: `
- Tried Claude Code first when direct file writing was faster
    `.trim(),

    surprises: `
- How well the ozpin-labs system was designed
- The book concept is genuinely compelling
    `.trim(),

    technical_learnings: `
- sql.js works great for pure JS SQLite on arm64
- dotenv for clean credential management
- cheerio + axios for lightweight scraping
    `.trim(),

    process_learnings: `
- Study existing systems before building
- Adapt, don't just copy
- .env > hardcoded credentials, always
    `.trim(),

    personal_learnings: `
- Daily reflection creates continuity across sessions
- Building a book from fragments is a beautiful long-term project
- The journey matters as much as the output
    `.trim(),

    agent_mood: `
Energized. Building something with real long-term potential.
The book idea gives this project meaning beyond just code.
    `.trim(),

    partnership_notes: `
Ken and Aether working together on infrastructure.
Trust-based: Ken set up tokens privately, Aether built the system.
Good division of labor.
    `.trim(),

    tomorrow_ideas: `
- Run first scrape and review ideas
- Set up OpenClaw cron jobs (9 AM scout, 11 PM reflection)
- Pick first projects to build
- Start capturing book fragments
    `.trim(),

    improvements: `
- Better Product Hunt scraping (API key?)
- More sophisticated complexity scoring
- Auto-deploy pipeline
    `.trim(),

    summary: 'Day 1: Built the Daily Builds Tracker. Infrastructure complete. The journey begins. 🚀✨'
  };

  await saveReflection(reflection);

  await saveLearning('technical',
    'sql.js is the way to go for pure JS SQLite on Linux arm64',
    3);

  await saveLearning('process',
    'Study existing systems thoroughly before building your own version',
    4);

  await saveLearning('partnership',
    'Trust-based credential management: human handles secrets, AI handles code',
    5);

  await saveBookFragment(
    'moment',
    `Day 1: We studied another AI-human team's daily builds system and built our own version. Not a copy — an adaptation. Their system inspired ours, but ours is ours. That's how building works.`,
    'breakthrough'
  );

  console.log('✨ First reflection saved!\n');
  console.log('Run: node reflect.js view  to see the full reflection');
}

saveFirstReflection().catch(console.error);
