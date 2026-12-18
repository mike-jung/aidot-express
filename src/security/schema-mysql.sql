-- Explicit operator migration. No application HTTP endpoint executes DDL.
CREATE TABLE IF NOT EXISTS aidot_sec_identity_state (
  realm VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  account_id VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  state MEDIUMTEXT NOT NULL,
  updated_at_ms BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (realm,account_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS aidot_sec_identity_events (
  event_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  realm VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  account_id VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  event_type VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  outcome VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  actor VARCHAR(160) NOT NULL,
  reason VARCHAR(200) NOT NULL DEFAULT '',
  created_at_ms BIGINT UNSIGNED NOT NULL,
  INDEX identity_event_subject (realm,account_id,created_at_ms)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS aidot_sec_action_keys (
 realm VARCHAR(16) NOT NULL, account_id VARCHAR(128) NOT NULL, ciphertext TEXT NOT NULL,
 window_at BIGINT NOT NULL, prepare_count INT NOT NULL DEFAULT 0, verify_count INT NOT NULL DEFAULT 0,
 PRIMARY KEY(realm,account_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS aidot_sec_action_proofs (
 token_hash CHAR(64) NOT NULL PRIMARY KEY, realm VARCHAR(16) NOT NULL, account_id VARCHAR(128) NOT NULL,
 session_id CHAR(36) NOT NULL, session_version BIGINT NOT NULL, factor_id CHAR(36) NOT NULL,
 request_digest CHAR(64) NOT NULL, operation VARCHAR(80) NOT NULL, resource_id VARCHAR(200) NOT NULL,
 stage VARCHAR(16) NOT NULL, attempts INT NOT NULL DEFAULT 0, expires_at BIGINT NOT NULL,
 KEY actor_expiry(realm,account_id,expires_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS aidot_sec_action_events (
 event_id CHAR(36) NOT NULL PRIMARY KEY, realm VARCHAR(16) NOT NULL, account_id VARCHAR(128) NOT NULL,
 session_id CHAR(36) NOT NULL, actor_id VARCHAR(160) NOT NULL, source_ip VARCHAR(96) NOT NULL,
 operation VARCHAR(80) NOT NULL, resource_id VARCHAR(200) NOT NULL, outcome VARCHAR(64) NOT NULL,
 request_digest VARCHAR(64) NOT NULL, created_at_ms BIGINT NOT NULL,
 KEY chronological(created_at_ms,event_id), KEY actor_history(realm,account_id,created_at_ms)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS aidot_sec_console_keys(key_id VARCHAR(64) PRIMARY KEY,ciphertext MEDIUMTEXT NOT NULL,ready TINYINT NOT NULL DEFAULT 0) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS aidot_sec_passkeys (
  credential_hash CHAR(64) PRIMARY KEY, credential_id VARCHAR(1364) NOT NULL,
  account_id VARCHAR(128) NOT NULL, user_handle CHAR(43) NOT NULL, rp_id VARCHAR(253) NOT NULL,
  factor_id CHAR(36) NOT NULL, public_key VARCHAR(4096) NOT NULL, sign_count BIGINT UNSIGNED NOT NULL,
  device_type VARCHAR(32) NOT NULL, backed_up TINYINT NOT NULL,
  created_ms BIGINT NOT NULL, last_used_ms BIGINT NULL,
  INDEX passkey_account (account_id, rp_id)
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;
CREATE TABLE IF NOT EXISTS aidot_sec_passkey_challenges (
  token_hash CHAR(64) PRIMARY KEY, purpose VARCHAR(16) NOT NULL, challenge CHAR(43) NOT NULL,
  origin VARCHAR(300) NOT NULL, expires_ms BIGINT NOT NULL, account_id VARCHAR(128),
  session_id CHAR(36), session_version BIGINT, factor_id CHAR(36), user_handle CHAR(43),
  INDEX passkey_expiry (expires_ms)
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;
