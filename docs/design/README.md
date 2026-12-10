# Design (docs/design)

Owner: Designer (ARCHITECTURE.md, file ownership). Ticket: ROM-192 (M1).

| File | What it is | Main consumer |
|---|---|---|
| [design-system.md](design-system.md) | Principles, typography (bundled OFL fonts), spacing, radius, elevation, colour usage, **contrast report**, components (buttons, cards, EXP bars, difficulty badges, stage chips, toasts, modals, empty states…), icons (Lucide, ISC), motion, accessibility checklist | Frontend (M2) |
| [tokens.json](tokens.json) | Semantic tokens for **Sombre (dark), Clair (light), Fantasy, Cyberpunk**: same keys in every theme, including the `scene.*` 3D palette | Frontend (`apps/web/src/styles`), 3D scene |
| [screens.md](screens.md) | Low-fi wireframes, desktop + mobile, for all MVP screens, with French copy, states and the data each screen needs (⚠️ marks new backend needs) | Frontend, Backend (estimation), QA |
| [3d-direction.md](3d-direction.md) | Low-poly art direction for the dashboard scene, avatar tiers, area crystals, effects, 3D Marketplace, theme variations, procedural vs glTF, 2D fallback | Frontend (M3) |
| [img/](img/) | `theme-swatches.svg` (generated), `scene-layout.svg`, `avatar-tiers.svg`, `avatar-tier-{a..e}.svg` (2D fallback avatars, generated from the glTF models) | Frontend |
| [3d-src/](3d-src/) | Source of the glTF models (code-generated, original work): `npm run build` writes `apps/web/public/models/*.glb`, previews and the fallback SVGs. See [`apps/web/public/models/README.md`](../../apps/web/public/models/README.md) | Designer, Frontend (M3) |
| [tools/](tools/) | `check_tokens.py` (same keys + WCAG contrast; exits 1 on failure), `make_swatches.py` (regenerates the swatch image) | Designer, anyone changing tokens |

When you change `tokens.json`:

```bash
python3 -I docs/design/tools/check_tokens.py docs/design/tokens.json --md   # must print OK
python3 -I docs/design/tools/make_swatches.py docs/design/tokens.json docs/design/img/theme-swatches.svg
```

Then paste the new contrast table into design-system.md §4.

## Key decisions

1. **Themes change the mood, not the layout**: one component set; themes swap colours, display font, radius and the 3D palette.
2. **Phone first** (the NAS is often used from a phone): bottom navigation with 5 slots, bottom sheets, 44 px targets, 16 px body text.
3. **French labels are long**: buttons never truncate; "Accueil" is the short bottom-nav label for "Tableau de bord".
4. **Rewards are shown before the action** (`Valider · +75 EXP · +8 Or`), computed with the pure engine functions.
5. **Fonts and icons are bundled** (Inter, Cinzel, Chakra Petch, JetBrains Mono under SIL OFL 1.1; Lucide under ISC). No CDN.
6. **3D is mostly procedural**: only the avatar (base + 5 tier sets, about 1.65 MB) needs glTF files. Everything else is code and is themed from `scene.*` tokens.
7. **The 2D fallback is a full view** of the same data and is built first (M2). The scene replaces it in M3.

## Open points for the CTO

- Small read helpers noted in screens.md (⚠️): login reward preview, EXP today per area, reward claim counts, transaction period totals, longest streak (or drop it).
- New `Setting` keys: `reducedMotion` (needed), `tasks.view` and `confirmStatUpgrade` (optional).
- Avatar glTF models: a follow-up Designer ticket before the M3 scene work (a procedural placeholder is specified so M3 is not blocked).
- Not designed (not in the spec): change password from the UI.
