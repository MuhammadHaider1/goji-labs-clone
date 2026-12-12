BEGIN;

CREATE SCHEMA IF NOT EXISTS site_chat;

-- Only request counts are stored. Message text is never written here.
CREATE TABLE IF NOT EXISTS site_chat.requests (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ip_hash text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('ai', 'handoff')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS requests_visitor_time_idx
    ON site_chat.requests (ip_hash, kind, created_at DESC);

CREATE INDEX IF NOT EXISTS requests_time_idx
    ON site_chat.requests (kind, created_at DESC);

-- The site writes submissions with a least-privilege role. Give that same role
-- only the access it needs to record and clean up request counts.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'goji_form_writer') THEN
        GRANT USAGE ON SCHEMA site_chat TO goji_form_writer;
        GRANT SELECT, INSERT, DELETE ON site_chat.requests TO goji_form_writer;
    END IF;
END
$$;

COMMIT;
