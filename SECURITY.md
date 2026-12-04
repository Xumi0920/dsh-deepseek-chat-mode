# Security policy

## Reporting a vulnerability

Please report security issues privately through GitHub's
[Security Advisories](https://github.com/Xumi0920/dsh-deepseek-chat-mode/security/advisories/new).
Do not open a public issue for an unpatched vulnerability. This is a personal
open-source project maintained on a best-effort basis.

## Data flow

- **Public share links.** The Host half reads a conversation the user deliberately
  shared through DeepSeek's public share-content endpoint. No DeepSeek account
  credentials are used for this request.
- **In-chat handoff.** The client asks the embedded official browser view for the
  currently rendered conversation text, sends it to the local Host route, and the
  Host turns it into a DSH task. The text becomes part of that task's session log.
- **Local state.** Only two preferences are kept in `localStorage`: the optional
  task instruction and the per-Session chat tab id. No analytics, no telemetry, no
  remote logging.
- **Local HTTP routes.** Same-origin JSON routes are registered on the local DSH
  web server; the same-origin guard is enforced by the repository checks. A local
  process able to forge those headers already has equivalent local privileges.

## Trust boundary

The plugin runs with the same privileges as the DSH process that loads it. It does
not escalate privileges, shell out to external programs, or read files outside its
own package.

## External dependency

Share reading and in-chat handoff depend on DeepSeek web internals. Changes there
are a reliability risk, not a security bypass; failures must be reported honestly
(see `AGENTS.md`).
