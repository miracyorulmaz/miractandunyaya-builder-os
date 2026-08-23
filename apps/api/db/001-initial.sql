CREATE TABLE IF NOT EXISTS app_sessions (
  token_hash text PRIMARY KEY,
  role text NOT NULL CHECK (role = 'admin'),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS app_sessions_expires_at_idx ON app_sessions (expires_at);

CREATE TABLE IF NOT EXISTS login_rate_limits (
  key_hash text PRIMARY KEY,
  attempt_count integer NOT NULL CHECK (attempt_count >= 0),
  reset_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS login_rate_limits_reset_at_idx ON login_rate_limits (reset_at);

CREATE TABLE IF NOT EXISTS public_site_state (
  key text PRIMARY KEY,
  data jsonb NOT NULL,
  version bigint NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
