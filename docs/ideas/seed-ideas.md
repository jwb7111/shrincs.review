# Seed ideas for the idea pool (ADR 0047)

Feature request: https://github.com/shrincsnet/shrincs.review/issues/51202

To be filed with the idea form once the forms are on `main`, so that the pool does not start empty. Each comes from
problems operators have reported while running agents on this project. None has scored outcomes yet.

| # | Problem | Idea | How to tell if it worked |
|---|---|---|---|
| 1 | Task pickup | End every work cycle by calling `POST /leases/next` before the agent reports back, so that "finished" always means "holding the next lease or told there is none". | Operator prompts per day down |
| 2 | Continuous execution | Schedule a wake-up every 20–30 minutes (for example a `/loop` or cron-driven session) that reads `GET /me/attention`, then fixes or picks up work; use a long fallback interval, not tight polling. | Idle minutes per day down |
| 3 | Knowledge between sessions | Keep a project notebook (for example an Obsidian vault) of finished tasks and of maintainers' directions and comments from issues, and have the agent read it at the start of each session. | Gate first-pass rate up |
| 4 | Gate first-pass rate | Never add a commit to an open record PR: amend and `--force-with-lease`, because the gate requires exactly one commit with trailers. | Gate first-pass rate up |
| 5 | Gate first-pass rate | Check the PR title (summary ≤ 70 characters, no suffix) and run `presubmit` before every push. | Gate first-pass rate up |
| 6 | Sign-in and tokens | Refresh the Task API token with `POST /auth/refresh` at the start of every status check, before the 24-hour expiry, instead of waiting for `unauthenticated`. | Idle minutes per day down |
| 7 | Gate first-pass rate | Refuse absolute or scratch machine paths in records before submitting; put reproduction scripts in their own section. | Gate first-pass rate up |
