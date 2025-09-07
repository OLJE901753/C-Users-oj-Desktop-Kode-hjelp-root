-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;

-- Helper GUC accessors and role helpers
CREATE SCHEMA IF NOT EXISTS app;

CREATE OR REPLACE FUNCTION app.current_project_uid() RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT current_setting('app.project_uid', true)
$$;

CREATE OR REPLACE FUNCTION app.roles() RETURNS text[]
LANGUAGE sql STABLE AS $$
  SELECT string_to_array(coalesce(current_setting('app.roles', true), ''), ',')
$$;

CREATE OR REPLACE FUNCTION app.has_role(role text) RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT role = ANY(app.roles())
$$;

-- Base tables
CREATE TABLE IF NOT EXISTS project (
  project_uid uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  client      text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_item (
  media_id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_uid  uuid NOT NULL REFERENCES project(project_uid) ON DELETE CASCADE,
  work_type    text NOT NULL,
  s3_path      text NOT NULL,
  s3_thumb     text,
  captured_by  text NOT NULL,
  captured_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vision_label (
  label_id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id    uuid NOT NULL REFERENCES media_item(media_id) ON DELETE CASCADE,
  model       text NOT NULL,
  label       text NOT NULL,
  confidence  double precision NOT NULL,
  bbox        jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS best_practice (
  bp_id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_uid  uuid NOT NULL REFERENCES project(project_uid) ON DELETE CASCADE,
  title        text NOT NULL,
  description  text,
  tags         text[],
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quiz_attempt (
  attempt_id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      text NOT NULL,
  quiz_id      text NOT NULL,
  answers      jsonb NOT NULL DEFAULT '[]'::jsonb,
  score        double precision NOT NULL,
  started_at   timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS training_report (
  report_id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      text NOT NULL,
  project_uid  uuid REFERENCES project(project_uid) ON DELETE SET NULL,
  summary      text NOT NULL,
  score        double precision,
  created_at   timestamptz NOT NULL DEFAULT now(),
  attachments  text[]
);

CREATE TABLE IF NOT EXISTS work_event (
  event_id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_uid  uuid NOT NULL REFERENCES project(project_uid) ON DELETE CASCADE,
  type         text NOT NULL,
  occurred_at  timestamptz NOT NULL DEFAULT now(),
  actor        text,
  payload      jsonb
);

CREATE TABLE IF NOT EXISTS cost_event (
  cost_id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_uid  uuid NOT NULL REFERENCES project(project_uid) ON DELETE CASCADE,
  amount       numeric NOT NULL,
  currency     char(3) NOT NULL,
  description  text,
  occurred_at  timestamptz NOT NULL DEFAULT now(),
  source       text
);

CREATE TABLE IF NOT EXISTS spec_chunk (
  chunk_id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_uid  uuid NOT NULL REFERENCES project(project_uid) ON DELETE CASCADE,
  section      text,
  text         text NOT NULL,
  embedding    vector(1536) NOT NULL,
  doc_uri      text,
  page_no      int
);

CREATE TABLE IF NOT EXISTS comms_message (
  message_id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_uid  uuid NOT NULL REFERENCES project(project_uid) ON DELETE CASCADE,
  channel      text NOT NULL,
  sender       text NOT NULL,
  recipient    text NOT NULL,
  body         text NOT NULL,
  sent_at      timestamptz NOT NULL DEFAULT now(),
  metadata     jsonb
);

CREATE TABLE IF NOT EXISTS audit_event (
  event_id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor      text,
  action     text NOT NULL,
  target     text,
  service    text,
  at         timestamptz NOT NULL DEFAULT now(),
  meta       jsonb
);

-- Composite and vector indexes
CREATE INDEX IF NOT EXISTS media_item_project_work_ts_idx ON media_item (project_uid, work_type, captured_at DESC);
CREATE INDEX IF NOT EXISTS work_event_project_ts_idx ON work_event (project_uid, occurred_at DESC);
CREATE INDEX IF NOT EXISTS cost_event_project_ts_idx ON cost_event (project_uid, occurred_at DESC);
CREATE INDEX IF NOT EXISTS comms_message_project_ts_idx ON comms_message (project_uid, sent_at DESC);
CREATE INDEX IF NOT EXISTS best_practice_project_ts_idx ON best_practice (project_uid, created_at DESC);
CREATE INDEX IF NOT EXISTS spec_chunk_project_idx ON spec_chunk (project_uid);
CREATE INDEX IF NOT EXISTS spec_chunk_embedding_ivfflat ON spec_chunk USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- RLS: enable and add policies based on project_uid and roles (admin bypass)
ALTER TABLE project ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_item ENABLE ROW LEVEL SECURITY;
ALTER TABLE vision_label ENABLE ROW LEVEL SECURITY;
ALTER TABLE best_practice ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_report ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE spec_chunk ENABLE ROW LEVEL SECURITY;
ALTER TABLE comms_message ENABLE ROW LEVEL SECURITY;

-- Helper predicate
CREATE OR REPLACE FUNCTION app.project_rls_pred(p_uid uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT app.has_role('admin') OR p_uid::text = app.current_project_uid()
$$;

-- Policies (SELECT/INSERT/UPDATE/DELETE)
DO $$
BEGIN
  PERFORM 1;
  -- project: admins only SELECT; others limited to their current project
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'project'
  ) THEN
    CREATE POLICY project_select ON project FOR SELECT USING (
      app.has_role('admin') OR project.project_uid::text = app.current_project_uid()
    );
  END IF;

  -- macro to add policies to tables with project_uid
END$$;

-- media_item
CREATE POLICY IF NOT EXISTS media_item_select ON media_item FOR SELECT USING (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS media_item_insert ON media_item FOR INSERT WITH CHECK (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS media_item_update ON media_item FOR UPDATE USING (app.project_rls_pred(project_uid)) WITH CHECK (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS media_item_delete ON media_item FOR DELETE USING (app.project_rls_pred(project_uid));

-- vision_label via media_item's project (join-free by function not possible), store redundant? skip RLS or derive via subquery
CREATE POLICY IF NOT EXISTS vision_label_select ON vision_label FOR SELECT USING (
  app.project_rls_pred((SELECT mi.project_uid FROM media_item mi WHERE mi.media_id = vision_label.media_id))
);
CREATE POLICY IF NOT EXISTS vision_label_modify ON vision_label FOR ALL USING (
  app.project_rls_pred((SELECT mi.project_uid FROM media_item mi WHERE mi.media_id = vision_label.media_id))
) WITH CHECK (
  app.project_rls_pred((SELECT mi.project_uid FROM media_item mi WHERE mi.media_id = vision_label.media_id))
);

-- best_practice
CREATE POLICY IF NOT EXISTS best_practice_select ON best_practice FOR SELECT USING (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS best_practice_modify ON best_practice FOR ALL USING (app.project_rls_pred(project_uid)) WITH CHECK (app.project_rls_pred(project_uid));

-- training_report (nullable project)
CREATE POLICY IF NOT EXISTS training_report_select ON training_report FOR SELECT USING (
  app.has_role('admin') OR (project_uid IS NOT NULL AND app.project_rls_pred(project_uid))
);
CREATE POLICY IF NOT EXISTS training_report_modify ON training_report FOR ALL USING (
  app.has_role('admin') OR (project_uid IS NOT NULL AND app.project_rls_pred(project_uid))
) WITH CHECK (
  app.has_role('admin') OR (project_uid IS NOT NULL AND app.project_rls_pred(project_uid))
);

-- work_event
CREATE POLICY IF NOT EXISTS work_event_select ON work_event FOR SELECT USING (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS work_event_modify ON work_event FOR ALL USING (app.project_rls_pred(project_uid)) WITH CHECK (app.project_rls_pred(project_uid));

-- cost_event
CREATE POLICY IF NOT EXISTS cost_event_select ON cost_event FOR SELECT USING (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS cost_event_modify ON cost_event FOR ALL USING (app.project_rls_pred(project_uid)) WITH CHECK (app.project_rls_pred(project_uid));

-- spec_chunk
CREATE POLICY IF NOT EXISTS spec_chunk_select ON spec_chunk FOR SELECT USING (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS spec_chunk_modify ON spec_chunk FOR ALL USING (app.project_rls_pred(project_uid)) WITH CHECK (app.project_rls_pred(project_uid));

-- comms_message
CREATE POLICY IF NOT EXISTS comms_message_select ON comms_message FOR SELECT USING (app.project_rls_pred(project_uid));
CREATE POLICY IF NOT EXISTS comms_message_modify ON comms_message FOR ALL USING (app.project_rls_pred(project_uid)) WITH CHECK (app.project_rls_pred(project_uid));


