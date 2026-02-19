# Project TODO

This file tracks the main issues discovered while reviewing the current project state.

## P0 - Reliability / Correctness

- [ ] Add idea deduplication to `scraper.js` and/or DB schema.
  - Problem: repeated scrapes can insert duplicate ideas (same title/source).
  - Done when: running scraper multiple times on same day does not create duplicates.

- [ ] Make `--test` mode in `scraper.js` actually deterministic and offline-safe.
  - Problem: `--test` is currently parsed but does not change behavior.
  - Done when: `node scraper.js --test` uses local fixtures/mocks and never depends on live APIs.

- [ ] Replace network-dependent `npm test` with real automated tests.
  - Problem: current `npm test` relies on live HN/PH network access and is flaky in restricted environments.
  - Done when: tests run reliably without internet and fail only on actual regressions.

## P1 - Product Workflow Gaps

- [ ] Add automation implementation for the schedule documented in `AUTOMATION.md`.
  - Problem: docs mention 9:00 AM and 11:00 PM jobs, but repo has no cron/systemd setup script.
  - Done when: there is a reproducible setup command/script for scheduled runs.

- [ ] Improve Product Hunt filtering and ranking quality.
  - Problem: some saved items are broad categories instead of clearly buildable products.
  - Done when: output consistently favors concrete buildable ideas.

## P2 - Code Hygiene

- [ ] Remove unused dependency/import (`cheerio`) if not needed.
  - Problem: `cheerio` is installed/imported but unused in current scraper logic.
  - Done when: dependency list and code imports reflect actual usage.

- [ ] Decide whether to version-control `tracker.db`.
  - Problem: DB is currently tracked, which can create noisy commits and merge friction.
  - Done when: team explicitly chooses either:
    - keep DB in git with policy, or
    - ignore DB and provide bootstrap/seed workflow.

## Suggested Order

1. Deduplication (P0)
2. Real offline tests + functional `--test` mode (P0)
3. Automation setup (P1)
4. PH filtering improvements (P1)
5. Dependency/DB policy cleanup (P2)
