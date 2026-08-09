-- Profile picture path served from the API (/uploads/avatars/...)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS avatar_url text;
