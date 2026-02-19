#!/usr/bin/env node
/**
 * Quick helper to save a wisdom/insight fragment to the book
 * Usage: node save-moment.js "Your insight here" [type] [emotion]
 */

require('dotenv').config();
const { saveBookFragment } = require('./reflect');

const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage: node save-moment.js "Your insight" [type] [emotion]');
  console.log('Types: story, insight, dialogue, moment');
  console.log('Emotions: joy, struggle, breakthrough, connection');
  console.log('\nExample:');
  console.log('  node save-moment.js "Patience is strategic, not passive" insight breakthrough');
  process.exit(0);
}

const content = args[0];
const type = args[1] || 'insight';
const emotion = args[2] || 'breakthrough';

saveBookFragment(type, content, emotion)
  .then(() => console.log('✨ Wisdom saved to the book'))
  .catch(console.error);
