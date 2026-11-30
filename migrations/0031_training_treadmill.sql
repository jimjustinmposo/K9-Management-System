CREATE TABLE IF NOT EXISTS k9_training_underwater_treadmill (
  id TEXT PRIMARY KEY,
  k9_id TEXT NOT NULL REFERENCES k9_roster(id) ON DELETE CASCADE,
  handler_id TEXT NOT NULL REFERENCES k9_handlers(id) ON DELETE RESTRICT,
  session_date TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  workspace_id TEXT NOT NULL,
  created_by_user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_training_underwater_treadmill_workspace_date ON k9_training_underwater_treadmill(workspace_id, session_date);
CREATE INDEX IF NOT EXISTS idx_training_underwater_treadmill_workspace_k9 ON k9_training_underwater_treadmill(workspace_id, k9_id);
CREATE INDEX IF NOT EXISTS idx_training_underwater_treadmill_workspace_handler ON k9_training_underwater_treadmill(workspace_id, handler_id);

CREATE TABLE IF NOT EXISTS k9_training_treadmill_exercise (
  id TEXT PRIMARY KEY,
  k9_id TEXT NOT NULL REFERENCES k9_roster(id) ON DELETE CASCADE,
  handler_id TEXT NOT NULL REFERENCES k9_handlers(id) ON DELETE RESTRICT,
  session_date TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  workspace_id TEXT NOT NULL,
  created_by_user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_training_treadmill_exercise_workspace_date ON k9_training_treadmill_exercise(workspace_id, session_date);
CREATE INDEX IF NOT EXISTS idx_training_treadmill_exercise_workspace_k9 ON k9_training_treadmill_exercise(workspace_id, k9_id);
CREATE INDEX IF NOT EXISTS idx_training_treadmill_exercise_workspace_handler ON k9_training_treadmill_exercise(workspace_id, handler_id);