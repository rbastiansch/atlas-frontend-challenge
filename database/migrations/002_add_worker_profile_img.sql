ALTER TABLE workers
  ADD COLUMN IF NOT EXISTS profile_img text NOT NULL
  DEFAULT 'https://picsum.photos/id/237/200/300';

ALTER TABLE workers ALTER COLUMN profile_img DROP DEFAULT;
