CREATE INDEX idx_login_events_source_ip_throttle
    ON login_events (source_ip, succeeded, occurred_at);
