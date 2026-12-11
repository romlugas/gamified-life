# 3D art direction: dashboard scene and 3D Marketplace

> **SUPERSEDED (1.1.0).** The 3D scene, the 3D Marketplace, their models and decoders were removed from the app in ROM-241. Replaced by [illustration-direction.md](illustration-direction.md) and [rpg-screens.md](rpg-screens.md) ([ADR 0003](../adr/0003-illustrations.md)). Kept for history only; do not implement it.

- Ticket: ROM-192 (M1). For: Frontend (M3: scene, effects, themes, 2D fallback, 3D Marketplace).
- Technical frame: ADR 0001, D7 (react-three-fiber/drei, `next/dynamic` without SSR, 2D fallback, glTF + meshopt, KTX2 above 256 px, decoders in `public/decoders`, ≤ 500 KB per model, ≤ 3 MB of 3D assets, `dpr` ≤ 1.5 and 1 on mobile, 30 FPS cap on mobile, shadows off on mobile).
- Palette: the `scene.*` keys of each theme in [`tokens.json`](tokens.json). The scene never hard-codes a colour, except the user's `barColor` and the avatar colours.
- **Original work only.** Nothing is taken from the Notion template or from any game. Every shape below is a generic primitive (crystal, floating island, market stall, cape, shield) designed for this project.

Tags used below: **[P]** procedural (built in code from three.js geometry, no asset file), **[G]** needs a glTF model (`.glb` in `apps/web/public/models/`, owned by the Designer).

## 1. Style

- **Low-poly, flat-shaded**: visible facets, `flatShading: true`, colours from **vertex colours or flat materials**, no texture maps (so no KTX2 is needed in V1). It is cheap, it reads well on a phone, and it themes by swapping material colours.
- One key light (directional, `scene.light-key`) + a hemisphere/ambient light (`scene.light-ambient`) + emissive materials for crystals, flames and gold. Fog (`scene.fog`) hides the edges of the world.
- Materials: `MeshStandardMaterial` (roughness 0.8, metalness 0) on desktop; `MeshLambertMaterial` on mobile. Emissive parts carry the "glow". **Bloom** (selective, low intensity) is a desktop-only extra; it is off on mobile and in reduced-motion mode.
- Scale: 1 unit = 1 m. The avatar is about 1.6 units tall. The camera sits about 9 units away.

## 2. Scene composition (dashboard)

![Scene layout](img/scene-layout.svg)

| Element | Description | Data | Tag |
|---|---|---|---|
| Sky | Vertical gradient `scene.sky-top` → `scene.sky-bottom` on a large inverted sphere (shader or vertex colours) + theme extras (§7) | theme | [P] |
| Central island | Floating low-poly island (a flattened icosphere top, a jagged cone underneath, 300-600 tris), `scene.ground` top, `scene.ground-edge` sides. The avatar stands in the middle. | - | [P] |
| Avatar | Model chosen by the rank tier group (§3), tinted with `Avatar.primaryColor` / `secondaryColor`, trims in `scene.avatar-trim` | `rankForLevel(level).tier` | [G] (placeholder [P]) |
| Area islands + crystals | One small island + crystal per **non-archived** Life Area, on an elliptical ring around the centre (§4) | `LifeArea` + `levelFromExp` | [P] |
| Streak brazier | A small brazier next to the avatar with the streak flame (§5.3) | `Avatar.loginStreak` | [P] |
| Gold pile | A small heap of coins at the avatar's feet; 0-5 visible coin stacks depending on the balance (0, ≥ 100, ≥ 500, ≥ 1 000, ≥ 5 000, ≥ 10 000) | `Avatar.gold` | [P] |

- **Camera**: fixed 3/4 view (elevation about 25°), framing the whole ring. Idle: slow orbit of ±8° over 20 s, paused while the user interacts, **off** with reduced motion. Drag to rotate (limited to ±35°), no zoom on mobile (the page must keep scrolling: the canvas takes touch-pan only after a long press, or simply ignores touch on mobile; recommendation: ignore).
- **Interaction**: hovering an area island lifts it a little and shows a drei `<Html>` label `Santé · Niv. 18 · 61 %`; clicking opens the area detail (screens.md §3). The canvas is `aria-hidden`; the 2D/HTML list below the scene is the accessible path.
- **Canvas size**: 360 px high on desktop (dashboard hero), 220 px on mobile. A `(⛶)` button opens a full-screen view on desktop (optional).
- **Labels**: area names are HTML overlays (crisp text, themed fonts, translatable), never 3D text meshes.

## 3. Avatar per rank tier

