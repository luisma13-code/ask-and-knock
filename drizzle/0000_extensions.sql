-- Extensions the rest of the schema depends on.
-- pg_trgm gives us similarity() and trigram indexes for typo-tolerant search.
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
