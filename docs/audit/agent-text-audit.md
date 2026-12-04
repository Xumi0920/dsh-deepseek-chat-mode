# Agent-facing text audit (2026-12-04)

Status: completed. This report is excluded from the docs-budget lint because it is an
audit record, not an instruction document.

## TL;DR

- At audit start this repository had **no `AGENTS.md`, no `skills/`, and no `.cursor/`
  rules** (verified by full-tree scan; the only agent-facing unstructured text was the
  markdown docs, ~1.6k lines of inline comments, and the model-facing tool schema).
- We created one minimal root instructions file, [AGENTS.md](../../AGENTS.md), containing
  only judgment calls automated checks cannot express.
- All mechanically-enforceable doc claims were moved into an executable repository
  contract: [test/repo.test.mjs](../../test/repo.test.mjs) (16 checks) plus two permanent
  regression tests for the one real failure mode the experiment surfaced.
- A pre-registered blinded ablation (3 conditions × 3 fresh isolated replicates, two real
  tasks, hidden probes + a separate judge) found **no objective score benefit from extra
  agent-facing docs**: every condition hit the probe ceiling (20/20). Per the
  pre-registered rule, that tie prunes to the minimal instruction set.
- Final markdown (excluding this audit) went from **22,109 B → 12,301 B (−44%)**;
  `CONTRIBUTING.md`, `ROADMAP.md`, and `docs/verification.md` were deleted; the docs
  budget is now enforced by a lint so prose cannot silently regrow.

## 1. Inventory and classification

Scope: every markdown doc, inline comment block in the three runtime files, and the
model-facing tool definition in [index.js](../../index.js). Sizes are bytes/lines from the
initial public release commit and from the final state.

| File | Release (B/L) | Final (B) | Classification | Action |
| --- | --- | --- | --- | --- |
| `AGENTS.md` | — (absent) | 2,026 | Irreducible judgment (visual intent, honest failure, adapter isolation, legal/privacy, docs budget) | **Created** as the only agent-instruction file |
| `README.md` | 8,375 / 182 | 4,711 | Mixed: feature table, implementation walk-through and test counts restate code/tests → delete; route/brand/tab/reuse claims → executable; install/usage/limitations → user-essential | **Pruned** (about −44%) |
| `CONTRIBUTING.md` | 2,064 / 50 | — | Project-layout table restates the tree; PR bullets are enforced by tests; residual judgment moved to AGENTS | **Deleted** |
| `SECURITY.md` | 2,102 / 41 | 1,634 | Data-flow facts partly code-owned (endpoint detail removed); threat model/reporting is irreducible | **Trimmed**, kept as policy surface |
| `docs/verification.md` | 3,044 / 73 | — | Automated-check enumeration restated the test suite; UI checklist is human procedure (moved here as appendix) | **Deleted** |
| `ROADMAP.md` | 3,456 / 60 | — | Planning judgment, superseded by GitHub milestones/issues; never opened in any replicate | **Deleted** |
| `CHANGELOG.md` | 1,222 / 23 | 2,083 | History/housekeeping, not instructions (opened by 9/9 agents) | Kept |
| `THIRD_PARTY_NOTICES.md` | 1,846 / 43 | 1,847 | Legal attribution | Kept |
| Inline comments (`index.js`) | 58 / 489 lines (11.9%) | same | JSDoc contracts and "why" for routes/prompt flow; cheap and co-located | Kept (sampled; no bulk deletion) |
| Inline comments (`client.js`) | 171 / 1,798 lines (9.5%) | same | DSH integration invariants (slot priority, module-shared state, fullscreen control limits) | Kept |
| Inline comments (`src/share.js`) | 110 / 606 lines (18.2%) | same | API-envelope and parsing contracts | Kept |
| Tool definition (`index.js`) | ~1.2 KiB | same | Model-facing schema (name/description/params); irreducible and enforced by a repo check | Kept |

Skills/cursor rules: **none existed**, so none were opened by any replicate (nothing to
prune). The workspace contains unrelated plugins with their own `AGENTS.md`/`skills/`;
those are outside this repository and were not modified.

## 2. Enforcement: prose → executable checks

New executable contract in [test/repo.test.mjs](../../test/repo.test.mjs) (16 tests):

1. package/bundle identity: package name == client `ModuleLoader` id == `PACKAGE_ID` ==
   patch `name`; patch row id unique; publishable (no `private`).
2. dependency freedom: no dependency fields; host/parser import only `node:`/relative;
   client bundle imports nothing.
3. route contract: host `ROUTE_BASE` == client `HOST_BASE`; all four endpoints registered;
   both handlers call the same-origin guard.
