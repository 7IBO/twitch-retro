# Rules of this repository

The rules shared by every app of Thibault's come with the common kit, a
plugin of his Claude account loaded in every thread: the floor it states
when the thread starts (`kit/floor.md`), the skill `socle:rules` for a
topic (git, pull requests, review, quality, texts, interface, design,
accessibility, performance, SEO, CI, accounts and keys, threads, Linear),
`socle:traps` for the tools, and the shared reviewers. Where a thread does
not have the kit, the same rules are in 7IBO/socle (`kit/floor.md`,
`code/`, and at its root `threads.md`, `linear.md`, `challenge.md`,
`ops/account-security.md`). This file keeps only what is Twitch Retro's
own, and wins where it says more; `CLAUDE.md` and the rest of `docs/` win
over it. Memo written on 9/12/2026, in place of the copy of the socle's
rules.

Twitch Retro has no database, no account and no server of its own: the
export is read in the browser, and two Vercel functions answer it. The
socle's rules on the shared server, production databases, migrations,
backups and scheduled jobs do not apply while that holds.

## What waits for Thibault

- **Production**: every push to `main` deploys production on Vercel, a
  docs-only change too. A pull request, a revert included, is merged
  without asking once the CI is green and two reviews are answered
  (Thibault's standing go of 18/12/2026, for a merge without a migration:
  the site has no database). The go covers the deploy and the gestures of
  the next point: a spend, a public release or an announcement that the
  merge carries, and any other change to production made outside a merge,
  wait for his written word in the thread.
- **What leaves without him** (his rule of 29/12/2026, applied here on
  30/12): a legal text, an email to the users, or rows added to a database
  that change nothing stored and can be taken out, once two independent
  reviews are answered; he is told right after. Only the legal texts exist
  here today (legal notice and privacy policy). They leave within the
  limits of `socle:rules`, privacy: a clause about money stays his, and a
  text that takes a right away, adds a purpose or changes accepted terms
  is not in force at the merge, the users being told first. What still waits for his word is the list of
  `CLAUDE.md`, rule 3.
- **The repository is public**: everything written in it (code, docs,
  pull requests, commit messages, branch names) is published. No private
  detail, address, account or internal link goes in it.
- Vercel settings (in its dashboard; `vercel.json` follows the merge rule
  above), the domain and its DNS, and the Twitch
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
- `main` is held by a GitHub ruleset: no deletion, no force push, a
  pull request and the CI before a merge.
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
  only `.md` files skips the install, the tests and the build; the credit,
  texts and ids checks still run.
- Rolling back: revert the commit on `main` by a pull request, merged like
  any other, which deploys. Faster, and Thibault's gesture: in Vercel,
  promote the previous production deployment (Deployments, the deployment,
  Promote to Production); the revert still follows, or the next merge
  brings the fault back.
- No dependency bot: a pass once a month, and at once for an advisory.
  `.npmrc` makes npm wait seven days before it offers a new version (npm
  11.10 or later, an older one ignores it); `npm ci` installs what the
  lockfile holds, whatever its age.

## Design

- A new page or a new design direction waits for a board approved by
  Thibault before it is coded; another large change is shown on the board
  (`socle:rules`, design; `docs/design.md`).
- Screenshots of a visible change: 390 and 1280 px, in French and
  English.

## Gaps to the shared rules (26/12/2026)

- No performance or accessibility check runs here yet (Lighthouse, axe):
  the first thread that changes a page adds it, with the budgets of
  `socle:rules`, performance.
- `review-product` is still the socle's model, not yet rewritten with this
  app's criteria (privacy of the export, the violet accent, the two
  languages).
