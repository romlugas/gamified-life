# Illustration direction (1.1.0)

- Ticket: ROM-228 (step 2 of ROM-226), updated by ROM-232 (step 4) with the rules validated in the trial (ROM-229, ROM-230, ROM-231). For: Illustrator (trial, then production), Frontend (1.1.0 integration), CTO (review).
- Technical frame: [ADR 0003](../adr/0003-illustrations.md) (D3 universes, D4 avatars, D5 `avatar.character`, D6 paths, D7 budget, D8 masters outside the repo, D9 no text, D10 originality).
- Style reference: the ROM-227 test image (Fantasy, appearance `a`), validated by the board. The original stays outside the repository: `/mnt/d/AI/Agent team/GamifiedLife-art/test/avatar-fantasy-rang-1-ROM-227.png`. It becomes character `lena`, Fantasy, appearance `a`.
- Screens that use these images: [rpg-screens.md](rpg-screens.md). This file replaces [3d-direction.md](3d-direction.md) from the 1.1.0 integration onwards.

Contents: [1 Style guide](#1-style-guide) · [2 Universes](#2-universes) · [3 Characters](#3-characters) · [4 Appearances](#4-appearances) · [5 Framing](#5-framing-and-background) · [6 Scenes](#6-scenes) · [7 Count and weight](#7-image-count-and-weight) · [8 Prompts](#8-prompt-templates) · [9 Export](#9-export-spec-and-script) · [10 Trial](#10-trial-step-3) · [11 Production](#11-production-step-4)

---

## 1. Style guide

What the reference image shows, and what every image must keep:

| Aspect | Rule |
|---|---|
| Medium | Painted digital illustration with a hand-made feel: soft gouache / watercolour-like brushwork, visible but fine texture on cloth and leather, a light paper grain. Not 3D-rendered, not glossy, not anime or cel-shaded, not photographic. |
| Proportions | Realistic adults, about 7.5 heads tall. Natural faces with personality (freckles, wrinkles, asymmetry are welcome). No chibi, no exaggerated muscles, no sexualised outfits. |
| Pose | Standing, relaxed and confident, body turned very slightly (front three-quarter), weight on both feet, arms near the body. A small calm smile or a composed look. |
| Light | One soft key light from the upper left, warm fill, no hard cast shadows. Each universe tints the light (§2). |
| Colour | Muted, natural base colours; one signature colour per character (§3); the universe accent used sparingly on trims and light (§2). Values stay in the mid range, so the figure reads on both a light and a dark page. |
| Detail | Wear tells the rank: patches, frayed edges and scuffs at appearance `a`; clean, fitted, ornamented gear at `e`. Detail must still read at 260 px tall (phone dashboard): clear silhouette, no tiny noise. |
| Never | Text, letters, numbers, runes that look like writing, logos, brand marks, watermarks, signatures, frames, UI elements. Existing characters, franchises or a named artist's style. Gore, real weapons pointed at the viewer. |

## 2. Universes

Mapped from the theme (ADR D3). Palettes come from `tokens.json` (`themes.<theme>.color` and `scene.*`); hex values are given to the image tool as colour hints, not as exact fills.

| Universe | Themes | Palette (tokens) | Light | Materials | Mood |
|---|---|---|---|---|---|
| `classic` | `light`, `dark` | Neutrals (denim, stone grey, warm beige, cream); accent indigo-violet `accent` `#5B47E0` / `#8B7CF6` on small details only; scene sky `#9CC7F0` → `#EAF3FC` | Soft morning daylight, neutral white balance | Cotton, denim, wool, canvas, leather, brushed brass | Everyday hero of today's world, calm and optimistic. Mid-key so the same image works on `Clair` (`#F5F6FA`) and `Sombre` (`#0F1117`). |
| `fantasy` | `fantasy` | Parchment and earth: `bg` `#F3EAD7`, browns `#7A5636`, moss green `#2F6B4F`, brass trim `avatar-trim` `#B07D16`, warm sky `#F2B880` → `#FBE7C6` | Golden late afternoon, key `#FFE2B0` | Linen, wool, leather, mail, steel plate, brass, gold filigree | Storybook medieval adventure; the reference image exactly. |
| `cyberpunk` | `cyberpunk` | Night navy / violet `#0A0A12`, `#13121F`, `#352B57`; magenta `#FF2E88`, cyan `#00E5FF`, gold `#FFE14D` in tiny accents | Night; magenta rim light from one side, cyan from the other, soft violet fill | Seamless smart fabric, moulded matte ceramic and carbon-fibre plates, brushed titanium, integrated light lines, small holograms (abstract light shapes only: no pictograms, curves or interface) | Far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: **nothing from today's clothes** (no hoodie, denim, cargo trousers, sneakers, leather or canvas bag). Same painted brushwork as the reference, only the subject and the light change. |

## 3. Characters

Four original adults (ADR D4: two women, two men). The ids are ASCII, lower case, and are the values of the `avatar.character` setting and the file names. The UI shows the names (they are also French-friendly).

Each character keeps **the same face, body, hair and signature colour** in every universe and appearance. Only clothes, gear and light change. The **signature colour** is the dominant colour of the main garment (cape, jacket, coat) in all 15 images of the character.

| Id | Name in UI | Description (stable, used in every prompt) | Signature colour |
|---|---|---|---|
| `lena` | Léna | Woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, a warm half-smile. (The ROM-227 reference.) | Moss green |
| `sana` | Sana | Woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, a composed, focused look with a slight smile. | Deep teal |
| `idris` | Idris | Man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. (Board request on ROM-230, validated on ROM-231.) | Ochre / amber |
| `mael` | Maël | Man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, a little shorter than the others, round thin-rimmed glasses (in every universe; in Cyberpunk they become round smart glasses with the same shape). | Indigo blue |

Choice screen copy (French, one line each, see rpg-screens.md §1): Léna « Curieuse et tenace », Sana « Calme et précise », Idris « Solide et bienveillant », Maël « Ingénieux et rêveur ».

## 4. Appearances

Five appearances per universe, one per tier group (ADR D4: `a` = rank tiers 1-2 … `e` = 9-10, `ceil(tier / 2)`). Gear goes from modest to legendary; the face and body never change. Weapons and tools are always worn or held low (never raised, never above the head, never pointed at the viewer).

**Classic**

| App. | Ranks (default names) | Outfit |
|---|---|---|
| `a` | 1-2 Novice, Apprenti | Plain, slightly worn everyday clothes: a simple sweater or T-shirt, worn jeans, canvas sneakers, a small canvas tote bag. |
| `b` | 3-4 Aventurier, Explorateur | Practical active outfit: light hooded rain jacket, sturdy trousers, trail shoes, small daypack, a water bottle on the strap. |
| `c` | 5-6 Vétéran, Élite | Capable traveller: waxed cotton field jacket with many pockets, leather shoulder satchel, good leather boots, a wristwatch, a rolled map in hand (no visible writing). |
| `d` | 7-8 Champion, Maître | Accomplished: tailored long wool coat over smart layers, scarf, leather gloves, polished boots, leather messenger bag with brass fittings. |
| `e` | 9-10 Grand maître, Légende | Legendary: elegant long coat in fine fabric with subtle gold embroidery along the hems, polished brass and gold details, a soft warm rim light around the figure. |

**Fantasy**

| App. | Outfit |
|---|---|
| `a` | Beginner (the reference): worn linen tunic, short patched hooded travel cape, cloth wrist wraps, plain trousers, scuffed leather boots, small leather satchel. No weapon. |
| `b` | Adventurer: leather jerkin over the tunic, hooded travel cloak, belt with pouches, a short sword sheathed at the hip, a small brass lantern hanging from the belt. |
| `c` | Veteran: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip. |
| `d` | Champion: full steel plate with engraved floral (non-letter) ornaments, long cape, a sword held point-down with a faint enchanted glow along the blade. |
| `e` | Legend: ornate radiant armour with gold filigree, a thin circlet, a long flowing cape, a soft golden aura hugging the body below the shoulders and a few floating motes of light at shoulder height, nothing glowing above or behind the head, sword point-down. (ROM-231: the aura stays below the shoulders; all characters.) |

**Cyberpunk** (validated on ROM-230; these replace the round-1 streetwear outfits)

| App. | Outfit |
|---|---|
| `a` | plain smart-fabric bodysuit with thin luminous seams under a short asymmetric technical jacket, a slim wrist band projecting a small blank hologram, light magnetic-sole boots, a compact hard-shell pack on the back. |
| `b` | fitted high-collar technical jacket with integrated light strips, segmented gloves, a utility harness with small glowing modules, a transparent visor that leaves the eyes visible, sleek armoured boots. |
| `c` | moulded ceramic chest and shoulder plates over a smart-fabric suit, a slim cybernetic forearm with glowing seams, a transparent cyan heads-up visor that leaves the eyes visible, a compact energy tool holstered at the hip. |
| `d` | sleek powered armour with articulated plates and magenta and cyan light lines, a long high-collared coat of smart fabric, a small hovering drone companion right next to the shoulder, within the width of the coat. |
| `e` | full high-end exo-suit with glowing circuit lines and smooth armour plates, a long flowing coat of light-reactive fabric, a faint holographic ring of light particles at chest height staying close to the body, the small drone companion right next to the shoulder, confident stance. |

In Cyberpunk, the "main garment" of the CHARACTER block (§8) is the jacket (`a`-`c`), then the coat (`d`-`e`). At `e`, the violet of the universe may dominate the signature colour (accepted on ROM-230).

The signature colour (§3) stays the main garment colour; the universe accent goes on trims and light.

## 5. Framing and background

![Avatar framing guide](img/avatar-framing.svg)

- **Format**: portrait 2:3. Master 1024 × 1536 PNG; export 768 × 1152 WebP (§9).
- **Full body**, head to soles, front three-quarter, centred. Nothing above the head except hair, a hood or a circlet.
- **Same scale and same feet line** in all 60 images. The generator cannot guarantee it, so the export script normalises it: it trims the empty border, scales the figure to **90 % of the canvas height** (max 92 % of the width) and puts the soles on the **feet line at 96 %** of the height, centred horizontally. Result: 4 % margin under the feet, at least 6 % above the head.
- **Background: transparent** (decision). ImageGen can output transparent PNG (ROM-227). Reasons: one avatar file sits on any scene, on the light and dark page colours of `classic`, on the choice cards and in the character sheet; no halo to match. **No cast shadow and no ground** in the image: the page draws a soft ellipse shadow under the feet in CSS (`color.overlay` at 35 %, blurred), so the feet line matches everywhere.
- Reject a master if: the background is not transparent, a foot or the head is cut, a weapon or effect is above the head, there is any text-like mark, a hologram shows pictograms, curves or interface shapes, or the face differs from the character's other images. For `idris`: the head is covered (hood up, helmet) or not bald, or the beard length differs from his other images.

## 6. Scenes

Kept to the minimum: **3 scenes per universe**, 16:9, opaque, no people, no text. Scenes are backdrops; every word, number and button is HTML on top (ADR D9), on solid or 90 % opaque `surface` panels so contrast never depends on the painting.

| Scene id | Used by | Content (all universes) | Safe zone |
|---|---|---|---|
| `hub` | Tableau de bord (hero), avatar choice, Fiche de personnage | A place where the avatar stands, with open ground in the lower third and depth behind. | Avatar stands at 30-45 % from the left, feet at 85 % height: keep that spot open. The right 45 % stays quiet (desktop player card overlaps it). Phone crops to the central 60 %. |
| `map` | Carte des domaines de vie | A painted landscape seen from high above (three-quarter top-down), with **8 open clearings** where pins sit (§6.1). | Pins at the anchors below; no strong detail under them. |
| `merchant` | Boutique and Récompenses (header band) | An unattended market stall / shop counter with goods, no seller. | Goods spread across; the left 40 % is calmer (balance panel overlaps on desktop). Phone crops to the central 60 %. |

| Universe | `hub` | `map` | `merchant` |
|---|---|---|---|
| `classic` | A calm park terrace at morning: stone paving, a bench, trees, distant low-rise town | A small town and its countryside: river, park, hill, lake, fields, harbour, old quarter, woods | A cosy corner market stand under a striped awning, gift boxes, plants, books with blank covers |
| `fantasy` | A clearing at the edge of a village at golden hour: campfire stones, a path, cottages and a hill behind | A region: forest, river, village, mountains, lake, farmland, tower ruin, harbour | A market stall under a canvas awning: potion bottles, rolled scrolls (blank), small chests, lanterns |
| `cyberpunk` | A rooftop above a neon city at night: railings, vents, cables, the skyline glowing behind | City districts at night: glowing streets, a park dome, a harbour, a market, towers, a river of light | A neon kiosk with holographic goods in glass cases; all signs are blank shapes or abstract light patterns |

### 6.1 Map anchors

8 anchors, in % of the exported 1536 × 864 image (x from the left, y from the top), the same for the three universes. Frontend keeps the table as a constant.

| Anchor | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| x % | 16 | 49 | 80 | 9 | 35 | 63 | 90 | 50 |
| y % | 22 | 11 | 24 | 52 | 46 | 45 | 51 | 83 |

Measured on the three committed `map` scenes (ROM-235): each value is the mean of the three clearing centres, rounded, and every anchor falls on open ground in all three maps. The generator spread the clearings further out than the planned anchors (22/26, 50/18, 78/26, 14/56, 38/50, 62/50, 86/56, 50/80), so the outer pins moved towards the edges and the top-centre pin moved up. Anchors 4 (x 9 %) and 7 (x 90 %) are close to the sides: Frontend keeps each pin label inside the map (shift it inwards rather than centring it under the pin).

Active (non-archived) areas take anchors in `sortOrder`. From the 9th area on, areas are listed under the map (rpg-screens.md §3).

## 7. Image count and weight

| Set | Count | Size | Measured / estimated weight | ADR budget |
|---|---|---|---|---|
| Avatars | 4 × 5 × 3 = **60** | 768 × 1152, WebP + alpha | Reference image: **73.6 KB** transparent (42.9 KB with its flat background). Richer gear at `d`/`e`: estimate 70-110 KB, **average 90 KB → about 5.3 MB** | ≤ 150 KB each, 60 ≤ 9 MB |
| Scenes | 3 × 3 = **9** | 1536 × 864, WebP, opaque | Detailed painting: estimate 150-260 KB, **average 220 KB → about 1.9 MB** | ≤ 300 KB each |
| **Total** | **69 images** | | **about 7.2 MB** | ≤ 15 MB |

Per page, only the current universe loads: a dashboard visit loads 1 avatar + 1 scene (about 310 KB); the choice screen loads 4 avatars + 1 scene. Images below the fold use `loading="lazy"` (ADR D7). The export script enforces the per-file limits (it lowers the quality step by step and fails if a file still does not fit) and prints the folder total.

## 8. Prompt templates

Prompts are in English (ImageGen follows them as well as French, and they stay readable for review). A prompt is the concatenation of **COMMON + UNIVERSE + CHARACTER + APPEARANCE + REFERENCE** for avatars, and **SCENE COMMON + SCENE** for scenes. Paste the blocks as they are; do not add other style words. Each generated image's final prompt is recorded (ADR D10) in `docs/design/illustration-prompts.md`, created by the first production batch (§11).

Settings for ImageGen: avatars 1024 × 1536, **transparent background**, quality high; scenes 1536 × 1024, opaque.

**COMMON (avatars)**

```
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
```

**UNIVERSE**

```
[classic]   Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
[fantasy]   Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
[cyberpunk] Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
```

The `[cyberpunk]` line is the ROM-230 block, word for word, plus one sentence added after the trial: `Holograms are abstract shapes of light only: no pictograms, no curves, no interface.` (the COMMON block already forbids user-interface elements, and rounds 2 and 3 still showed some).

**CHARACTER** (the description of §3 plus the signature colour)

```
[lena]  Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
[sana]  Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
[idris] Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
[mael]  Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
```

For Cyberpunk, add to `mael`: `His round glasses are smart glasses with the same round shape.`

**APPEARANCE**: the tier prefix, then the outfit line of §4 for the universe. Prefixes, exactly:

```
[a] Rank tier a of 5, modest beginner equipment:
[b] Rank tier b of 5, simple adventurer equipment:
[c] Rank tier c of 5, seasoned equipment:
[d] Rank tier d of 5, accomplished and well-equipped:
[e] Rank tier e of 5, legendary equipment:
```

Example: `Rank tier c of 5, seasoned equipment: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip.`

**REFERENCE** (last line of every avatar prompt, validated on ROM-230 and ROM-231; `[face]` is ROM-230's `[lena cyberpunk, idris b..e]` line, `[master]` its `[idris fantasy a]` line)

```
[face]   Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
[master] Use the reference image only for the painting style; the character is a different person, and none of the reference's clothes or gear are reused.
```

Reference image rules:

- **One reference image per generation**, never the render of the previous tier (round 1 did that, and the leather satchel and cargo trousers stayed up to `e`).
- The **first image of a new character is `fantasy/{id}-a`** (its master). It is generated with the ROM-227 image as a **style reference only**, with the `[master]` line.
- That master then becomes the **face reference for the character's 14 other images**, with the `[face]` line.
- For `lena`, the face reference stays the ROM-227 image (it is Léna), with the `[face]` line.
- Never use a rejected image (`GamifiedLife-art/rejected/`) as a reference.

**SCENE COMMON**

```
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
```

**SCENE** (append the UNIVERSE line above, then one of):

```
[hub]      A place where a hero would stand: {universe hub content from §6}. Open, flat, uncluttered ground in the lower third, between 30 % and 45 % from the left; the right half of the picture is calm with soft detail; depth and a distant view behind.
[map]      Seen from high above in a three-quarter top-down view, an illustrated region: {universe map content from §6}. Eight open, flat, uncluttered clearings spread over the picture: top left, top centre, top right, middle far left, middle left of centre, middle right of centre, middle far right, bottom centre. Nothing written anywhere.
[merchant] {universe merchant content from §6}, seen from the front at eye level, goods spread along the counter, the left 40 % of the picture calmer and darker, nobody behind the counter.
```

## 9. Export spec and script

| | Avatars | Scenes |
|---|---|---|
| Master (outside the repo, ADR D8) | `GamifiedLife-art/masters/avatars/{universe}/{character}-{a..e}.png`, 1024 × 1536, transparent | `GamifiedLife-art/masters/scenes/{universe}/{scene}.png`, 1536 × 1024 |
| Processing | trim, scale the figure to 90 % height, feet line at 96 %, centre (§5) | cover-crop to 16:9 from the centre |
| Output size | 768 × 1152 | 1536 × 864 |
| WebP | quality 82, alpha quality 90, effort 6, smart subsampling; quality steps down 82 → 76 → 70 → 64 → 58 until ≤ 150 KB | quality 78 → 72 → 66 → 60 → 55 until ≤ 300 KB, no alpha |
| Output path (ADR D6) | `apps/web/public/illustrations/avatars/{universe}/{character}-{a..e}.webp` | `apps/web/public/illustrations/scenes/{universe}/{scene}.webp` |

Allowed names: universes `classic`, `fantasy`, `cyberpunk`; characters `lena`, `sana`, `idris`, `mael`; appearances `a`-`e`; scenes `hub`, `map`, `merchant`. Anything else is refused.

**Script**: [`tools/illustrations/export.mjs`](tools/illustrations/export.mjs) (Node 24 + `sharp`, pinned, in its own `package.json` under `docs/design/tools/illustrations/`, so the app and its workspaces get no new dependency; the Dockerfile never installs it).

```bash
cd docs/design/tools/illustrations
npm ci
# whole set: masters -> app folder, report, exit 1 on a bad name or a budget overflow
node export.mjs "/mnt/d/AI/Agent team/GamifiedLife-art/masters" ../../../../apps/web/public/illustrations
# one file
node export.mjs --kind avatar in.png out.webp
```

The output is reproducible: same master and same `sharp` version give the same bytes (checked twice on the reference). Metadata is stripped.

**Run on the reference image** (ROM-227, 1024 × 1536, 1 712 702 B): `--kind avatar` → **43 926 B (42.9 KB) at quality 82**, 768 × 1152, figure normalised. With the beige background keyed out to simulate a transparent master: **75 322 B (73.6 KB)**. Both are far under 150 KB.

## 10. Trial (step 3)

Separate Illustrator ticket, then a mandatory board stop (ADR 0003 consequences).

**Result: 3 rounds, validated by the board on ROM-231 on 2026-12-10.**

| Round | Ticket | Images | Board outcome |
|---|---|---|---|
| 1 | ROM-229 | Fantasy and Cyberpunk `lena` a-e | Fantasy kept. Cyberpunk "must be more futuristic" (outfits asked for today's clothes, and each image used the previous tier as reference). Board also asked for a male character. |
| 2 | ROM-230 | Cyberpunk `lena` (new UNIVERSE and APPEARANCE blocks), Fantasy and Cyberpunk `idris` | Cyberpunk direction accepted. Board asked for Idris as "a white, bald man with a long beard"; `fantasy/idris-e` had a halo above the head. |
| 3 | ROM-231 | Fantasy and Cyberpunk `idris` (new CHARACTER block, new Fantasy `e` line) | **Validated**, together with Cyberpunk Léna. Accepted minor gap: some holograms showed interface shapes, hence the hologram sentence in §8. |

The **20 masters** of `lena` and `idris` (Fantasy and Cyberpunk, `a`-`e`) in `GamifiedLife-art/masters/avatars/` are **final**; they are not regenerated. Rejected masters are kept in `GamifiedLife-art/rejected/round-1/` and `round-2/`. The rules learned in the trial are now in §2, §3, §4 and §8; **§8 is the source for production prompts**.

Round-1 plan (ROM-229), kept as a record:

- **Character: `lena`** (Léna). She is the reference, so the trial shows whether the face stays the same from `a` to `e` and from Fantasy to Cyberpunk.
- **10 images**: `lena-a` … `lena-e` in `fantasy` and in `cyberpunk`, 1024 × 1536, transparent background, saved as masters in `/mnt/d/AI/Agent team/GamifiedLife-art/masters/avatars/{universe}/`. Export with the script, attach the 10 WebP files to the ticket with their sizes, and a side-by-side contact sheet if possible. Nothing is committed.
- Give the ROM-227 image as the face and style reference for all 10 (it is Léna). `fantasy/lena-a` regenerates it with a transparent background. Then use each prompt below as it is.
- Board checks: same face and hair in all 10; clear progression modest → legendary; same scale and feet line after export; transparent edges clean on dark and light pages; no text or logo; style matches ROM-227.

The 10 prompts below are the **round-1 trial prompts (ROM-229)**, kept as a record. The Fantasy `a`-`d` lines still match §8. The Cyberpunk lines, Fantasy `e` and the single-reference rule are out of date: do not paste them for production, use §8.

<details><summary>Fantasy, lena-a … lena-e</summary>

**F-a** `fantasy/lena-a`

```
Original character illustration for a role-playing game, single character. Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows. Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body. Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer. Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette. Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier a of 5, modest beginner equipment: worn linen tunic, short patched hooded travel cape, cloth wrist wraps, plain trousers, scuffed leather boots, small leather satchel. No weapon.
```

**F-b** `fantasy/lena-b`: same first three paragraphs as F-a, last line:

```
Rank tier b of 5, simple adventurer equipment: leather jerkin over a linen tunic, hooded travel cloak, belt with pouches, a short sword sheathed at the hip, a small brass lantern hanging from the belt.
```

**F-c** `fantasy/lena-c`, last line:

```
Rank tier c of 5, seasoned equipment: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip.
```

**F-d** `fantasy/lena-d`, last line:

```
Rank tier d of 5, accomplished and well-equipped: full steel plate with engraved floral ornaments (no letters), long cape, a sword held point-down with a faint enchanted glow along the blade.
```

**F-e** `fantasy/lena-e`, last line:

```
Rank tier e of 5, legendary equipment: ornate radiant armour with gold filigree, a thin circlet, a long flowing cape, a soft golden aura around the body and a few floating motes of light at shoulder height, sword point-down.
```

</details>

<details><summary>Cyberpunk, lena-a … lena-e</summary>

Same COMMON block (first paragraph of F-a), then:

```
Universe: hopeful near-future neon city at night. Dark navy and violet fabrics (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork, not glossy 3D, not anime.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
```

and one last line:

**C-a** `cyberpunk/lena-a`

```
Rank tier a of 5, modest beginner equipment: oversized hoodie, cargo trousers, worn sneakers, a cheap wrist device with a small glowing blank screen, a messenger bag.
```

**C-b** `cyberpunk/lena-b`

```
Rank tier b of 5, simple adventurer equipment: cropped technical jacket with reflective strips, fingerless gloves, utility belt, small visor glasses, sneakers with thin light strips.
```

**C-c** `cyberpunk/lena-c`

```
Rank tier c of 5, seasoned equipment: light armoured vest over a high-collar jacket, a holstered compact gadget at the hip, cyan AR visor, a modest cybernetic panel on one forearm.
```

**C-d** `cyberpunk/lena-d`

```
Rank tier d of 5, accomplished and well-equipped: sleek armoured long coat with magenta and cyan light trims, armoured boots and gloves, a small hovering drone companion at shoulder height.
```

**C-e** `cyberpunk/lena-e`

```
Rank tier e of 5, legendary equipment: high-end exo-suit with glowing circuit lines, long flowing coat, a soft holographic ring of light particles around the body at shoulder height, confident stance.
```

</details>

## 11. Production (step 4)

Batches, in this order:

1. **Sana, Fantasy and Cyberpunk** (10 images). This batch's PR also commits the **30 WebP** files of `lena`, `idris` and `sana` (Fantasy and Cyberpunk).
2. **Classic** for `lena`, `sana` and `idris` (15 images).
3. **The 9 scenes** (`hub`, `map`, `merchant` × 3 universes; §6). The Designer then checks the map anchors (§6.1).
4. **`mael`, Fantasy, Cyberpunk and Classic** (15 images, [ROM-236](/ROM/issues/ROM-236)), after the scenes. The board answered on ROM-226 that Maël keeps his appearance: his §3 and §8 lines are unchanged.

For each batch:

- The **Illustrator** generates the masters with the §8 prompts and the reference rules (`sana`: `fantasy/sana-a` first, style reference only, then the face reference for her 14 other images). Masters go to `GamifiedLife-art/masters/` (ADR D8), outside the repository.
- The **Designer** checks every master against §1 and the reject list of §5, exports them with [`export.mjs`](tools/illustrations/export.mjs) (§9) and commits, in one PR to `develop`, the WebP files under `apps/web/public/illustrations/` and the final prompt of each image in `docs/design/illustration-prompts.md` (ADR D10). For the batch 1 PR, the prompts of the 20 trial masters come from the ROM-229 (Fantasy `lena`), ROM-230 (Cyberpunk `lena`) and ROM-231 (`idris`) hand-offs.

## 12. Chibi avatars

ROM-260 §3 defines the optional chibi style. Use native 64 × 96 px sprites,
binary transparency and a sole baseline at pixel row 92. Keep the approved
novice head for each character across outfits. See the
[chibi prompt record](illustration-prompts.md#chibi-novices) for the pilot
and the board's corrections.

| Fixed head crop | x | y | Width | Height |
|---|---:|---:|---:|---:|
| Coordinates in the native sprite, from the top left | 8 | 0 | 48 | 48 |

Use this square for the circular thumbnail and portrait. Center the circular
mask on the square and scale by integer factors to preserve the pixel grid.
The crop was inspected on the novice sprites. Check it again as higher rank
outfits are produced.

Encode the finished 64 × 96 PNG with `cwebp -lossless -exact`, via
`bash docs/design/tools/illustrations/export-chibi.sh <input.png> <output.webp>`.
The script uses `sharp` from the illustration tool's local dependencies
(`npm ci` in its directory) to validate the input. It preserves the native
resolution and checks the 8 KiB size limit. Store WebPs in
`apps/web/public/illustrations/avatars-chibi/{universe}/{character}-{a..e}.webp`.
