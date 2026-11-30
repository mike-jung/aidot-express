-- Organization grants belong to the core vendor-account API. Keep the legacy
-- table name so existing workspace authorization queries read the same grants.
-- Organization IDs are external identifiers; no customer-specific table is needed.
CREATE TABLE IF NOT EXISTS eicu_org_grant (
  user_id    BIGINT UNSIGNED NOT NULL,
  org_id     VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, org_id),
  CONSTRAINT fk_eicu_org_grant_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
