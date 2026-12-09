# 3D models (glTF)

Ticket: ROM-201. Art direction: [`docs/design/3d-direction.md`](../../../../docs/design/3d-direction.md) §3 and §6. Owner: Designer.

All files are binary glTF 2.0, compressed with `gltfpack -cc` (**`EXT_meshopt_compression`** + `KHR_mesh_quantization`). They need the meshopt decoder: `gltfLoader.setMeshoptDecoder(MeshoptDecoder)` (drei's `useGLTF` sets it up by default; serve the decoder from `public/decoders` as ADR 0001 D7 says). There are **no textures** (flat-shaded, colours come from the materials), so KTX2 is not used.

Scale: 1 unit = 1 m. Origin on the ground, at the centre of the footprint. Models face **+Z**.

| File | Size | Triangles | Animations |
|---|---|---|---|
| `avatar-tier-a.glb` | 30.9 KB | 926 | `idle`, `cheer`, `rank-up` |
| `avatar-tier-b.glb` | 34.5 KB | 1 070 | `idle`, `cheer`, `rank-up` |
| `avatar-tier-c.glb` | 36.6 KB | 1 220 | `idle`, `cheer`, `rank-up` |
| `avatar-tier-d.glb` | 41.1 KB | 1 558 | `idle`, `cheer`, `rank-up` |
| `avatar-tier-e.glb` | 42.0 KB | 1 602 | `idle`, `cheer`, `rank-up` |
| `market-stall.glb` | 20.0 KB | 1 028 (≈ 780 visible in one state) | `shutter-close` |
| **Total** | **205 KB** | | budget: 500 KB per file, 3 MB in total |

Previews: [`docs/design/3d-src/preview/`](../../../../docs/design/3d-src/preview/). Exact sizes, node, material and clip lists: [`docs/design/3d-src/build-report.json`](../../../../docs/design/3d-src/build-report.json).

## Avatar (`avatar-tier-{a..e}.glb`)

| File | Tier group | Ranks | Look |
|---|---|---|---|
| `avatar-tier-a.glb` | A | 1-2 | Tunic, sash, head wrap, wooden staff |
| `avatar-tier-b.glb` | B | 3-4 | Hood, travel cloak, belt, sheathed sword, glowing lantern |
| `avatar-tier-c.glb` | C | 5-6 | Half-helm, shoulder plates, round shield with trim, sword, short cape |
| `avatar-tier-d.glb` | D | 7-8 | Plate armour, great helm with crest, long cape, floating rune ring, long sword |
| `avatar-tier-e.glb` | E | 9-10 | Plate with trim bands, hood and circlet with a gem, chest emblem, long cape, 3 orbiting motes, long sword |

**Every tier is a complete, self-contained model** with the same skeleton, scale (≈ 1.6 m tall), origin (between the feet) and clips. To change tier, swap the file (behind the `RANK_UP` flash). This replaces the "base body + attachment files" split in `3d-direction.md` §3: the files are so small (≈ 31-42 KB) that one file per tier is simpler for Frontend (no runtime skeleton binding) and still far under budget.

**Scene root nodes**: the skeleton root `root` and the skinned mesh `body`. The glTF scene is named `avatar-tier-x`.

**Joints** (same names, positions and hierarchy in all five files):
`root` › `hips` › `spine` › `chest` › `neck` › `head`; `chest` › `upperarm.L|R` › `forearm.L|R` › `hand.L|R`; `hips` › `thigh.L|R` › `shin.L|R` › `foot.L|R`; `chest` › `cape.1` › `cape.2`; `hips` › `fx.ring`; `root` › `fx.orbit`.
`.L` is the character's left (+X).

**Names in three.js**: `GLTFLoader` strips `.` from node names (`PropertyBinding.sanitizeNodeName`), so after loading the joints are `upperarmL`, `handR`, `cape1`, `fxring`, `fxorbit`, etc. Use these names with `getObjectByName`. Clip tracks already target the sanitised names. Names with `-` (`awning-flat`, `item-anchor`, …) are kept as they are.

**Materials** (one primitive per material, `MeshStandardMaterial` once loaded). Recolour them at runtime by name:

| Material | Default | Set it to |
|---|---|---|
| `primary` | `#4F6BD8` | `Avatar.primaryColor` (tunic, hood, cloak, cape) |
| `secondary` | `#8A5A3C` | `Avatar.secondaryColor` (belt, boots, cuffs, sleeves under armour) |
| `trim` | `#8B7CF6` | `scene.avatar-trim` (shield rim, crest, buckle, bands, circlet) |
| `glow` | `#FFE29A`, emissive | `scene.flame-core` (lantern) or `scene.crystal-glow` (runes, motes, gems); keep emissive |
| `skin` | `#C99A74` | Keep, or a user setting later |
| `metal` | `#9AA3B5` (metalness 0.6) | Theme-neutral grey; keep |
| `wood`, `cloth` | `#7A5534`, `#3A3F4F` | Keep |

`scene.clone()` shares materials between copies: clone the materials before recolouring when several avatars are on screen.

**Animations** (skeletal, sampled at 30 Hz by gltfpack, the same in all tiers):

| Clip | Length | Use |
|---|---|---|
| `idle` | 2.4 s, loops | Breathing, slight head turn, cape sway. With reduced motion: play at `weight` 0.5 or half `timeScale`, as the direction says |
| `cheer` | 1.2 s, once | `LEVEL_UP` (player): crouch, jump with both arms up, land |
| `rank-up` | 2.4 s, once | `RANK_UP`: rise 0.28 m with arms open, hold, come down |

**Effect joints, animated in code** (not by the clips): `fx.ring` (`fxring` in three.js) carries the tier D rune ring (rotate it around Y, about 0.2 turn/s); `fx.orbit` (`fxorbit` in three.js) carries the tier E motes (rotate it around Y, about 0.15 turn/s). In tiers A-C they are empty and can be ignored. The aura sprite (tier E) and dust motes (tier A) stay procedural.

Skinning is rigid (one joint per vertex, weight 1), which suits the faceted style and keeps the files small.

## Marketplace stall (`market-stall.glb`)

A wooden stall: counter, 4 posts, back wall with a shelf, a crate, two awning styles and a sign board. About 2.0 m wide, 2.4 m high, 1.25 m deep. No skeleton.

| Node | Default | Use |
|---|---|---|
| `stall` | visible | Root. Place and rotate this one |
| `frame` | visible | Counter, posts, back wall, shelf, jars, crate |
| `awning-flat` | **show one awning** | Sloped striped awning with a scalloped edge: `MarketItem` stalls |
| `awning-round` | **show one awning** | Rounded barrel awning: `CustomReward` stalls |
| `sign` | visible | Blank board above the awning; the text is an HTML overlay |
| `item-anchor` | empty | Where the floating item plate (icon texture) goes, above the counter |
| `label-anchor` | empty | Where the price / `Il manque 3 160 Or` HTML label goes, in front of the counter |
| `lock` | hidden unless locked | Padlock hanging on the counter front |
| `shutter` | hidden unless purchased | Front shutter with a check badge (purchased, non-repeatable items) |

Both awnings, `lock` and `shutter` are all visible in the file (so viewers show everything); Frontend sets `visible` per state. Under each named node, gltfpack adds an unnamed child that holds the mesh: toggle and recolour through the named node (`traverse`).

**Materials**: `wood`, `wood-dark`, `wood-light`, `metal`, `shutter`, `check` (keep), `awning` (theme accent for Market items, `scene.gold` for Custom Rewards) and `awning-stripe` (light stripe; keep or use `scene.ground`).

**States** (3d-direction §6):
- **Affordable**: original colours; add emissive `scene.crystal-glow` on hover.
- **Locked**: give every mesh except those under `lock` one shared material in `scene.stall-locked` (swap per mesh, not per material name, because `lock` also uses `metal` and `wood-dark`), show `lock` (keep it in `metal` so the padlock stays readable), keep the plate still. See `preview/market-stall-locked.png`.
- **Purchased**: show `shutter` and play `shutter-close` once (0.6 s: the shutter unrolls from the top, scale Y 0.02 → 1, clamp on the last frame). With reduced motion, just show it.

## How the files were made

- **Licence: original work** made for Gamified Life by the Designer agent (RomLugas), no third-party models, textures or scans. Same licence as the repository.
- The models are generated by code, so they can be changed and rebuilt: [`docs/design/3d-src/`](../../../../docs/design/3d-src/) (`avatar.mjs`, `stall.mjs`, `lib.mjs` = a tiny low-poly kit and glTF exporter, `build.mjs`).
- Rebuild: `cd docs/design/3d-src && npm install && npm run build`. It writes the `.glb` files here (via `gltfpack -cc -kn -km -ke`, plus `-vpf` for the skinned avatars), the PNG previews, the 2D fallback SVGs `docs/design/img/avatar-tier-{a..e}.svg` and `build-report.json`, and fails if a budget is exceeded. Tools: `@gltf-transform/core` (MIT), `gltfpack` (MIT), `meshoptimizer` (MIT), dev-only, not shipped.
- Checked: Khronos `gltf-validator` 0 errors / 0 warnings on all six files; loaded with three.js `GLTFLoader` + `MeshoptDecoder` (meshes, skins, clips and bounds as expected, feet at y = 0).

## 2D fallback

`docs/design/img/avatar-tier-{a..e}.svg` are the static illustrations for the 2D fallback (3d-direction §9), rendered from the same models. Inline them in the page and set `--avatar-primary`, `--avatar-secondary` and `--avatar-trim` on a parent to recolour them (they use `color-mix()`; browsers without it show the default colours). Each has a `<title>`; mark it `aria-hidden` when the text next to it already says the rank.