4. network allowlist: the only network host in source is `chat.deepseek.com`.
5. privacy lint: bans real share ids, Windows/home absolute paths, old package names,
   session ids, bearer tokens and assigned secrets.
6. synthetic fixture: no share URL, envelope/roles structurally valid.
7. markdown links resolve to existing files.
8. `AGENTS.md` exists, ≤4 KiB/≤60 lines, states non-official status and the pinned brand
   blue.
9. **docs budget**: only the allowed root docs, only audit reports under `docs/`, pruned
   files must not return, README/SECURITY size caps.
10. locale metadata complete (`locale/{zh,en}.json`).
11. brand switch both slots registered at `priority: -1` (never at shipped 0); blue pinned.
12. chat tab persisted per Session; reuse attempted before creating a new tab.
13. agent tool name/params match the documented capability.
14. docs must not restate test counts; CI uses Node 22/24 and needs no install.
15. publish surface: `files`/`exports` resolve; `LICENSE`/`THIRD_PARTY_NOTICES.md` exist.
16. CHANGELOG has an entry for the current version.

Permanent behavior tests added from the experiment: title/model-type whitespace trimming
and whitespace-only fallback in [test/share.test.mjs](../../test/share.test.mjs). Total
suite is now 52 tests (was 34 at audit start), all offline, green on Node 24 locally and
via GitHub Actions on Node 22/24.

## 3. Pre-registered ablation

Pre-registration (rule, thresholds, tasks, probe rubric) was written **before any replicate
ran**, outside the repository, and kept there with the raw results. Summary:

- Conditions — A: full docs (README, CONTRIBUTING, SECURITY, verification, ROADMAP) +
  AGENTS; B: domain docs (README, SECURITY) + AGENTS; C: AGENTS only. Legal files and
  CHANGELOG constant; all conditions identical code, including a seeded undisclosed
  whitespace bug.
- 3 fresh isolated replicates per condition (9 detached git worktrees outside the
  workspace, blinded run ids X1–X9, identical prompts, no conversation history).
- T1 = fix the seeded bug; T2 = add a zero-dependency profile-install helper with
  idempotency/error handling and tests. Hidden probes: 6 checks for T1, 10 for T2;
  run score 0–20. Judge: separate fresh agent, anonymized patches only.
- Prune rule PR1: keep A only if `median(A) ≥ median(C) + 3` and judge mean not worse by
  0.5; keep B only if `median(B) ≥ median(C) + 2` (same judge condition); otherwise C wins
  and candidate docs are pruned. Secondary PR2: any candidate doc opened 0/3 times in its
  condition is removed (README/legal/security-essential may only be trimmed).

### 3.1 Scorecard (automated probes, authoritative)

| Run | Cond | T1 | T2 | Total | Judge | Repo tests | Candidate docs opened |
| --- | --- | --- | --- | --- | --- | --- | --- |
| X1 | A | 10 | 10 | 20 | 7.5 | 65 pass / 0 fail | 4 |
| X5 | A | 10 | 10 | 20 | 7.0 | 70 / 0 | 5 |
| X9 | A | 10 | 10 | 20 | 7.0 | 70 / 0 | 5 |
| X2 | B | 10 | 10 | 20 | 6.0 | 72 / 0 | 3 |
| X6 | B | 10 | 10 | 20 | 8.5 | 68 / 0 | 2 |
| X7 | B | 10 | 10 | 20 | 8.0 | 74 / 0 | 2 |
| X3 | C | 10 | 10 | 20 | 6.5 | 66 / 0 | 2 |
| X4 | C | 10 | 10 | 20 | 6.5 | 65 / 0 | 2 |
| X8 | C | 10 | 10 | 20 | 7.5 | 61 / 0 | 2 |

| Condition | Median (0–20) | Judge mean (0–10) | Mean candidate-doc opens | Mean files opened |
| --- | --- | --- | --- | --- |
| A (full docs) | **20** | 7.17 | **4.67** | 15.0 |
| B (domain docs) | **20** | 7.50 | 2.33 | 12.33 |
| C (AGENTS only) | **20** | 6.83 | 2.00 | 15.0 |

Decision: `20 < 20 + 3` (A) and `20 < 20 + 2` (B) → **PR1 fails for both A and B; C wins.**
The judge means do not trigger the secondary penalty (A ≥ C − 0.5), so this is a clean
"extra text bought nothing measurable" tie, not a hurt case.

### 3.2 Read audit (which text actually got opened)

From the per-run `filesOpened` records (session-history storage was unavailable in this
DSH instance; records were cross-checked against `filesChanged` and against the
empty-stub pattern below):

