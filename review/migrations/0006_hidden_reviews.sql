-- The review of a Figma branch can be taken off the overview on the first page: branches are compared
-- again and again, and their reviews would bury the releases. It stays reachable through its link.
ALTER TABLE reviews ADD COLUMN hidden_at TEXT;