![Avatar tiers](img/avatar-tiers.svg)

Five visual tiers, grouped by pairs of ranks (engine spec §3). The silhouette is neutral (no gender-specific body), with a hood or helmet so no face needs to be modelled. Proportions: slightly stylised (big head, about 3.5 heads tall), so it reads at 220 px.

| Tier group | Ranks (default names) | Look | Extras |
|---|---|---|---|
| A | 1-2 (Novice, Apprenti) | Plain tunic, sash, wooden staff, bare head | Dust motes when idle |
| B | 3-4 (Aventurier, Explorateur) | Hood, travel cloak, leather belt, short sword, lantern | The lantern glows in `scene.flame-core` |
| C | 5-6 (Vétéran, Élite) | Half-helm, shoulder plates, round shield with trim | Shield trim in `scene.avatar-trim` |
| D | 7-8 (Champion, Maître) | Full plate, long cape, a floating rune ring at the waist | Rune ring rotates slowly (emissive `scene.crystal-glow`) |
| E | 9-10 (Grand maître, Légende) | Radiant armour, circlet, cape | Aura (additive sprite), 3 orbiting motes, `scene.gold` highlights |

- **Colour rules**: tunic/cloak/cape = `Avatar.primaryColor`; belts, boots, secondary cloth = `Avatar.secondaryColor`; metal = theme-neutral grey; trims and emissive parts = `scene.avatar-trim`. The model uses **3 material slots** named `primary`, `secondary`, `trim` so the code can recolour them.
- **Animations** (in the glTF, shared skeleton): `idle` (breathing loop, 2-3 s), `cheer` (level-up, 1.2 s), `rank-up` (a rise with arms open, 2 s). With reduced motion only `idle` plays, at half amplitude.
- **Files** [G] (delivered in ROM-201, see [`apps/web/public/models/README.md`](../../apps/web/public/models/README.md)): one complete model per tier group, `avatar-tier-a.glb` … `avatar-tier-e.glb`, each with the same skeleton, scale, origin and the 3 clips (31-42 KB and 926-1 602 tris each). This replaces the planned base body + attachment split: one file per tier is simpler to load and still tiny.
- **Placeholder** [P] until the models exist (so M3 is not blocked): capsule body + sphere head + cone hood, with the tier read from simple add-ons (a staff cylinder, a shield disc, a ring torus, a halo torus). The same material slots and colours.
- Who makes the models: the Designer (ROM-201). They are generated by code in [`3d-src/`](3d-src/) and compressed with `gltfpack -cc` (meshopt).

## 4. Life Area crystals

Each non-archived Life Area is a small floating island with a crystal on top. [P]

| Property | Rule |
|---|---|
| Position | Evenly spaced on an ellipse around the centre, in `sortOrder`. Ellipse radius = 3.5 units for up to 5 areas, + 0.4 per extra area, capped at 12 areas (more areas: the 12 first are shown and a `+3` badge appears in the HTML list). Islands bob ±0.08 units with different phases. |
| Crystal size | `scale = clamp(0.6 + 0.35 × log2(level), 0.6, 2.4)`: level 1 = 0.6, level 8 ≈ 1.65, level 50 ≈ 2.4. It keeps growing for a long time while staying in frame. The island grows with it (× 1.1). |
| Crystal shape | A bipyramid with 6 sides (≤ 50 tris), slightly random per area (seeded from the area id, so it is stable). At area level 10, 20 and 30 one extra smaller shard grows at the base (max 3), a visible milestone. |
| Colour | `LifeArea.barColor` for the faces; inner glow and edges in `scene.crystal-glow` mixed 30 % with `barColor`; `scene.crystal-core` for the brightest facet. |
| EXP gauge | Two cues for the same value `progress`: (1) a **ring arc** (torus segment) around the island rim, from 0 to `progress × 360°`, in `barColor`, on a `scene.ground-edge` track; (2) the crystal **fills from the bottom**: emissive intensity is high below `progress` height and low above it (a shader uniform or a clip plane on an inner mesh). |
| Label | HTML overlay on hover/focus: name, level, `%`. Always visible on desktop when there are 6 areas or fewer. |
| Archived areas | Not shown. |

## 5. Effects

Every effect is triggered by an engine **event** forwarded by the client event bus (ADR D7, spec §8). All effects are [P] and use instanced meshes or points (one draw call per effect). With `prefers-reduced-motion` or the setting "Animations réduites", each effect is replaced by a **static highlight**: a 1 s glow of the target, no particles, no camera move.

### 5.1 Level-up

