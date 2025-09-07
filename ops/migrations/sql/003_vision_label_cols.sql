ALTER TABLE vision_label
  ADD COLUMN IF NOT EXISTS assigned_by text NOT NULL DEFAULT 'ai',
  ADD COLUMN IF NOT EXISTS review_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS model_version text;
CREATE INDEX IF NOT EXISTS vision_label_media_idx ON vision_label(media_id);

