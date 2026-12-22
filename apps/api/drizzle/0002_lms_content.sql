-- LMS content columns: the portal routes lessons by slug and needs a paid lock
-- separate from the tier gate that already exists on courses.
ALTER TABLE courses ADD COLUMN IF NOT EXISTS icon VARCHAR(64);
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS slug VARCHAR(140);
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_premium BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_lessons_slug
  ON lessons (slug)
  WHERE slug IS NOT NULL;
