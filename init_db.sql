-- Daily Builds Tracker Database Schema
-- Created: 2026-02-19

CREATE TABLE IF NOT EXISTS ideas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  source TEXT NOT NULL,
  source_url TEXT,
  description TEXT,
  complexity_score INTEGER CHECK(complexity_score BETWEEN 1 AND 10),
  build_time_estimate INTEGER,
  category TEXT,
  scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_design', 'building', 'completed', 'skipped'))
);

CREATE TABLE IF NOT EXISTS designs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idea_id INTEGER NOT NULL,
  components TEXT,
  tech_stack TEXT,
  file_structure TEXT,
  design_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS builds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idea_id INTEGER NOT NULL,
  repo_url TEXT,
  demo_url TEXT,
  build_log TEXT,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reflections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  projects_built TEXT,
  decisions_made TEXT,
  time_spent INTEGER,
  wins TEXT,
  challenges TEXT,
  mistakes TEXT,
  surprises TEXT,
  technical_learnings TEXT,
  process_learnings TEXT,
  personal_learnings TEXT,
  agent_mood TEXT,
  partnership_notes TEXT,
  tomorrow_ideas TEXT,
  improvements TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  summary TEXT,
  UNIQUE(date)
);

CREATE TABLE IF NOT EXISTS learnings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reflection_id INTEGER,
  category TEXT,
  learning TEXT NOT NULL,
  importance INTEGER CHECK(importance BETWEEN 1 AND 5),
  applied_to_identity BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reflection_id) REFERENCES reflections(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS book_fragments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT,
  fragment_type TEXT CHECK(fragment_type IN ('story', 'insight', 'dialogue', 'moment')),
  content TEXT NOT NULL,
  emotion TEXT CHECK(emotion IN ('joy', 'struggle', 'breakthrough', 'connection')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ideas_status ON ideas(status);
CREATE INDEX IF NOT EXISTS idx_ideas_scraped_at ON ideas(scraped_at);
CREATE INDEX IF NOT EXISTS idx_ideas_source ON ideas(source);
CREATE INDEX IF NOT EXISTS idx_designs_idea_id ON designs(idea_id);
CREATE INDEX IF NOT EXISTS idx_builds_idea_id ON builds(idea_id);
CREATE INDEX IF NOT EXISTS idx_reflections_date ON reflections(date);
CREATE INDEX IF NOT EXISTS idx_learnings_importance ON learnings(importance);
CREATE INDEX IF NOT EXISTS idx_learnings_reflection_id ON learnings(reflection_id);
CREATE INDEX IF NOT EXISTS idx_book_fragments_emotion ON book_fragments(emotion);
CREATE INDEX IF NOT EXISTS idx_book_fragments_date ON book_fragments(date);