| Event | Effect | Duration |
|---|---|---|
| `LEVEL_UP` scope `player` | A vertical light pillar on the avatar (`scene.burst`, additive cylinder that fades), an expanding ground ring, 40 rising sparkles; avatar plays `cheer`. | 1.2 s |
| `LEVEL_UP` scope `area` | The crystal pulses (scale × 1.25 then settles on its new size with `easing-emphasized`), its ring arc flashes full then restarts from the new progress, 20 sparkles in `barColor`. | 1.0 s |
| `RANK_UP` | Camera dolly-in towards the avatar (0.6 s), white flash, the avatar model swaps to the new tier group if it changed (behind the flash), plays `rank-up`, then the camera returns. | 2.4 s |
| `EXP_GAINED` (with `areaId`) | 6-10 small motes in `barColor` fly from the area crystal to the avatar along an arc; the area ring arc grows. | 0.8 s |

Order follows the event order (gains, then levels, then streak): the queue plays effects one after the other, with a 150 ms overlap, and merges duplicates (only one player level-up burst per action).

### 5.2 Gold

| Event | Effect |
|---|---|
| `GOLD_GAINED` | `n = clamp(round(amount / 5), 3, 20)` low-poly coins (instanced 8-sided discs, `scene.gold`, emissive 0.3) pop from the source area island (or above the avatar for Login) and arc into the gold pile; a short sparkle at the end. 0.9 s. |
| `GOLD_SPENT` / `ITEM_PURCHASED` | Coins fly from the gold pile out of the frame (dashboard) or to the stall (Marketplace, §6). |
| Pile thresholds crossed | The new coin stack appears with a small bounce. |

### 5.3 Streak flame (login streak)

A procedural flame in the brazier next to the avatar. [P] Recommended technique: 3 to 5 stacked, camera-facing cone or plane meshes with an animated noise shader (or a vertex displacement), colours `scene.flame` (outer) and `scene.flame-core` (inner), plus a point light on desktop only.

| Login streak | Flame |
|---|---|
| 0 | Cold brazier: no flame, 3 grey smoke puffs per 10 s |
| 1-2 | Small flame (height 0.25) |
| 3-6 | Medium (0.45), sparks every 2 s |
| 7-10 | Large (0.7), steady sparks |
| 11 + (max bonus) | Large + a second, brighter core and a soft glow ring on the ground: tells the player the bonus is maxed |

- `STREAK_UPDATED` (login): the flame flares up (× 1.4 for 0.5 s) then settles at its new size.
- `STREAK_LOST` (login): the flame shrinks out over 1 s and leaves smoke. Habit streaks are shown in the UI, not in the scene (too many to show).

## 6. 3D Marketplace (stalls)

On the Boutique page (desktop, `[Vue 3D | Grille]` toggle; see screens.md §8). A small market street: stalls on a gentle arc, the camera looks down the street, horizontal scroll or drag moves along it. [G] `market-stall.glb` (ROM-201): counter, posts, flat or rounded striped awning, sign board, padlock and shutter nodes; see the models README for node names and states.

| Element | Rule |
|---|---|
| One stall per item | `MarketItem` first (sorted by price), then a second street section for `CustomReward` with a different awning shape (rounded), separated by a sign `Récompenses`. Max 16 stalls visible; beyond that, the grid is the way to see everything. |
| Item display | On the counter, a floating plate showing the item's icon (the Lucide icon rasterised to a canvas texture, 128 px) and a price tag `● 300` (HTML overlay for crisp text). |
| Awning colour | Theme accent for Market items, `scene.gold` stripes for Custom Rewards. |
| **Affordable** | Normal colours, a gentle bob of the item plate, hover: the stall lights up (emissive `scene.crystal-glow`) and the cursor becomes a pointer. Click opens the same purchase dialog as the grid. |
| **Locked (unaffordable)** | The whole stall uses `scene.stall-locked` (desaturated), the plate is still, a padlock mesh hangs on the counter, a label `Il manque 3 160 Or`. Clicking shows the same reason. |
| Purchased (non-repeatable) | The shutter is down (a box closing the front), a check sign; clicking shows the discount code again (screens.md §8). |
| Purchase effect | `ITEM_PURCHASED`: coins fly from the player's gold counter (screen space, bottom left) to the stall, the shutter closes for one-time items, confetti in `scene.burst`. 1.2 s. |
| Mobile | Not shown by default (the grid is the default). If enabled, the stalls are a horizontal carousel, one stall per view, 30 FPS cap. |

## 7. Themes in the scene

All four themes use the same geometry. Each theme only changes the `scene.*` colours, a few material parameters and one "extra" decoration.

