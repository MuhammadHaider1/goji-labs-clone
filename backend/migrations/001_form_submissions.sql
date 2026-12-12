BEGIN;

CREATE SCHEMA IF NOT EXISTS site_forms;

CREATE TABLE IF NOT EXISTS site_forms.submissions (
    id uuid PRIMARY KEY,
    form_type text NOT NULL CHECK (form_type IN ('booking', 'availability', 'newsletter', 'template', 'quiz', 'chat')),
    submitted_at timestamptz NOT NULL DEFAULT now(),
    source_path text,
    fields jsonb NOT NULL CHECK (jsonb_typeof(fields) = 'object'),
    email text GENERATED ALWAYS AS (fields ->> 'email') STORED,
    notification_started_at timestamptz,
    notified_at timestamptz
);

CREATE INDEX IF NOT EXISTS submissions_type_date_idx ON site_forms.submissions (form_type, submitted_at DESC);

COMMIT;
