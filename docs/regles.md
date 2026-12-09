# Rules of this repository

The rules shared by every app of Thibault's come with the common kit, a
plugin of his Claude account loaded in every thread: the floor it states
when the thread starts (`kit/floor.md`), the skill `socle:rules` for a
topic (git, pull requests, review, quality, texts, interface, design,
accessibility, performance, SEO, CI, accounts and keys, threads, Linear),
`socle:traps` for the tools, and the shared reviewers. Where a thread does
not have the kit, the same rules are in 7IBO/socle (`kit/floor.md`,
`code/`, and at its root `fils.md`, `linear.md`, `remise-en-question.md`,
`ops/securite-comptes.md`). This file keeps only what is Twitch Retro's
own, and wins where it says more; `CLAUDE.md` and the rest of `docs/` win
over it. Memo written on 9/12/2026, in place of the copy of the socle's
rules.

Twitch Retro has no database, no account and no server of its own: the
export is read in the browser, and two Vercel functions answer it. The
socle's rules on the shared server, production databases, migrations,
backups and scheduled jobs do not apply while that holds.

## What waits for Thibault

- **Production**: every push to `main` deploys production on Vercel, so
  a merge, a revert or a push to `main` waits for his written word in the
  thread. A docs-only change deploys too.
- **The repository is public**: everything written in it (code, docs,
  pull requests, commit messages, issue titles) is published. No private
  detail, address, account or internal link goes in it.
- Vercel settings, the domain and its DNS at Spaceship, and the Twitch
  app's keys (`TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, set by him in
  the Vercel project): his gesture.
- A public release or an announcement: his gesture (7IBO/marketing).

## Accounts and keys

- The Twitch app runs the client credentials flow only: no user token,
  no scope. Its secret lives in Vercel and `.env.local` (ignored by git),
  never in a file of the repository or in an argument of a command.
- A new account or key, or a rotation, is his gesture.

## Git and pull requests

- Author `Thibault <71017357+7IBO@users.noreply.github.com>`.
  `scripts/commit-message.ts` (hook `commit-msg` and CI) refuses a credit
  to an AI, a `claude/…` branch and a message outside
  `type(scope): summary`; `.github/workflows/strip-credit.yml` removes a
  credit line from a pull request body. `scripts/check-ids.ts` refuses a
  ticket id in code and docs.
- Reviewers: `.claude/agents/` (`review-code`, `review-ops`,
  `review-product` with this app's criteria), or the kit's.
- What refuses a pull request on top of the shared rules: a change that
  reads a new file or column of the export without saying so in its body,
  in `README.md` and in the privacy policy (`CLAUDE.md`, « Privacy »); a
  visible change without screenshots at 390 and 1280 px, in French and
  English.

## CI

- One job (`ci.yml`, 10 min), on a pull request marked ready only: the
  7IBO account's Actions minutes are shared by every app and nearly
  spent. A docs-only pull request skips the build.
- No dependency bot: a pass once a month, and at once for an advisory.

## Design

- Large changes only go through a board approved by Thibault before they
  are coded (`docs/design.md`); the method is `socle:rules`, design.
