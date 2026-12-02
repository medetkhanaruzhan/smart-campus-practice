# Practice #13 — Task #08: Hypothetical Background Agent Specification (Issue #2)

**Target Issue:** #2 — *Add regression test for 121-minute booking*  
**Repository:** `https://github.com/medetkhanaruzhan/smart-campus-practice`  
**Status:** Specification only (no background agent launched)  

---

## 1. Objective
Autonomously author and verify a focused Vitest regression test suite (`src/lib/duration-feedback.regression.test.ts`) for Issue #2 on an isolated branch, verifying the improved 121-minute duration validation message (`'Booking cannot exceed 120 minutes. Please select a shorter time interval.'`) and all core booking invariants without modifying production code or fictional room data.

---

## 2. Acceptance Criteria
1. Dedicated test file `src/lib/duration-feedback.regression.test.ts` covers:
   - **T1:** `0`-minute duration (`start === end`) → `available: false`, `reasonCode: 'END_BEFORE_START'`.
   - **T2:** Exactly `120` minutes → `available: true`, `reasonCode: 'AVAILABLE'`.
   - **T3:** `121`-minute duration (both `checkAvailability` and `checkAvailabilityContract`) → `available: false`, `reasonCode: 'EXCEEDS_MAX_DURATION'`, exact message `'Booking cannot exceed 120 minutes. Please select a shorter time interval.'`.
   - **T4:** Overlapping booking → `available: false`, `reasonCode: 'OVERLAPS_EXISTING'`.
   - **T5:** Blocked room → `available: false`, `reasonCode: 'ROOM_BLOCKED'`.
   - **T6:** Adjacent booking intervals (`570–600`, `660–720`) → `available: true`, `reasonCode: 'AVAILABLE'`.
   - **T7:** Immutability of `existingBookings`, `ROOMS`, `EXISTING_BOOKING`, `MAX_DURATION`, and `MINUTES_IN_DAY`.
   - **UI:** Application-level test verifying the updated message renders in `AvailabilityResult`.
2. Zero changes to `src/lib/availability.ts`, `src/lib/rooms.ts`, `src/App.tsx`, or `package.json`.
3. `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build` all exit with code `0`.

---

## 3. Allowed Files and Commands
- **Allowed Files (Write/Create):**
  - `src/lib/duration-feedback.regression.test.ts` (new file only)
- **Allowed Files (Read-Only):**
  - `src/lib/*.ts`, `src/components/*.tsx`, `src/App.tsx`, `package.json`
- **Forbidden Files:**
  - `src/lib/availability.ts`, `src/lib/rooms.ts`, `package.json`, `package-lock.json`, `AGENTS.md`, `.bolt/*`, `bug-detector*`, `.env*`
- **Allowed Commands:**
  - `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`
  - `git status`, `git diff`, `git add src/lib/duration-feedback.regression.test.ts`, `git commit`, `git push -u practice13 test/duration-regression`
- **Forbidden Commands:**
  - `npm run dev`, `npm install`, `npm ci`, `git push --force`, `git reset --hard`, `git merge`, `gh pr merge`

---

## 4. Isolated Branch, Sandbox & Runtime Limit
- **Base Branch:** `practice13/fix/duration-feedback` (`d98365260b264960bd079fd70854965862bf3284`)
- **Working Branch:** `test/duration-regression` (isolated Git worktree / branch)
- **Sandbox Mode:** Standard filesystem sandbox (workspace read/write only, no network access during test/build; network permitted only for authenticated `git push` and `gh pr create` after human approval)
- **Runtime Limit:** Maximum **10 minutes** wall-clock execution; maximum **20 tool calls**; hard stop if any verification command fails twice consecutively.

---

## 5. Security Restrictions
- Never read, print, or commit `.env*`, API keys, tokens, or credentials.
- Never use another collaborator's Git `user.name`, `user.email`, or `gh` auth session.
- Never install external packages or make external network/LLM calls.
- Never modify `AGENTS.md` or CI/lint/build configuration files.

---

## 6. Required Artifacts (Logs, Diff, Commit, PR)
1. **Test Logs:** Full stdout/stderr and exit codes from `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
2. **Diff Verification:** `git diff` confirming `0` modified tracked files and only `src/lib/duration-feedback.regression.test.ts` added.
3. **Commit:** `test: add duration feedback regression coverage (#2)` authored by `@ak1bolatova`.
4. **Pull Request:** Draft or open PR from `test/duration-regression` targeting `main` (or `fix/duration-feedback`), referencing `Closes #2` and requesting review from `@medetkhanaruzhan`.

---

## 7. Human Approval Requirements
Human sign-off is **mandatory** before:
1. Creating the commit or pushing `test/duration-regression` (confirming author identity matches `@ak1bolatova`).
2. Opening the Pull Request on `medetkhanaruzhan/smart-campus-practice`.
3. Merging any PR or closing Issue #2.
4. Modifying any file outside `src/lib/duration-feedback.regression.test.ts` if a test failure reveals a production defect.

---

## 8. Rollback Procedure
If the agent produces incorrect tests, fails verification, or touches an unintended file, restrict rollback strictly to agent-owned files and never run broad commands (such as `git checkout -- .` or `git reset --hard`) that could discard unrelated human changes:
1. Discard uncommitted changes only in the agent-owned file (or remove it if untracked): `git restore --worktree --staged -- src/lib/duration-feedback.regression.test.ts` or `rm -f src/lib/duration-feedback.regression.test.ts`.
2. If already committed locally (not pushed) on the isolated branch: `git checkout fix/duration-feedback && git branch -D test/duration-regression`.
3. If already pushed to `practice13/test/duration-regression`: do **not** force-push; revert only the agent's commit via `git revert <commit-sha>` or close the PR and open a clean branch from `practice13/fix/duration-feedback`.
