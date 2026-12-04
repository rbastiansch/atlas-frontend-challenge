CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE TABLE IF NOT EXISTS workers (
  id text PRIMARY KEY,
  name text NOT NULL,
  profession text NOT NULL,
  initials text NOT NULL,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  description text NOT NULL,
  services text[] NOT NULL,
  catalog_order integer NOT NULL CHECK (catalog_order >= 0)
);
