# Gamified Life

Self-hosted application (Docker / NAS) inspired by the Notion "Gamified Life OS" template, with a Three.js 3D scene. See `docs/cahier-des-charges.md` (in French) and `docs/adr/0001-stack.md`. Development is run by the Paperclip agent team.

## Development

Requires Node.js 24 (see `.nvmrc`).

```bash
npm ci            # install dependencies
npm run dev       # start the web app on http://localhost:3000
scripts/check.sh  # typecheck, lint, test, build
```

`scripts/check.sh` is the single check entry point. GitHub Actions (`.github/workflows/ci.yml`) runs it on every pull request into `develop`/`main` and on every push to them; no secrets, nothing is published.
