CREATE TABLE IF NOT EXISTS guests (
  id TEXT PRIMARY KEY,
  locale TEXT NOT NULL CHECK(locale IN ('ko', 'en')),
  journey TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  guest_id TEXT NOT NULL REFERENCES guests(id),
  category TEXT NOT NULL,
  target_count INTEGER NOT NULL CHECK(target_count IN (5, 10)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS review_events (
  id TEXT PRIMARY KEY,
  guest_id TEXT NOT NULL REFERENCES guests(id),
  session_id TEXT NOT NULL REFERENCES sessions(id),
  card_id TEXT NOT NULL,
  card_version INTEGER NOT NULL,
  choice TEXT NOT NULL CHECK(choice IN ('know', 'learn')),
  occurred_at INTEGER NOT NULL,
  received_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS review_events_guest_card
  ON review_events (guest_id, card_id, occurred_at);

CREATE TABLE IF NOT EXISTS content_reports (
  id TEXT PRIMARY KEY,
  guest_id TEXT NOT NULL REFERENCES guests(id),
  card_id TEXT NOT NULL,
  type TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
