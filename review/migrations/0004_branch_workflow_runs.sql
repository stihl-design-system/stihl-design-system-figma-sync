-- Starts of the branch review workflow, as it reports them when it asks for requests. GitHub runs
-- the schedule later than it says, so the page measures how often the workflow really comes and
-- tells whoever requested a comparison when to expect it. Only the most recent starts are kept.
CREATE TABLE branch_workflow_runs (
  started_at TEXT NOT NULL
);

CREATE INDEX branch_workflow_runs_started_at ON branch_workflow_runs (started_at);
