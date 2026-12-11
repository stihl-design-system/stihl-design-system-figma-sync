-- Devices that stay logged in after the shared login was entered once, so the browser does not ask
-- for it again after every restart. The id is a hash of the cookie, keyed with the login: the table
-- alone opens no session, and a new password ends them all.
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
