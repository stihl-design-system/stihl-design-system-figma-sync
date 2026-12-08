-- A comparison that ended can be taken off the list on the first page. The row stays: the review it
-- led to is untouched, and how long the rendering took still counts for the expected time.
ALTER TABLE branch_requests ADD COLUMN removed_at TEXT;
