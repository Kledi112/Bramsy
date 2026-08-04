-- App role used by the API (not a superuser; subject to RLS)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'bramsy_app') THEN
    CREATE ROLE bramsy_app LOGIN PASSWORD 'bramsy_app_dev_change_me';
  END IF;
END
$$;

ALTER ROLE bramsy_app WITH LOGIN PASSWORD 'bramsy_app_dev_change_me';

GRANT CONNECT ON DATABASE bramsy TO bramsy_app;
GRANT USAGE ON SCHEMA public TO bramsy_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE users TO bramsy_app;
GRANT USAGE, SELECT ON SEQUENCE users_user_id_seq TO bramsy_app;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_select_own ON users;
DROP POLICY IF EXISTS users_update_own ON users;
DROP POLICY IF EXISTS users_delete_own ON users;
DROP POLICY IF EXISTS users_insert_signup ON users;

-- Authenticated requests set: SET LOCAL app.current_user_id = '<id>'
CREATE POLICY users_select_own ON users
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

CREATE POLICY users_update_own ON users
  FOR UPDATE
  USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
  WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

CREATE POLICY users_delete_own ON users
  FOR DELETE
  USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

-- No INSERT policy: new rows are created only via register_user() (SECURITY DEFINER)

-- Bypass RLS only inside these auth helpers (run as table owner)
CREATE OR REPLACE FUNCTION register_user(
  p_full_name text,
  p_email text,
  p_password_hash text
)
RETURNS TABLE (user_id integer, full_name text, email text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO users (full_name, email, password)
  VALUES (p_full_name, lower(p_email), p_password_hash)
  RETURNING users.user_id, users.full_name::text, users.email::text;
END;
$$;

CREATE OR REPLACE FUNCTION lookup_user_for_login(p_email text)
RETURNS TABLE (user_id integer, full_name text, email text, password_hash text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT u.user_id, u.full_name::text, u.email::text, u.password::text
  FROM users u
  WHERE u.email = lower(p_email);
END;
$$;

REVOKE ALL ON FUNCTION register_user(text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION lookup_user_for_login(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION register_user(text, text, text) TO bramsy_app;
GRANT EXECUTE ON FUNCTION lookup_user_for_login(text) TO bramsy_app;
