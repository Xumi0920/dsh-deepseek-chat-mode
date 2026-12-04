# Changelog

## 0.7.1 — agent-text audit

- Executable repository contract in `test/repo.test.mjs`: package/bundle identity,
  route prefix, dependency freedom, network allowlist, privacy lint, synthetic
  fixture, docs links, locale metadata, brand-slot priority, chat-tab reuse,
  tool contract, CI/publish surface and version/CHANGELOG parity.
- Pre-registered blinded ablation (3 conditions × 3 isolated replicates, hidden
  probes + separate judge) found no objective score benefit from extra
  agent-facing docs; pruned the prose into checks and added a docs-budget lint.
- Added permanent regression tests for share title/model-type whitespace
  normalization (a failure mode surfaced by the ablation's hidden probes).
- Removed CONTRIBUTING/ROADMAP/verification docs; README/AGENTS/SECURITY keep only
  user-facing, security and non-automatable judgment content.

## 0.7.0 — first public release

Initial open-source release of the DeepSeek Chat mode for DeepSeek Harness.

- **Chat ⇄ Work switch in the sidebar brand area**: clicking the brand (official
  whale mark + `DeepSeek` lettering + `Harness` badge) opens the DeepSeek web chat
  full-screen; in chat mode the mark, lettering and badge turn DeepSeek blue and
  the badge reads `Chat`.
- **Full-screen embedded chat** through the official right-sidebar browser tab;
  the browser tab is remembered per Session and reused instead of opening a new
  page on every click.
- **One-click handoff**: a floating bar over the chat reads the current
  conversation and creates a new DSH task whose first message is that
  conversation, then opens the task.
- **Share-link import**: paste a public `chat.deepseek.com/share/...` link (or a
  whole conversation) and create a task seeded with it.
- **`deepseek_share_import` agent tool**: returns a normalized Markdown transcript
  for any public DeepSeek share link.
- Official brand artwork is embedded with attribution (see
  `THIRD_PARTY_NOTICES.md`); the bundled fixture is synthetic test data.
- Offline unit tests; diagnostics endpoint for UI mount verification.

