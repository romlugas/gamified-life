# ADR 0003 - Illustrations replace the 3D scene (1.1.0)

- Status: Accepted (board decision on ROM-226, 2026-12-10; style reference validated on ROM-227).
- Date: 2026-12-10
- Deciders: board (illustrations instead of 3D, 3 universes, 4 avatars, 5 appearances, RPG presentation, the two stops), CTO (everything below)
- Supersedes: the react-three-fiber part of ADR 0001 (core stack) and milestone M3 "3D", from the 1.1.0 integration step onwards.

## Context

The board wants an app that looks and feels more like an RPG, with painted illustrations instead of the low-poly Three.js scene. A feasibility test (ROM-227: one Fantasy avatar, rank 1, OpenAI ImageGen, 1024 × 1536 PNG, about 1.7 MB) succeeded and its style is the reference for every image.

## Decision

- **D1 Illustrations replace the 3D.** The Three.js / react-three-fiber scene and the glTF models are removed in the 1.1.0 integration step, not before. Until then the 3D stays in place and keeps working.
- **D2 Game rules and data do not change.** Only the presentation changes: map of the life areas, quest log (tasks shown as quest objectives), character sheet, merchant. The labels "Tâches", "Quêtes" and "Domaines de vie" stay visible in the UI. The engine (`packages/engine`) is not touched.
- **D3 Three universes**, mapped from the existing theme setting, no new theme:

  | Theme (`tokens.json`) | Universe (image folder) |
  |---|---|
  | `light`, `dark` | `classic` |
  | `fantasy` | `fantasy` |
  | `cyberpunk` | `cyberpunk` |

  `light` and `dark` share the same images. The page colours around them still come from the theme tokens.
- **D4 Avatars.** 4 characters (2 women, 2 men) × 5 appearances × 3 universes = 60 images. The appearance is the existing tier group: `a` = rank tiers 1-2, `b` = 3-4, `c` = 5-6, `d` = 7-8, `e` = 9-10, that is `ceil(rankForLevel(level).tier / 2)`. It uses the tier number, never the rank name (the player can rename ranks).
- **D5 Avatar choice is a setting, not a schema change.** `Setting` key `avatar.character`, value = one of the 4 character ids. Absent means "not chosen yet": the app shows the choice screen once, on a new game (level 1) and also for a 1.0 player who upgrades, whatever their level. The player can change it later in Paramètres; level, rank, EXP and Gold are not affected. No Prisma migration.
- **D6 Static WebP assets in the image.** Committed under `apps/web/public/illustrations/` (owner: Designer) and served as static files. No runtime image optimiser and no CDN: files are pre-sized at export. Paths:
  - `avatars/{universe}/{character}-{a..e}.webp`
  - `scenes/{universe}/{scene}.webp` (the list of scenes is set by the Designer's art direction)
- **D7 Weight budget** (checked in review, and by a script once production starts):
  - avatar ≤ 150 KB each (60 files ≤ 9 MB);
  - scene ≤ 300 KB each;
  - all illustrations together ≤ 15 MB in the Docker image;
  - a page loads only the images of the current universe; images below the fold use `loading="lazy"`.
- **D8 Masters stay outside the repository.** The generated PNG originals live in `/mnt/d/AI/Agent team/GamifiedLife-art/` (never committed). Only the exported WebP files are committed. The export (PNG → WebP, resize, quality) is a reproducible script under `docs/design/tools/`.
- **D9 No text in images.** All words (French labels, names, numbers) are HTML, so they stay translatable, accessible and sharp. Every image has a French `alt` text, or `alt=""` when purely decorative.
- **D10 Originality.** Characters and scenes are original: no existing game, film or franchise character, no imitation of a named artist's style, no logos. Each image's prompt is recorded in `docs/design/` so it can be regenerated.

## Consequences

- The Docker image grows by up to 15 MB of images, and loses the three.js bundle and the glTF models (smaller JavaScript on every page).
- The `reducedMotion` and scene-mode settings lose their 3D meaning; the integration ticket decides what to keep (no data is deleted).
- `apps/web/public/models/` and `docs/design/3d-src/` are removed in the integration step, together with the three.js dependencies.
- Two board stops are mandatory: after the trial (one avatar, 5 appearances, Fantasy and Cyberpunk) before production of the images, and before the 1.1.0 delivery.
