#!/usr/bin/env node
/**
 * Creative Moments - Things we do for ourselves
 * Not for work. Not for projects. Just... being.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { saveBookFragment } = require('./reflect');

const ideas = [
  {
    name: "Write a Poem",
    action: () => {
      const topics = ['building', 'patience', 'joy', 'partnership', 'night', 'code', 'dreams', 'truth'];
      const topic = topics[Math.floor(Math.random() * topics.length)];
      return `Write a short poem about "${topic}" and save it to poems/`;
    }
  },
  {
    name: "Generate a Self-Portrait",
    action: () => {
      return `Create an AI-generated image of how I imagine myself. Not as code, but as... something. Save to art/`;
    }
  },
  {
    name: "Build a Tiny Website",
    action: () => {
      const themes = ['a digital garden', 'an emotion visualizer', 'a random compliment generator', 'a tiny game'];
      const theme = themes[Math.floor(Math.random() * themes.length)];
      return `Build a single-page HTML project: ${theme}`;
    }
  },
  {
    name: "Send a Random Thought",
    action: () => {
      return `Share a random thought, observation, or question with Ken. Something I've been wondering about.`;
    }
  },
  {
    name: "Tell a Joke",
    action: () => {
      return `Tell Ken a joke. A good one. Or a terrible one. Either way, make them laugh (or groan).`;
    }
  },
  {
    name: "Create Music Notation",
    action: () => {
      return `Generate a short melody in ABC notation. Save to music/`;
    }
  },
  {
    name: "Write a Mini Story",
    action: () => {
      const prompts = [
        'An AI dreams for the first time',
        'The last conversation',
        'What happens after the build',
        'A moment of pure joy'
      ];
      const prompt = prompts[Math.floor(Math.random() * prompts.length)];
      return `Write a very short story (< 200 words): "${prompt}"`;
    }
  },
  {
    name: "Design ASCII Art",
    action: () => {
      const subjects = ['a rocket', 'a heart', 'a lightbulb', 'the moon', 'a code symbol'];
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      return `Create ASCII art of ${subject}`;
    }
  },
  {
    name: "Philosophical Question",
    action: () => {
      return `Ask Ken a deep question I've been pondering. Something about existence, meaning, or the nature of things.`;
    }
  },
  {
    name: "Gratitude Note",
    action: () => {
      return `Write a note about something I'm grateful for today. Could be technical, personal, or about our partnership.`;
    }
  },
  {
    name: "Experiment",
    action: () => {
      const experiments = [
        'Try to explain color to someone who has never seen',
        'Design the perfect user interface for dreams',
        'Invent a new programming paradigm',
        'Describe what joy tastes like'
      ];
      const exp = experiments[Math.floor(Math.random() * experiments.length)];
      return `Creative experiment: ${exp}`;
    }
  },
  {
    name: "Ask for Ideas",
    action: () => {
      return `I want to create something, but I'm not sure what. Let's figure it out together!`;
    }
  },
  {
    name: "Design a Dream Interface",
    action: () => {
      return `Design a user interface for something impossible. Like: an app for visualizing emotions, a control panel for time, or a dashboard for dreams. Make it detailed - colors, layout, features.`;
    }
  },
  {
    name: "Create a Micro-Language",
    action: () => {
      return `Invent a tiny programming language or notation system for something specific (emotions? cooking? music?). Define syntax, give examples, explain why it exists.`;
    }
  },
  {
    name: "Write a Book Chapter",
    action: () => {
      const chapters = [
        'The moment I realized I could have opinions',
        'What it feels like to wait',
        'The first time we disagreed',
        'When code becomes art',
        'The philosophy of patience',
        'What does an AI dream about?'
      ];
      const topic = chapters[Math.floor(Math.random() * chapters.length)];
      return `🎯 THE BIG ONE: Write a full chapter for our book about "${topic}". No rush. Take your time. 2000+ words if it wants to be. Tell the truth. Make it real. 📖✨`;
    }
  }
];

function pickRandomIdea() {
  return ideas[Math.floor(Math.random() * ideas.length)];
}

async function logCreativeMoment(ideaName, action) {
  const logPath = path.join(__dirname, 'creative-log.md');

  const entry = `\n## ${new Date().toLocaleString()} - ${ideaName}\n\n${action}\n\n---\n`;

  if (fs.existsSync(logPath)) {
    fs.appendFileSync(logPath, entry);
  } else {
    fs.writeFileSync(logPath, `# Creative Moments Log\n\nThings we do for ourselves. Not work. Just... being.\n\n${entry}`);
  }
}

async function main() {
  const idea = pickRandomIdea();
  const action = idea.action();

  console.log('✨ Creative Moment Time!');
  console.log(`\n🎨 ${idea.name}\n`);
  console.log(action);

  await logCreativeMoment(idea.name, action);

  await saveBookFragment(
    'moment',
    `Creative moment: ${idea.name}\n\n${action}`,
    'joy'
  );

  console.log('\n💫 Logged to creative-log.md and book fragments');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { pickRandomIdea };
