-- Branches of the documented Figma files. The review page has no Figma access of its own, so the
-- branch review workflow sends the list on every run; one row holds the whole list as JSON.
CREATE TABLE figma_branch_list (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  branches TEXT NOT NULL,
  refreshed_at TEXT NOT NULL
);

-- Comparisons of a branch with the published documentation, requested on the review page. The
-- workflow picks up queued requests, renders the branch and reports the review or why there is none.
CREATE TABLE branch_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_key TEXT NOT NULL,
  -- Id of the Figma file in components.config.json
  source TEXT NOT NULL,
  file_name TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  requested_by TEXT NOT NULL,
  requested_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'done', 'unchanged', 'failed')),
  started_at TEXT,
  finished_at TEXT,
  review_id TEXT,
  -- The workflow run that renders or rendered the branch
  run_url TEXT,
  message TEXT
);

CREATE INDEX branch_requests_status ON branch_requests (status);
