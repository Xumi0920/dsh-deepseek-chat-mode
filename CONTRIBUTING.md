# Contributing

Thanks for taking a look! This is a small DSH plugin with zero runtime
dependencies.

## Development

Node.js 22+. The plugin itself runs inside DSH; the tests are plain Node and
fully offline.

```bash
git clone https://github.com/Xumi0920/dsh-deepseek-chat-mode.git
cd dsh-deepseek-chat-mode
npm test            # offline tests (node:test)
npm run test:live   # optional: real network smoke test, needs a share link
```

`test/repo.test.mjs` holds the executable repository contract (identity, routes,
dependency freedom, network allowlist, privacy patterns, docs links, publish
surface). Behavior tests live in `test/share.test.mjs` and
`test/client.test.mjs`. If a rule can be checked here, it should not be written
as prose elsewhere.

## Pull requests

- Prefer checks over prose: when a review comment is mechanically checkable, add
  it to `test/repo.test.mjs` and delete the duplicated explanation.
- New UI uses DSH theme tokens; brand artwork may use its own colors (see
  `AGENTS.md` for the one pinned brand blue).
- For visual changes, include a before/after description or screenshot for light
  and dark themes.
- No runtime dependencies; no network hosts beyond the documented DeepSeek
  origin.

## Reporting issues

When reporting a rendering or handoff bug, include: DSH version, Desktop or Web
profile, the chat-tab state (open/closed), and any console error text. The plugin
records lightweight mount diagnostics at
`GET /dsh-deepseek-chat-mode/client-events` on the local DSH origin; that output
contains no conversation content.
