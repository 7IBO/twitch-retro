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
  pull requests, commit messages, branch names) is published. No private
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

- Conventions, for a contributor without the kit: a branch named after
  its Linear issue (`gitBranchName`), a Conventional Commits header in
  English (`type(scope): summary`, 72 characters at most), no dash used
  as a pause, no credit to an AI assistant in a commit, a branch or a
  pull request; one pull request per issue, opened as a draft and marked
  ready once.
- Author `Thibault <71017357+7IBO@users.noreply.github.com>`.
  `scripts/commit-message.ts` (hook `commit-msg` and CI) refuses a credit
  to an AI, a `claude/…` branch and a message outside
  `type(scope): summary`; `.github/workflows/strip-credit.yml` removes a
  credit line from a pull request body. `scripts/check-ids.ts` refuses a
  ticket id in code and docs.
- Reviewers: `.claude/agents/` (`review-code`, `review-ops`,
  `review-product`), or the kit's.
- What refuses a pull request on top of the shared rules: a change that
  reads a new file or column of the export without saying so in its body,
  in `README.md` (`CLAUDE.md`, rule 4) and in the privacy policy
  (`CLAUDE.md`, « Deployment »); a
  visible change without screenshots at 390 and 1280 px, in French and
  English.

## CI

- One job (`ci.yml`, 10 min), on a pull request once it is ready, then
  on each push to it: a draft runs nothing. A pull request that changes
  only `.md` files skips the install and the build; the texts, ids and
  script tests still run.
- No dependency bot: a pass once a month, and at once for an advisory.

## Design

- A new page or a new design direction waits for a board approved by
  Thibault before it is coded; another large change is shown on the board
  (`socle:rules`, design; `docs/design.md`).
- Screenshots of a visible change: 390 and 1280 px, in French and
  English.

## Gaps to the shared rules (9/12/2026)

- Production goes out at every push to `main`, not through a scheduled
  Deploy Hook (`socle:rules`, ci-cd): the app is small and has no
  database; so since the site opened on 27/11.
- Rolling back: in Vercel, promote the previous production deployment
  (Deployments, the deployment, Promote to Production), then revert the
  commit on `main` by a pull request. Both are Thibault's gesture.
- No performance or accessibility check runs here yet (Lighthouse, axe):
  the first thread that changes a page adds it, with the budgets of
  `socle:rules`, performance.
- `review-product` is still the socle's model, not yet rewritten with this
  app's criteria (privacy of the export, the violet accent, the two
  languages).
- `main` has no branch rule: nobody else can push to it, but a force push
  or a deletion is not refused. A ruleset (no force push, no deletion) is
  his gesture in the repository settings.
- The commits up to 9/12/2026 carry his personal address as author, not
  the noreply one. Rewriting a public `main` is not worth it (copies and
  forks keep the old history); the GitHub setting that keeps the address
  private and blocks a push exposing it is his gesture.