| | Dark | Light | Fantasy | Cyberpunk |
|---|---|---|---|---|
| Mood | Calm night | Bright day | Golden-hour sky over floating isles | Neon night above a grid |
| Sky | Deep blue → violet, ~150 star points | Sky blue → white, 3-5 low-poly clouds drifting | Warm orange → cream, low-poly clouds lit from below | Black → purple/magenta horizon, a large dim wireframe sun disc |
| Ground | Slate stone top, dark sides | Grass top, earth sides | Moss top with tiny flower dots (instanced), earth sides, small waterfalls falling from the central island (animated planes) | Dark top with an emissive **cyan grid** (shader lines) and cyan edge lines on the island sides |
| Crystals | Glow violet + Bar Color, strong emissive | Lower emissive, more facet shading | Gem-like, warm rim light, a little sparkle | Holographic: semi-transparent faces (opacity 0.75), bright edges (`EdgesGeometry`), slow scanline shader |
| Flame / gold | Orange flame, gold coins | Orange-red flame, gold coins | Orange flame, warm gold | Pink/magenta flame (`scene.flame` = neon pink), yellow neon coins |
| Lights | Cool key, violet ambient | Warm key, cool ambient, soft shadow (desktop) | Warm key from the low sun, long soft shadow (desktop) | Pink key + cyan rim, high contrast |
| Fog | Violet, near | Pale blue, far | Peach, medium | Purple, near |
| Bloom (desktop) | Low | Off | Low | Medium |

Theme switch: crossfade the sky and lights over 400 ms (instant with reduced motion). The scene reads the CSS variables once per switch (`getComputedStyle(document.documentElement)`), not every frame.

## 8. Procedural vs glTF summary

| Asset | Tag | File / module | Budget |
|---|---|---|---|
| Sky dome, fog, lights | [P] | `components/three/Sky.tsx`… (Frontend's naming) | - |
| Central island, area islands | [P] | | ≤ 600 / 200 tris each |
| Crystals + EXP ring + shards | [P] | | ≤ 120 tris each |
| Streak flame + brazier + smoke | [P] | | 1 draw call per part |
| Gold pile, coins, sparkles, motes, pillars, confetti | [P] | instanced meshes / points | ≤ 200 instances per effect |
| Clouds, stars, flowers, waterfalls, cyber grid | [P] | | |
| Market stalls, padlock, shutter | **[G]** | `public/models/market-stall.glb` (one file, state nodes) | 20 KB, ≈ 780 visible tris per stall |
| Item icon plates | [P] | Lucide SVG → canvas texture at runtime | 128 px, no file |
| **Avatar ×5 tiers (skeleton + 3 animations each)** | **[G]** | `public/models/avatar-tier-{a..e}.glb` | 31-42 KB, ≤ 1 602 tris each |

The avatar and the stall are glTF files (205 KB in total). Everything else is code, so the 3 MB budget keeps plenty of room for later.

**Scene budgets**: ≤ 60 k triangles and ≤ 80 draw calls on desktop; ≤ 30 k triangles and ≤ 50 draw calls on mobile. Each area island + crystal + ring should be merged into 1-2 draw calls.

## 9. 2D fallback (same information, no WebGL)

Used when WebGL is missing, when "Scène 3D : désactivée" is set, and for screen readers (it is always in the DOM). Built in M2, before the 3D scene.

| 3D element | 2D equivalent |
|---|---|
| Avatar per tier | Static SVG illustration per tier group A-E: `img/avatar-tier-{a..e}.svg`, rendered from the glTF models, recoloured inline with `--avatar-primary`, `--avatar-secondary`, `--avatar-trim` |
| Area crystals | Ring gauges (SVG circle stroke) in `barColor`, the level inside, the name under it; size steps with the level (3 sizes: 1-9, 10-29, 30+) |
| Streak flame | Lucide `flame` icon with the counter; 5 sizes/brightness steps matching §5.3; static |
| Gold pile | Coin icon + amount |
| Level-up / gold effects | CSS: a 1 s glow on the player card or ring gauge, a `+n` number that floats up 12 px and fades (none with reduced motion) |
| Marketplace stalls | The grid (it is the main view anyway) |

## 10. Data the scene needs

All of it is already on the dashboard page (screens.md §2): `Avatar` (primaryColor, secondaryColor, totalExp → level → tier, gold, loginStreak), `LifeArea[]` (id, name, barColor, sortOrder, exp → level/progress), the theme, the scene mode setting, and the event stream from server actions. For the Marketplace: `MarketItem[]`, `CustomReward[]`, `Avatar.gold`. **No new backend data.**
