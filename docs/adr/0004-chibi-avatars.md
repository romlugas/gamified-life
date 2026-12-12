# ADR 0004 - Chibi avatars as a player option (1.2.0)

- Status: Accepted (board decision on ROM-260, 2026-12-12: card "Option avatars chibi : valider le plan", plan revision 3, including the 64 × 96 sprite format of ROM-258 and releasing 1.2.0 only with all 60 sprites).
- Date: 2026-12-12
- Deciders: board (chibi style as the alternative, 64 × 96 pixel sprites, release condition), CTO (everything below)
- Extends: [ADR 0003](0003-illustrations.md). Everything in ADR 0003 still applies; this ADR adds a second avatar style next to the painted avatars, it replaces nothing.

## Context

The board wants players to be able to choose, in Paramètres, between the current painted avatars (ADR 0003 D4) and a chibi style. The chibi style was validated on the novices in ROM-258: transparent PNG pixel-art sprites, 64 × 96 px, 20 colours, feet on a shared baseline at 92 px. Six of the 60 sprites exist (the four Fantasy novices, Léna Classique and Léna Cyberpunk novices); 54 are still to be produced.

## Decision

- **D1 A setting, no migration.** New `Setting` key `avatar.style`, value `"illustrated"` (current avatars) or `"chibi"`. A missing key or an unknown value means `"illustrated"`. No seed row and no Prisma migration, so a 1.1.0 database keeps showing the current avatars with no action. The value is stored in the database, so it survives logout and applies to every browser of the player. It does not change the chosen character (`avatar.character`, ADR 0003 D5), the level, rank, EXP or Gold.
  - Server: `getSettings` / `updateSettings` expose `avatarStyle` (zod `z.enum(["illustrated", "chibi"])`), `updateSettingsAction` accepts it, `apps/web/src/server/README.md` documents the key.
- **D2 Where the player sets it.** In the existing Avatar section of Paramètres (`#avatar`), under the current character: a native radio group "Style des avatars" with "Avatars actuels" (default) and "Avatars chibi". Each option shows a preview of the player's character, in its current appearance and the current universe. Saving follows the theme model: immediate save, rollback with the existing error message if it fails, no page reload.
- **D3 Where it applies.** Everywhere `AvatarFigure` renders an avatar: dashboard hero, character sheet (large image and the appearance "road", locked silhouettes included), initial choice screen, change-character dialog, top-bar thumbnail and header portraits. The initial choice screen shows the stored style (so a new player sees the current avatars) and gets no style switch of its own unless the board asks for one.
- **D4 Files.** `apps/web/public/illustrations/avatars-chibi/{universe}/{character}-{a..e}.webp`, with the same universes, characters and appearance letters as ADR 0003 D3-D4: 60 sprites. This folder is separate from `avatars/`; the current avatar files are neither changed nor moved. Owner: Designer, delivered by the Illustrator (see `ARCHITECTURE.md`).
- **D5 Format.** Lossless WebP (`cwebp -lossless -exact`) at the native 64 × 96 size, transparent, non-premultiplied alpha. This keeps the single WebP format of ADR 0003 D6 and loses no colour. Sprites are never pre-upscaled: one file per sprite whatever the display size.
- **D6 Budget.** About 2 KB per sprite, about 120 KB for the 60, inside the 15 MB total of ADR 0003 D7. `scripts/check-budgets.mjs` checks, for every file under `avatars-chibi/`: exactly 64 × 96, alpha channel present, ≤ 8 KB, file name pattern. Masters stay outside the repository (ADR 0003 D8, `GamifiedLife-art/`); the export is reproducible with the tool in `docs/design/tools/illustrations/` and every prompt is recorded in the `docs/design/` registry (ADR 0003 D10).
- **D7 Sharp display by integer multiples.** Chibi sprites use `image-rendering: pixelated` and are scaled only by whole multiples of their 96 px height. The frame keeps the current 2:3 ratio, so layouts keep their shape:

  | Size | Current (mobile / desktop) | Chibi (mobile / desktop) |
  |---|---|---|
  | hero (dashboard) | 170 / 360 | 192 (×2) / 384 (×4) |
  | choice (initial choice) | 200 / 280 | 192 (×2) / 288 (×3) |
  | choice compact (Paramètres) | 160 | 192 (×2) |
  | sheet (character sheet) | 300 / 480 | 288 (×3) / 480 (×5) |
  | road (appearance road) | 120 / 180 | 96 (×1) / 192 (×2) |

  Height differences are 0 to 32 px; review checks screenshots for pushed or clipped elements. The idle "breathing" animation is off for chibi sprites (a 2 px offset outside the pixel grid would show). The oval shadow, fade-in, locked silhouette (`brightness(0)`) and `alt` texts stay as they are.
- **D8 Fallback, per image.** 1. the chibi sprite; 2. the current avatar of the same character, universe and appearance; 3. the current generic silhouette. It reuses the existing `LoadableImage` mechanism (error and already-cached detection) with one more nested level, so a missing sprite never leaves an empty frame. A page loads only the images of the current universe and the current style.
- **D9 Round thumbnails.** Top bar (32/40 px) and portrait (96 px) crop the head with an integer scale: ×1 in the thumbnail, ×2 in the portrait. The crop box is the same for all 60 sprites, since they share one grid (feet at 92 px). The Illustrator provides the box with the first batch.
- **D10 Switch without reload.** Like `data-theme`, the style is set on `<html data-avatar-style>` during server rendering, so the first paint is right (no flash). `components/avatar/appearance.tsx` also observes this attribute, so in Paramètres every avatar on the page switches at once.
- **D11 Release condition.** 1.2.0 ships only with all 60 sprites. Otherwise a player above the novice appearance, or in Classique or Cyberpunk, would see a mix of chibi and current avatars through the fallback (D8). Two board stops come before it during production: the remaining novices, then an evolution trial (Léna Fantasy b-e) proving that rank equipment reads at 64 × 96. Then the usual release process (QA verdict on the release commit, then the board's yes).

## Consequences

- The code ticket (setting, display, fallback, budget check, tests) and the image tickets touch no common file and run in parallel. The code ticket starts from `develop` after ROM-261 is merged (it edits the same avatar components) and is testable without sprites: the fallback shows the current avatars and the e2e uses a test sprite.
- The code ticket crosses ownership boundaries on purpose (`server/**`, `components/**`, `scripts/check-budgets.mjs`); its ticket lists the files.
- The Docker image grows by about 120 KB.
- The main risks are the readability of high-rank equipment at 64 × 96 (evolution trial, board stop) and keeping each character's face consistent across sprites (each batch reuses the validated novice head of the same character, as on ROM-258).
