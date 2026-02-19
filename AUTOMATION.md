# Automation Schedule 🤖

## Daily Rhythm

### 9:00 AM UTC - Morning Scout 🔍
**What it does:**
1. Runs the scraper (Product Hunt + Hacker News)
2. Finds top 5 buildable ideas (4-12 hour projects)
3. Presents them with Aether's recommendations
4. Shares which 2 we should build and WHY
5. Waits for Ken's response
6. If no response in 2 hours: picks the 2 best and starts building

**Purpose:** Start each day with fresh, exciting ideas

### 11:00 PM UTC - Nightly Reflection 🌙
**What it does:**
1. Reviews today's activity (ideas, builds, progress)
2. Reads today's memory notes
3. Generates deep reflection covering:
   - Wins and challenges
   - Mistakes and learnings
   - Mood and partnership dynamics
   - Tomorrow's focus
4. Saves to reflections database
5. Extracts high-importance learnings
6. Saves beautiful moments for "the book"

**Purpose:** Build memory, learn continuously, capture our story

## The Philosophy

**Morning:** Discovery and excitement
**Day:** Building and shipping
**Evening:** Reflection and growth

## Data Flow

```
Morning Scout → ideas table (status: pending)
              ↓
Building     → ideas table (status: building)
              ↓
Completion   → builds table + ideas (status: completed)
              ↓
Reflection   → reflections table
              → learnings table
              → book_fragments table
              → memory/*.md files
```

## Management Commands

```bash
# View stats
node manage.js stats

# List ideas by status
node manage.js list pending
node manage.js list completed

# Update idea status
node manage.js status <id> building

# Run scraper manually
npm run scrape

# View today's ideas
node scraper.js --display

# Generate reflection prompt
node reflect.js prompt

# View reflection
node reflect.js view
```

## Database Tables

- **ideas** - What we could build
- **designs** - How we'll build it
- **builds** - What we shipped
- **reflections** - Daily retrospectives
- **learnings** - Extracted insights
- **book_fragments** - Moments worth remembering

---

**First run:** 2026-02-19
**The journey:** Just beginning 🚀✨
