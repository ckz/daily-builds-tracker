#!/usr/bin/env node
/**
 * Daily Builds Tracker - Scraper
 * Scrapes Product Hunt and Hacker News for interesting, buildable ideas
 */

require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'tracker.db');

const COMPLEXITY_FACTORS = {
  hasBackend: 3,
  hasAuth: 2,
  hasDatabase: 2,
  hasPayments: 3,
  hasAI: 2,
  hasRealtime: 2,
  isSimpleUI: -2
};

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

async function scrapeHackerNews() {
  console.log('🔍 Scraping Hacker News...');
  const ideas = [];

  try {
    const topStoriesRes = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json');
    const topStories = topStoriesRes.data.slice(0, 30);

    for (const storyId of topStories) {
      const storyRes = await axios.get(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
      const story = storyRes.data;

      if (!story.title) continue;

      const isShowHN = story.title.toLowerCase().includes('show hn');
      const hasKeywords = /\b(built|made|created|launched|released)\b/i.test(story.title);

      if (isShowHN || hasKeywords) {
        const complexity = estimateComplexity(story.title + ' ' + (story.text || ''));
        const buildTime = complexityToBuildTime(complexity);

        if (buildTime >= 4 && buildTime <= 12) {
          ideas.push({
            title: story.title.replace(/^(Show HN|Ask HN):\s*/i, '').trim(),
            source: 'hackernews',
            source_url: `https://news.ycombinator.com/item?id=${story.id}`,
            description: story.text || story.title,
            complexity_score: complexity,
            build_time_estimate: buildTime,
            category: categorize(story.title)
          });
        }
      }
    }
  } catch (error) {
    console.error('❌ HN scraping error:', error.message);
  }

  console.log(`  Found ${ideas.length} buildable ideas from HN`);
  return ideas;
}

async function scrapeProductHunt() {
  console.log('🔍 Scraping Product Hunt...');
  const ideas = [];

  const phToken = process.env.PH_API_TOKEN;
  if (!phToken) {
    console.log('  ⚠️  No PH_API_TOKEN set, skipping Product Hunt');
    return ideas;
  }

  try {
    const query = `
      query {
        posts(order: RANKING, first: 20) {
          edges {
            node {
              name
              tagline
              description
              url
              votesCount
              website
              topics {
                edges {
                  node {
                    name
                  }
                }
              }
            }
          }
        }
      }
    `;

    const res = await axios.post('https://api.producthunt.com/v2/api/graphql', 
      { query },
      {
        headers: {
          'Authorization': `Bearer ${phToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const posts = res.data?.data?.posts?.edges || [];

    for (const { node: post } of posts) {
      const text = `${post.name} ${post.tagline || ''} ${post.description || ''}`;
      const complexity = estimateComplexity(text);
      const buildTime = complexityToBuildTime(complexity);

      if (buildTime >= 4 && buildTime <= 12) {
        ideas.push({
          title: post.name,
          source: 'producthunt',
          source_url: post.url || 'https://www.producthunt.com',
          description: (post.tagline || post.description || post.name).substring(0, 500),
          complexity_score: complexity,
          build_time_estimate: buildTime,
          category: categorize(text)
        });
      }
    }
  } catch (error) {
    console.error('❌ PH API error:', error.response?.data?.message || error.message);
  }

  console.log(`  Found ${ideas.length} buildable ideas from PH`);
  return ideas;
}

function estimateComplexity(text) {
  const lower = text.toLowerCase();
  let score = 3; // base

  if (/\b(api|server|backend|node|express|flask|django)\b/.test(lower)) score += COMPLEXITY_FACTORS.hasBackend;
  if (/\b(auth|login|oauth|signup|password)\b/.test(lower)) score += COMPLEXITY_FACTORS.hasAuth;
  if (/\b(database|sql|postgres|mongo|redis|supabase)\b/.test(lower)) score += COMPLEXITY_FACTORS.hasDatabase;
  if (/\b(payment|stripe|billing|subscription)\b/.test(lower)) score += COMPLEXITY_FACTORS.hasPayments;
  if (/\b(ai|llm|gpt|ml|openai|claude|model)\b/.test(lower)) score += COMPLEXITY_FACTORS.hasAI;
  if (/\b(realtime|websocket|socket|live|streaming)\b/.test(lower)) score += COMPLEXITY_FACTORS.hasRealtime;
  if (/\b(simple|minimal|tiny|small|basic|landing)\b/.test(lower)) score += COMPLEXITY_FACTORS.isSimpleUI;

  return Math.max(1, Math.min(10, score));
}

function complexityToBuildTime(complexity) {
  return Math.round(complexity * 2);
}

function categorize(text) {
  const lower = text.toLowerCase();

  if (/\b(ai|llm|gpt|ml)\b/.test(lower)) return 'AI/ML';
  if (/\b(dev|developer|code|programming)\b/.test(lower)) return 'Developer Tools';
  if (/\b(design|ui|ux|figma)\b/.test(lower)) return 'Design';
  if (/\b(productivity|todo|task|note)\b/.test(lower)) return 'Productivity';
  if (/\b(social|community|chat|messaging)\b/.test(lower)) return 'Social';
  if (/\b(analytics|dashboard|data|chart)\b/.test(lower)) return 'Analytics';
  if (/\b(finance|money|payment|crypto)\b/.test(lower)) return 'Finance';
  if (/\b(game|gaming)\b/.test(lower)) return 'Gaming';

  return 'Other';
}

async function saveIdeas(ideas) {
  const db = await loadDatabase();

  console.log(`💾 Saving ${ideas.length} ideas to database...`);

  for (const idea of ideas) {
    const stmt = db.prepare(`
      INSERT INTO ideas (title, source, source_url, description, complexity_score, build_time_estimate, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run([
      idea.title,
      idea.source,
      idea.source_url,
      idea.description,
      idea.complexity_score,
      idea.build_time_estimate,
      idea.category
    ]);
  }

  saveDatabase(db);
  db.close();

  console.log('✅ Ideas saved!');
}

function rankAndFilter(ideas) {
  console.log('📊 Ranking ideas...');

  const ranked = ideas.sort((a, b) => {
    if (a.complexity_score !== b.complexity_score) {
      return a.complexity_score - b.complexity_score;
    }
    return a.build_time_estimate - b.build_time_estimate;
  });

  return ranked.slice(0, 5);
}

async function displayIdeas() {
  const db = await loadDatabase();

  const stmt = db.prepare(`
    SELECT * FROM ideas
    WHERE status = 'pending'
    AND date(scraped_at) = date('now')
    ORDER BY complexity_score ASC, build_time_estimate ASC
    LIMIT 5
  `);

  const ideas = [];
  while (stmt.step()) {
    ideas.push(stmt.getAsObject());
  }

  db.close();

  if (ideas.length === 0) {
    console.log('\n📭 No new ideas today yet.');
    return;
  }

  console.log('\n✨ Today\'s Top 5 Buildable Ideas:');
  console.log('='.repeat(60));

  ideas.forEach((idea, i) => {
    console.log(`\n${i + 1}. ${idea.title}`);
    console.log(`   Source: ${idea.source} | Category: ${idea.category}`);
    console.log(`   Complexity: ${idea.complexity_score}/10 | Est. Time: ${idea.build_time_estimate}h`);
    console.log(`   ${idea.source_url}`);
    if (idea.description) {
      console.log(`   ${idea.description.substring(0, 100)}...`);
    }
  });

  console.log('\n' + '='.repeat(60));
}

async function main() {
  console.log('🚀 Daily Builds Tracker - Scraper');
  console.log('-'.repeat(60));

  const isTest = process.argv.includes('--test');
  const displayOnly = process.argv.includes('--display');

  if (displayOnly) {
    await displayIdeas();
    return;
  }

  try {
    const hnIdeas = await scrapeHackerNews();
    const phIdeas = await scrapeProductHunt();

    const allIdeas = [...hnIdeas, ...phIdeas];

    if (allIdeas.length === 0) {
      console.log('\n❌ No ideas found. Try again later.');
      return;
    }

    const top5 = rankAndFilter(allIdeas);

    await saveIdeas(top5);
    await displayIdeas();

    console.log('\n✅ Scraping complete!');
  } catch (error) {
    console.error('❌ Scraping failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { scrapeHackerNews, scrapeProductHunt };
