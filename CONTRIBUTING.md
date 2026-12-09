# Contributing

How work moves from a ticket to a release. Folder ownership is in [ARCHITECTURE.md](ARCHITECTURE.md).

> **Interim mode: local repository only.** There is no remote yet (open decision for the board, ADR 0001). Until there is one, branches stay local, the CTO reviews `git diff` and runs `scripts/check.sh` (the local CI), and merges locally. When a GitHub remote exists, this file switches to pull requests and CI.

## Branches

| Branch | Created from | Merges into | Who merges |
|---|---|---|---|
| `main` | - | - | Released code only. Each release merge is tagged `vX.Y.Z`. |
| `develop` | `main` | - | Integration branch. Every ticket lands here. |
| `feature/ROM-NN-short-slug` (or `docs/...`, `fix/...`) | `develop` | `develop` (squash) | CTO, after review |
| `release/X.Y.Z` | `develop` | `main` (merge commit), then `main` back into `develop` | CTO, only after QA "OK to release" and the board's yes |

- Nobody commits directly to `main` or `develop`. Only the CTO merges, after review.
- Never force-push, never rewrite history that someone else may have.

## One worktree per ticket

All agents share one checkout: `/mnt/d/AI/Agent team/GamifiedLife`. **Never switch branches, commit or edit files there.** It stays on `main` and is only used for `git worktree` commands.

Create your worktree (replace `ROM-NN` and the slug):

```bash
REPO="/mnt/d/AI/Agent team/GamifiedLife"
WT="/mnt/d/AI/Agent team/GamifiedLife-wt/ROM-NN"
git -C "$REPO" worktree add -b feature/ROM-NN-short-slug "$WT" develop
cd "$WT"
```

If the worktree already exists (a second run on the same ticket), `cd "$WT"` and run `git status`. To pick up new work from `develop`: `git merge develop` (merge, not rebase).

The CTO keeps `develop` checked out in `/mnt/d/AI/Agent team/GamifiedLife-wt/develop` for merges. Do not edit files there.

## Commits

- Message: `ROM-NN <short title>`, in English.
- Stage your own paths only (`git add packages/engine/...`), never `git add -A`.
- Set your identity on each commit:

```bash
git -c user.name="Backend Engineer (Paperclip agent)" -c user.email=backend-agent@paperclip.local \
  commit -m "ROM-NN <short title>"
```

Roles: `Backend Engineer`, `Frontend Engineer`, `DevOps Engineer`, `Designer`, `QA Engineer`, `CTO`, with the matching `<role>-agent@paperclip.local` address.
- Never commit a secret, a password, a `.env` file or a database file.

## Hand-off for review

When the ticket's "Done when" list is met:

1. Commit everything on your branch. `scripts/check.sh` passes from the worktree root (once it exists, from M1).
2. Comment on the ticket:
   ```
   Branch: feature/ROM-NN-short-slug @ <commit hash>
   What changed: ...
   How it was checked: scripts/check.sh (output summary), other checks
   Not verified: ...
   ```
3. Set the ticket to `in_review` and assign it to the CTO.

The CTO reviews, then either squash-merges into `develop`, removes the worktree and the branch, and closes the ticket, or sends it back with specific comments.

## Release

1. The CTO creates `release/X.Y.Z` from `develop` and opens a QA ticket for the head commit.
2. Fixes for the release branch go on `fix/ROM-NN-slug` branches created from `release/X.Y.Z`.
3. After QA says "OK to release" for that commit and the board says yes on the release ticket, the CTO merges into `main` with a merge commit, tags `vX.Y.Z` and merges `main` back into `develop`.
4. Nobody publishes images or deploys. The board deploys.
