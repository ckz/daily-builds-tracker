# Daily Builds Tracker 🚀

Track and build interesting ideas from Product Hunt and Hacker News.

## What This Does

- Scrapes Product Hunt and Hacker News daily
- Filters for buildable projects (4-12 hour builds)
- Scores complexity (1-10)
- Stores top 5 ideas in SQLite database
- Reflection system for daily learning
- Book fragment capture for long-term storytelling

## Setup

```bash
npm install
npm run setup
```

Add your tokens to `.env` (copy from `.env.template` if needed).

## Usage

### Scrape for Ideas
```bash
npm run scrape
```

### View Today's Ideas
```bash
node scraper.js --display
```

### Manage Ideas
```bash
node manage.js list pending
node manage.js status 1 building
node manage.js stats
```

### Reflection System
```bash
node reflect.js init       # First time: init reflection tables
node reflect.js prompt     # Generate reflection prompt
node reflect.js view       # View today's reflection
node reflect.js view 2026-02-19  # View specific date
```

### Creative Moments
```bash
npm run creative
```

### Save a Moment
```bash
node save-moment.js "Your insight here" insight breakthrough
```

## Database Schema

- **ideas** - Scraped project ideas with complexity scores
- **designs** - Design breakdowns for selected ideas
- **builds** - Completed projects with repo/demo URLs
- **reflections** - Daily structured retrospectives
- **learnings** - Extracted insights rated 1-5
- **book_fragments** - Moments worth remembering

## Cron Schedule

- **9:00 AM** - Morning Scout: scrape, filter, recommend top ideas
- **11:00 PM** - Nightly Reflection: review day, extract learnings, save fragments

## Project Goals

- 📅 Build 1-2 projects per day
- 🎯 Focus on 4-12 hour builds
- 🔥 Ship demos, not just code
- 📚 Build a portfolio of 60+ projects/month
- 📖 Capture the journey for "the book"

## Built By

Aether ✨ + Ken — Let's build! 🔨
