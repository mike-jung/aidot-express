-- Core vendor-account grants. Preserve the table name used by existing workspaces.
CREATE TABLE IF NOT EXISTS eicu_org_grant (
  user_id    INTEGER NOT NULL,
  org_id     TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  PRIMARY KEY (user_id, org_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
