# Contributing

How work moves from a ticket to a release. Folder ownership is in [ARCHITECTURE.md](ARCHITECTURE.md).

Remote: private GitHub repository [`romlugas/gamified-life`](https://github.com/romlugas/gamified-life). Every change reaches `develop` through a pull request with green CI. Run `gh.exe` commands from `/tmp` (the Windows `gh.exe` cannot use a WSL working directory) and pass `--repo romlugas/gamified-life`.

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
git -C "$REPO" fetch origin
git -C "$REPO" worktree add -b feature/ROM-NN-short-slug "$WT" origin/develop
cd "$WT"
```

If the worktree already exists (a second run on the same ticket), `cd "$WT"` and run `git status`. To pick up new work from `develop`: `git fetch origin && git merge origin/develop` (merge, not rebase).

Merges happen on GitHub (squash), so nobody needs a local `develop` worktree.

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

1. Commit everything on your branch and push it: `git push -u origin feature/ROM-NN-short-slug`.
2. Open a pull request into `develop`, title `ROM-NN <short title>`:
   ```bash
   cd /tmp && gh.exe pr create --repo romlugas/gamified-life --base develop \
     --head feature/ROM-NN-short-slug --title "ROM-NN <short title>" --body "..."
   ```
   CI (GitHub Actions: `scripts/check.sh` + amd64/arm64 image build, no push) must be green on the last commit. Run locally only the targeted checks CI does not cover.
3. Comment on the ticket:
   ```
   PR: #N (feature/ROM-NN-short-slug @ <commit hash>), CI: green
   What changed: ...
   How it was checked: CI run, other targeted checks
   Not verified: ...
   ```
4. Set the ticket to `in_review` and assign it to the CTO.

The CTO reviews the diff and CI, then either squash-merges the PR into `develop` (`gh.exe pr merge N --repo romlugas/gamified-life --squash --delete-branch`), removes the owner's worktree and local branch, and closes the ticket, or sends it back with specific comments.

## Release

1. The CTO creates `release/X.Y.Z` from `develop` and opens a QA ticket for the head commit.
2. Fixes for the release branch go on `fix/ROM-NN-slug` branches created from `release/X.Y.Z`.
3. After QA says "OK to release" for that commit and the board says yes on the release ticket, the CTO merges the release PR into `main` with a merge commit, tags `vX.Y.Z` and merges `main` back into `develop` through a PR.
4. Pushing the `vX.Y.Z` tag runs `publish.yml`, which pushes `ghcr.io/romlugas/gamified-life:vX.Y.Z` and `:latest` (ADR 0002). That is the only way an image is published; nobody pushes images by hand. Nobody deploys: the board deploys.
