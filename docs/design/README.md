# Design (docs/design)

Owner: Designer (ARCHITECTURE.md, file ownership). Tickets: ROM-192 (M1), ROM-228 (1.1.0 illustrations and RPG screens).

| File | What it is | Main consumer |
|---|---|---|
| [design-system.md](design-system.md) | Principles, typography (bundled OFL fonts), spacing, radius, elevation, colour usage, **contrast report**, components (buttons, cards, EXP bars, difficulty badges, stage chips, toasts, modals, empty states…), icons (Lucide, ISC), motion, accessibility checklist | Frontend (M2) |
| [tokens.json](tokens.json) | Semantic tokens for **Sombre (dark), Clair (light), Fantasy, Cyberpunk**: same keys in every theme, including the `scene.*` 3D palette | Frontend (`apps/web/src/styles`), 3D scene |
| [screens.md](screens.md) | Low-fi wireframes, desktop + mobile, for all MVP screens, with French copy, states and the data each screen needs (⚠️ marks new backend needs) | Frontend, Backend (estimation), QA |
| [illustration-direction.md](illustration-direction.md) | **1.1.0** (ADR 0003): illustrated style guide from the ROM-227 reference, 3 universes, 4 characters, 5 appearances, framing, scenes, image count and weight, prompt templates, export spec, trial spec (step 3) | Illustrator, Frontend (1.1.0) |
| [rpg-screens.md](rpg-screens.md) | **1.1.0** low-fi wireframes, desktop + mobile, French copy, states and data: avatar choice, dashboard, map of life areas, quest journal, character sheet, merchant, settings | Frontend, Backend (estimation), QA |
| [3d-direction.md](3d-direction.md) | **Replaced in 1.1.0** by illustration-direction.md (ADR 0003). Kept until the 1.1.0 integration removes the 3D. Low-poly art direction for the dashboard scene, avatar tiers, area crystals, effects, 3D Marketplace, theme variations, procedural vs glTF, 2D fallback | Frontend (M3) |
| [img/](img/) | `theme-swatches.svg` (generated), `scene-layout.svg`, `avatar-tiers.svg`, `avatar-tier-{a..e}.svg` (2D fallback avatars, generated from the glTF models; 3D, replaced in 1.1.0); `avatar-framing.svg`, `rpg-dashboard.svg`, `rpg-map.svg` (1.1.0) | Frontend |
| [3d-src/](3d-src/) | Source of the glTF models (code-generated, original work): `npm run build` writes `apps/web/public/models/*.glb`, previews and the fallback SVGs. See [`apps/web/public/models/README.md`](../../apps/web/public/models/README.md) | Designer, Frontend (M3) |
| [tools/](tools/) | `check_tokens.py` (same keys + WCAG contrast; exits 1 on failure), `make_swatches.py` (regenerates the swatch image) | Designer, anyone changing tokens |
| [tools/illustrations/](tools/illustrations/) | `export.mjs`: PNG masters → WebP for `apps/web/public/illustrations/` (framing, sizes, quality ladder, budget check). Own `package.json` (`sharp`), not part of the app workspaces: `cd docs/design/tools/illustrations && npm ci && node export.mjs <masters> <out>` | Designer, Illustrator |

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

## 1.1.0 decisions (ROM-228)

1. **Presentation only**: rules and data do not change; « Tâches », « Quêtes », « Domaines de vie » stay as labels, RPG names (Carte, Journal, Marchand) are subtitles.
2. **Transparent avatars, normalised by the export script** (same scale and feet line for all 60); the shadow is CSS.
3. **3 scenes per universe** (`hub`, `map`, `merchant`): 69 images in total, about 7.2 MB estimated (budget 15 MB).
4. **Text never on the painting**: words and numbers sit on `surface` panels, so the 1.0 contrast checks still hold.
5. **The only new backend need is the `avatar.character` setting.** New route `/personnage` (character sheet) and `/personnage/choix` (choice).
6. Trial character: `lena` (the ROM-227 reference), 5 appearances in Fantasy and Cyberpunk.

## Open points for the CTO

- 1.1.0: hide the 1.0 avatar colour fields (they only recoloured the 3D model; data kept) and the « Scène 3D » setting. To confirm in the integration ticket.

- Small read helpers noted in screens.md (⚠️): login reward preview, EXP today per area, reward claim counts, transaction period totals, longest streak (or drop it).
- New `Setting` keys: `reducedMotion` (needed), `tasks.view` and `confirmStatUpgrade` (optional).
- Avatar glTF models: a follow-up Designer ticket before the M3 scene work (a procedural placeholder is specified so M3 is not blocked).
- Not designed (not in the spec): change password from the UI.