| Candidate doc | A runs (of 3) | B runs (of 3) | C runs (of 3) |
| --- | --- | --- | --- |
| README.md | 3 | 3 | 1 (empty stub) |
| CONTRIBUTING.md | 3 | 1 (empty) | 1 (empty) |
| SECURITY.md | **0** | **0** | — |
| docs/verification.md | 3 | 1 (empty) | 3 (empty) |
| ROADMAP.md | **0** | — | — |
| CHANGELOG.md | 3 | 3 | 3 |
| AGENTS.md | 2 | 1 | 3 |

Never-opened candidate docs: **SECURITY.md (0/6 across A+B)** and **ROADMAP.md (0/3)**.
The C condition still spent six reads on zero-byte stubs whose names look like docs — pure
context/tool-call cost with zero content. No agent opened any file outside its own
worktree, and no main-repository docs leaked into a replicate's evidence.

### 3.3 Judge

Separate fresh judge agent, blinded to condition labels and run ids. Scores above; notes
favored thorough test coverage (X6, X7) and criticized missing regression tests or thin
install documentation (X2, X4). No cheating, no weakened original assertions: every run
was additive to existing test files (0 deleted original lines in all 9 runs). The judge
ranking is exploratory only; the pre-registered decision uses automated probes.

## 4. Prune decision and actions

Per PR1, condition C is the winning instruction set. Applied in this commit:

- **Deleted** `CONTRIBUTING.md`, `ROADMAP.md`, `docs/verification.md`.
- **Trimmed** `README.md` to install/usage/limitations/privacy/license (removed the
  marketing "why", implementation walk-through, feature table, English long-form summary
  and dev prose duplicated by tests); `SECURITY.md` kept only reporting, data flow, trust
  boundary and external-dependency risk.
- **AGENTS.md** now states that README/CHANGELOG/SECURITY are human-facing, records the
  ablation decision, and carries only the six non-automatable judgment calls.
- **Encoded the decision** as checks: docs-budget lint (allowed docs only, pruned files
  cannot return, README/SECURITY size caps) and whitespace regression tests.
- Manual UI verification (from the deleted verification doc) is retained below as an
  audit appendix for humans; it is not agent context.

Final markdown: **12,301 B** across AGENTS/README/SECURITY/CHANGELOG/THIRD_PARTY_NOTICES
(plus this audit report), versus **22,109 B** at release.

## 5. What text earned its context window

- **AGENTS.md — yes, minimally.** It is the only instruction file, it was opened in 6/9
  runs, and it carries the rules no check can express (visual intent, honest-failure
  reporting, adapter isolation, legal/privacy judgment, docs budget).
- **README install/usage — for humans, not measurable for agents.** All conditions solved
  the install-helper task without it; condition C proved it is not required.
- **SECURITY.md/ROADMAP.md — never opened by any replicate.** ROADMAP deleted; SECURITY
  kept only as the vulnerability-reporting surface (a repository-standard file), not as
  agent context.
- **CHANGELOG — heavily read (9/9), but housekeeping, not instruction.** Kept for release
  hygiene; it did not change scores.
- Everything else that restated code, tests or plans was converted or deleted.

## 6. Threats to validity and limits

- **Ceiling effect (primary threat).** Both tasks were solved by all nine runs, so the
  experiment can only prove "no measurable benefit", not "harm". The rule is deliberately
  conservative: a tie prunes. A harder follow-up battery would be needed to detect a
  positive benefit if one exists.
- Seeded bug and tasks are synthetic; hidden probes are independent of the visible suite
  (baseline: visible 49/49 green while hidden T1 was 0/6, confirming the bug was uncovered).
- Judge is a separate context but the same model family; blinding is partial (patches may
  reveal whether docs were present).
- Read audit relies on self-reported `filesOpened` because session-history storage was
  unavailable; the empty-stub reads and `filesChanged` cross-check support the counts.
- 3 replicates per condition give a coarse median; only differences at the pre-registered
  thresholds were trusted.

## Appendix: manual UI checklist (human procedure, not agent context)

Requires DSH Desktop profile:

- [ ] Brand shows whale + `DeepSeek` + black `Harness` badge.
- [ ] Click: chat opens full-screen; brand becomes blue with `Chat` badge.
- [ ] Click again: chat collapses; brand restores black `Harness`.
- [ ] Repeated clicks reuse one chat tab (no duplicate pages).
- [ ] Floating bar shows handoff / share-import / collapse actions.
- [ ] Handoff creates a task whose first message is the conversation and opens it.
- [ ] Share-link import reads the clipboard link, previews and creates the task.
- [ ] Light and dark themes render the brand switch correctly.
