CREATE TABLE IF NOT EXISTS review_undos (
  id TEXT PRIMARY KEY,
  guest_id TEXT NOT NULL REFERENCES guests(id),
  session_id TEXT NOT NULL REFERENCES sessions(id),
  card_id TEXT NOT NULL,
  card_version INTEGER NOT NULL,
  target_event_id TEXT NOT NULL UNIQUE REFERENCES review_events(id),
  occurred_at INTEGER NOT NULL,
  received_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS review_undos_target
  ON review_undos (target_event_id);
