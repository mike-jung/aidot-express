-- @name: probe
SELECT realm, account_id FROM aidot_sec_identity_state WHERE 1=0;
-- @name: time
SELECT CAST(UNIX_TIMESTAMP(CURRENT_TIMESTAMP(3))*1000 AS UNSIGNED) AS now_ms;
-- @name: lockState
SELECT state FROM aidot_sec_identity_state WHERE realm=:realm AND account_id=:account_id FOR UPDATE;
-- @name: insertState
INSERT INTO aidot_sec_identity_state (realm,account_id,state,updated_at_ms) VALUES (:realm,:account_id,:state,:now);
-- @name: saveState
UPDATE aidot_sec_identity_state SET state=:state,updated_at_ms=:now WHERE realm=:realm AND account_id=:account_id;
-- @name: event
INSERT INTO aidot_sec_identity_events (event_id,realm,account_id,event_type,outcome,actor,reason,created_at_ms) VALUES (:event_id,:realm,:account_id,:event_type,:outcome,:actor,:reason,:now);
