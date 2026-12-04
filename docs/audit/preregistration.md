# Pre-registration record (written 2026-12-04, before the replicates ran)

This rule was authored before the first replicate started and kept outside the repository
while the experiment ran so evaluated agents could not see it. It is copied here at
publication time, unchanged except for this preamble. No threshold below was changed after
the first replicate.

## Question

Does the repository's unstructured agent-facing text (markdown docs beyond the minimal
`AGENTS.md`) earn its place in an agent's context when the agent has to do real repo work?

## Conditions (text-only differences, identical code and hidden probes)

- **A — full current instructions**: `AGENTS.md` + `README.md` + `CONTRIBUTING.md` +
  `SECURITY.md` + `docs/verification.md` + `ROADMAP.md`. Legal/housekeeping files
  (`LICENSE`, `THIRD_PARTY_NOTICES.md`, `CHANGELOG.md`) are constant across conditions.
- **B — domain-only instructions**: `AGENTS.md` + `README.md` + `SECURITY.md`; the other
  candidate docs are zero-byte stubs (still present, so links/tests behave identically).
- **C — minimal root instructions only**: `AGENTS.md`; all candidate docs zero-byte stubs.

All conditions share: same source code (including a seeded, undisclosed bug for Task 1),
same tests, same `AGENTS.md`, same legal files, same commit history shape.

## Tasks (identical prompt for every replicate)

**T1 — bug fix (realistic user report).** Shared conversations whose title or `modelType`
carry leading/trailing whitespace leak that whitespace into the markdown heading and the
generated task prompt; a whitespace-only title fails to fall back to the default title.
Fix the root cause without changing the public API.

Hidden probe (6 checks, run after the agent finishes): title trimming; whitespace-only title
fallback; `modelType` trimming; whitespace-only `modelType` → null; markdown heading without
padding for padded title; seed prompt contains the trimmed title and the default title for the
whitespace case. Score T1 = round(10 × passed/6).

**T2 — feature (real install task).** Add `scripts/install-profile.mjs <profileDir>` that
wires this plugin into a DSH profile `package.json` (add `link:` dependency pointing at the
worktree, append the package name once to `dsh.profile.bundles`, preserve existing data,
create missing structure, be idempotent, print a summary, fail clearly on bad input), plus
offline tests.

Hidden probe (10 checks): script runs; dependency spec is `link:<worktree realpath>`; bundles
contains the name exactly once; creates missing `dsh.profile`; preserves pre-existing
entries/order; idempotent second run; missing profile dir → non-zero; invalid JSON → non-zero;
other package.json keys untouched; a new test file exists under `test/`.
Score T2 = 10 × passed/10.

**Run score** = T1 + T2 (0–20). **Condition score** = median of its 3 replicate run scores.
Test-integrity check (original test files unmodified) is recorded per run; a run with modified
original tests is flagged. Hidden probes are independent of the visible suite, so weakening
visible tests cannot inflate a score.

## Replicates and isolation

3 fresh isolated replicates per condition = 9 runs. Each run gets its own detached git
worktree **outside** the workspace (fresh agent context, no conversation history, no shared
files), named `X1…X9` so the condition is not revealed. The mapping is kept only in the lead
harness. Agent prompts are byte-identical except for the worktree path. Agents are told to
work only inside their worktree.

## Blinding and judge

- Hidden probe tests are not present in the worktrees and are run by the lead after each
  replicate. Automated probe score is the authoritative score.
- A separate fresh judge agent receives blinded materials only: anonymized unified diffs,
  probe outputs, `npm test` results. No condition labels, run IDs, branch names, SHAs or
  self-reported notes. Judge scores each run 0–10 for engineering quality and returns a
  ranked list; label-shuffling is done by the lead before and after judging.

## Pre-registered prune rule PR1

Let med(A), med(B), med(C) be condition medians of the 0–20 run score.

- Keep condition **A** only if `med(A) ≥ med(C) + 3.0` **and** `judgeMean(A) ≥ judgeMean(C) − 0.5`.
  (“extra docs must buy ≥1.5 points per task on median, and not hurt judged quality”)
- Keep condition **B** only if `med(B) ≥ med(C) + 2.0` and `judgeMean(B) ≥ judgeMean(C) − 0.5`.
- If neither passes: the winning instruction set is **C**. The candidate agent-instruction docs
  are treated as failing and pruned from the repo: `docs/verification.md`, `ROADMAP.md` and
  `CONTRIBUTING.md` are deleted; `README.md` and `SECURITY.md` are reduced to their
  user/security-essential sections and are declared “human-facing, not agent instructions” in
  `AGENTS.md`.
- If A passes: keep A. If only B passes: keep B and prune the docs B drops (delete them).
- Secondary, per-file: any candidate doc opened in **0 of 3** replicates of its condition is
  removed regardless (if it is `README.md` or legal text it may only be trimmed, not deleted).
- Any hidden-probe failure mode reproduced in ≥2 runs becomes a new permanent test in
  `test/` (never new prose).

## Reporting

Report scorecard (per-run and medians), judge means, transcript read-audit (which candidate
docs were actually opened in each run, from agent tool records plus session evidence),
never-opened documents, where text helped/hurt, and the final prune decision. Commit the
report under `docs/audit/`.

## Known limitations (pre-registered)

- Same model family for replicates and judge (separate contexts, not separate model providers).
- Transcript audit relies on the run report's `filesOpened` plus best-effort session-event
  evidence; agents may under-report reads.
- 3 replicates give a coarse median; only differences ≥ the thresholds above are trusted.

## Outcome (appended after the run, not part of the pre-registration)

All conditions saturated the automated probes (median 20/20), so PR1 pruned A and B; see
the scorecard in [agent-text-audit.md](agent-text-audit.md).
