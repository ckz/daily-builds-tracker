-- Daily Reflections Schema (standalone init)
-- Tracking our journey, learnings, and growth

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

CREATE INDEX IF NOT EXISTS idx_reflections_date ON reflections(date);
CREATE INDEX IF NOT EXISTS idx_learnings_importance ON learnings(importance);
CREATE INDEX IF NOT EXISTS idx_book_fragments_emotion ON book_fragments(emotion);
