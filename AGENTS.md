# AGENTS.md

Root instructions for agents working in this repository. `npm test` already
enforces structure, routes, dependency-freedom, the network allowlist, privacy
patterns, locale metadata, brand-slot priorities, chat-tab reuse, docs links and
the publish surface (`test/repo.test.mjs`). Do not restate those rules in prose —
read the checks.

Only these judgments cannot be checked mechanically:

1. **Visual intent.** The sidebar brand switch is neutral in workspace mode and
   DeepSeek blue `#4d6bfe` in chat mode. The blue is written inline on purpose;
   brand artwork must not follow the app accent theme.
2. **Honest failure.** Share reading and the in-chat handoff depend on DeepSeek
   web internals. When they break, report the real failure — never pretend the
   import or handoff succeeded, and never fabricate a transcript.
3. **Adapter isolation.** DeepSeek-specific knowledge stays in `src/share.js`
   (share parsing/fetch) and the guest-scrape function in `client.js`. New page
   assumptions go there, not scattered through state/UI code.
4. **Legal & branding.** This is not an official DeepSeek product. Keep
   `THIRD_PARTY_NOTICES.md` accurate, add no unlicensed brand assets, and imply
   no endorsement.
5. **Privacy.** Read only the public share the user provided or the conversation
   currently on screen. Never touch unrelated storage or credentials, and add no
   telemetry. (The privacy lint blocks obvious patterns; the judgment is yours.)
6. **Docs stay human-facing and minimal.** README/CHANGELOG are user docs and
   SECURITY is the vulnerability-reporting surface; they are not agent
   instructions. A 2026-12-04 blinded ablation found no objective benefit from
   extra agent-facing docs (all conditions solved both tasks), so the old
   CONTRIBUTING/ROADMAP/verification docs were deleted and a docs-budget check in
   `test/repo.test.mjs` blocks them from returning. When a rule becomes checkable,
   move it into `test/repo.test.mjs` and delete the prose that duplicated it.
