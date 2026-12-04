# Verification

Two layers. Details live in the checks themselves, not in prose.

## Automated

`npm test` is the source of truth: parser behavior and the client-half smoke test
(`test/share.test.mjs`, `test/client.test.mjs`) plus the repository contract
(`test/repo.test.mjs`). CI runs it on Node 22 and 24.

Optional live smoke against a real share link (network, not part of CI):

```bash
node test/live.mjs https://chat.deepseek.com/share/<id>
```

Diagnostics: the client reports mount events (no conversation content) at
`GET /dsh-deepseek-chat-mode/client-events` on the local DSH origin.

## Manual checklist (UI, DSH Desktop profile)

- [ ] Left sidebar brand shows whale mark + `DeepSeek` + black `Harness` badge.
- [ ] Clicking it opens `chat.deepseek.com` full-screen; brand turns DeepSeek blue
      with a blue `Chat` badge.
- [ ] Clicking again collapses the chat and restores the black `Harness` state.
- [ ] Clicking several times reuses the same chat tab (no duplicate pages).
- [ ] Floating bar shows the handoff, share-import and collapse actions.
- [ ] Handoff creates a DSH task whose first message is the conversation, then
      opens it.
- [ ] Share-link import reads the clipboard link, previews it, creates the task.
- [ ] Light and dark themes render the brand switch correctly.

## Known limits

- In-chat handoff reads rendered page text, so very long conversations may be
  partially captured; prefer the share-link path when completeness matters.
- The embedded browser follows the official right-sidebar browser's rules; the
  web chat may need a fresh sign-in after an app restart.
