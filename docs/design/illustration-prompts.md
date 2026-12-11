# Illustration prompts

Final prompt of every committed illustration (ADR 0003 D10), so each image can be regenerated. Templates and rules: [illustration-direction.md](illustration-direction.md) §8. Generator: ImageGen (Codex built-in), 1024 × 1536 PNG master with transparent background; masters are kept outside the repository (ADR D8). Each section names the hand-off ticket the prompt was copied from and the reference image used.

Prompts are copied verbatim from the hand-offs, line breaks included. Exported files: `apps/web/public/illustrations/avatars/{universe}/{character}-{stage}.webp`. Scenes have their own section at the end ([Scenes](#scenes)): 1536 × 1024 opaque masters, no reference image.

## Fantasy

### Léna (fantasy)

Round 1 (ROM-229). Reference: the ROM-227 trial image for `a`, then the render of the previous stage (round-1 practice, since replaced by the single-reference rule of §8; the board kept these images). The prompts carry no REFERENCE block.

#### `fantasy/lena-a`

Source: ROM-229.

```text
Original character illustration for a role-playing game, single character. Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows. Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body. Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer. Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette. Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier a of 5, modest beginner equipment: worn linen tunic, short patched hooded travel cape, cloth wrist wraps, plain trousers, scuffed leather boots, small leather satchel. No weapon.
```

#### `fantasy/lena-b`

Source: ROM-229.

```text
Original character illustration for a role-playing game, single character. Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows. Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body. Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer. Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette. Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier b of 5, simple adventurer equipment: leather jerkin over a linen tunic, hooded travel cloak, belt with pouches, a short sword sheathed at the hip, a small brass lantern hanging from the belt.
```

#### `fantasy/lena-c`

Source: ROM-229.

```text
Original character illustration for a role-playing game, single character. Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows. Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body. Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer. Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette. Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier c of 5, seasoned equipment: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip.
```

#### `fantasy/lena-d`

Source: ROM-229.

```text
Original character illustration for a role-playing game, single character. Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows. Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body. Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer. Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette. Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier d of 5, accomplished and well-equipped: full steel plate with engraved floral ornaments (no letters), long cape, a sword held point-down with a faint enchanted glow along the blade.
```

#### `fantasy/lena-e`

Source: ROM-229.

```text
Original character illustration for a role-playing game, single character. Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows. Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body. Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer. Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette. Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier e of 5, legendary equipment: ornate radiant armour with gold filigree, a thin circlet, a long flowing cape, a soft golden aura around the body and a few floating motes of light at shoulder height, sword point-down.
```

### Idris (fantasy)

Round 3 (ROM-231). `a`: the ROM-227 trial image, style only. `b` to `e`: the `fantasy/idris-a` master, as the only reference.

#### `fantasy/idris-a`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier a of 5, modest beginner equipment: worn linen tunic, short patched hooded travel cape, cloth wrist wraps, plain trousers, scuffed leather boots, small leather satchel. No weapon.
Use the reference image only for the painting style; the character is a different person, and none of the reference's clothes or gear are reused.
```

#### `fantasy/idris-b`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier b of 5, simple adventurer equipment: leather jerkin over the tunic, hooded travel cloak, belt with pouches, a short sword sheathed at the hip, a small brass lantern hanging from the belt.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/idris-c`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier c of 5, seasoned equipment: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/idris-d`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier d of 5, accomplished and well-equipped equipment: full steel plate with engraved floral (non-letter) ornaments, long cape, a sword held point-down with a faint enchanted glow along the blade.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/idris-e`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier e of 5, legendary equipment: ornate radiant armour with gold filigree, a thin circlet, a long flowing cape, a soft golden aura hugging the body below the shoulders and a few floating motes of light at shoulder height, nothing glowing above or behind the head, sword point-down.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Sana (fantasy)

Batch 1 (ROM-233). `a`: the ROM-227 trial image, style only. `b` to `e`: the `fantasy/sana-a` master, as the only reference.

#### `fantasy/sana-a`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier a of 5, modest beginner equipment: worn linen tunic, short patched hooded travel cape, cloth wrist wraps, plain trousers, scuffed leather boots, small leather satchel. No weapon.
Use the reference image only for the painting style; the character is a different person, and none of the reference's clothes or gear are reused.
```

#### `fantasy/sana-b`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier b of 5, simple adventurer equipment: leather jerkin over the tunic, hooded travel cloak, belt with pouches, a short sword sheathed at the hip, a small brass lantern hanging from the belt.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/sana-c`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier c of 5, seasoned equipment: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/sana-d`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier d of 5, accomplished and well-equipped: full steel plate with engraved floral (non-letter) ornaments, long cape, a sword held point-down with a faint enchanted glow along the blade.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/sana-e`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier e of 5, legendary equipment: ornate radiant armour with gold filigree, a thin circlet, a long flowing cape, a soft golden aura hugging the body below the shoulders and a few floating motes of light at shoulder height, nothing glowing above or behind the head, sword point-down.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Maël (fantasy)

Production batch 4 (ROM-236). `a`: the ROM-227 trial image, style only. `b` to `e`: the `fantasy/mael-a` master, as the only reference.

#### `fantasy/mael-a`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier a of 5, modest beginner equipment: worn linen tunic, short patched hooded travel cape, cloth wrist wraps, plain trousers, scuffed leather boots, small leather satchel. No weapon.
Use the reference image only for the painting style; the character is a different person, and none of the reference's clothes or gear are reused.
```

#### `fantasy/mael-b`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier b of 5, simple adventurer equipment: leather jerkin over the tunic, hooded travel cloak, belt with pouches, a short sword sheathed at the hip, a small brass lantern hanging from the belt.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/mael-c`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier c of 5, seasoned equipment: mail shirt under a surcoat, steel pauldrons and bracers, round wooden shield with an iron rim slung on the back, sword at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/mael-d`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier d of 5, accomplished and well-equipped: full steel plate with engraved floral (non-letter) ornaments, long cape, a sword held point-down with a faint enchanted glow along the blade.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `fantasy/mael-e`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier e of 5, legendary equipment: ornate radiant armour with gold filigree, a thin circlet, a long flowing cape, a soft golden aura hugging the body below the shoulders and a few floating motes of light at shoulder height, nothing glowing above or behind the head, sword point-down. (ROM-231: the aura stays below the shoulders; all characters.)
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

## Cyberpunk

### Léna (cyberpunk)

Round 2 (ROM-230). Single reference: the ROM-227 trial image, for face, hair and style.

#### `cyberpunk/lena-a`

Source: ROM-230.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier a of 5, modest beginner equipment: plain smart-fabric bodysuit with thin luminous seams under a short asymmetric technical jacket, a slim wrist band projecting a small blank hologram, light magnetic-sole boots, a compact hard-shell pack on the back.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/lena-b`

Source: ROM-230.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier b of 5, simple adventurer equipment: fitted high-collar technical jacket with integrated light strips, segmented gloves, a utility harness with small glowing modules, a transparent visor that leaves the eyes visible, sleek armoured boots.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/lena-c`

Source: ROM-230.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier c of 5, seasoned equipment: moulded ceramic chest and shoulder plates over a smart-fabric suit, a slim cybernetic forearm with glowing seams, a transparent cyan heads-up visor that leaves the eyes visible, a compact energy tool holstered at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/lena-d`

Source: ROM-230.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier d of 5, accomplished and well-equipped equipment: sleek powered armour with articulated plates and magenta and cyan light lines, a long high-collared coat of smart fabric, a small hovering drone companion right next to the shoulder, within the width of the coat.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/lena-e`

Source: ROM-230.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier e of 5, legendary equipment: full high-end exo-suit with glowing circuit lines and smooth armour plates, a long flowing coat of light-reactive fabric, a faint holographic ring of light particles at chest height staying close to the body, the small drone companion right next to the shoulder, confident stance.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Idris (cyberpunk)

Round 3 (ROM-231). Single reference: the `fantasy/idris-a` master.

#### `cyberpunk/idris-a`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier a of 5, modest beginner equipment: plain smart-fabric bodysuit with thin luminous seams under a short asymmetric technical jacket, a slim wrist band projecting a small blank hologram, light magnetic-sole boots, a compact hard-shell pack on the back.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/idris-b`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier b of 5, simple adventurer equipment: fitted high-collar technical jacket with integrated light strips, segmented gloves, a utility harness with small glowing modules, a transparent visor that leaves the eyes visible, sleek armoured boots.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/idris-c`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier c of 5, seasoned equipment: moulded ceramic chest and shoulder plates over a smart-fabric suit, a slim cybernetic forearm with glowing seams, a transparent cyan heads-up visor that leaves the eyes visible, a compact energy tool holstered at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/idris-d`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier d of 5, accomplished and well-equipped equipment: sleek powered armour with articulated plates and magenta and cyan light lines, a long high-collared coat of smart fabric, a small hovering drone companion right next to the shoulder, within the width of the coat.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/idris-e`

Source: ROM-231.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier e of 5, legendary equipment: full high-end exo-suit with glowing circuit lines and smooth armour plates, a long flowing coat of light-reactive fabric, a faint holographic ring of light particles at chest height staying close to the body, the small drone companion right next to the shoulder, confident stance.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Sana (cyberpunk)

Batch 1 (ROM-233). Single reference: the `fantasy/sana-a` master. `c` was generated twice; the second render is kept.

#### `cyberpunk/sana-a`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier a of 5, modest beginner equipment: plain smart-fabric bodysuit with thin luminous seams under a short asymmetric technical jacket, a slim wrist band projecting a small blank hologram, light magnetic-sole boots, a compact hard-shell pack on the back.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/sana-b`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier b of 5, simple adventurer equipment: fitted high-collar technical jacket with integrated light strips, segmented gloves, a utility harness with small glowing modules, a transparent visor that leaves the eyes visible, sleek armoured boots.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/sana-c`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier c of 5, seasoned equipment: moulded ceramic chest and shoulder plates over a smart-fabric suit, a slim cybernetic forearm with glowing seams, a transparent cyan heads-up visor that leaves the eyes visible, a compact energy tool holstered at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/sana-d`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier d of 5, accomplished and well-equipped: sleek powered armour with articulated plates and magenta and cyan light lines, a long high-collared coat of smart fabric, a small hovering drone companion right next to the shoulder, within the width of the coat.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/sana-e`

Source: ROM-233.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier e of 5, legendary equipment: full high-end exo-suit with glowing circuit lines and smooth armour plates, a long flowing coat of light-reactive fabric, a faint holographic ring of light particles at chest height staying close to the body, the small drone companion right next to the shoulder, confident stance.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Maël (cyberpunk)

Production batch 4 (ROM-236). Single reference: the `fantasy/mael-a` master.

#### `cyberpunk/mael-a`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue. His round glasses are smart glasses with the same round shape.
Rank tier a of 5, modest beginner equipment: plain smart-fabric bodysuit with thin luminous seams under a short asymmetric technical jacket, a slim wrist band projecting a small blank hologram, light magnetic-sole boots, a compact hard-shell pack on the back.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/mael-b`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue. His round glasses are smart glasses with the same round shape.
Rank tier b of 5, simple adventurer equipment: fitted high-collar technical jacket with integrated light strips, segmented gloves, a utility harness with small glowing modules, a transparent visor that leaves the eyes visible, sleek armoured boots.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/mael-c`

Source: ROM-236. Second try kept.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue. His round glasses are smart glasses with the same round shape.
Rank tier c of 5, seasoned equipment: moulded ceramic chest and shoulder plates over a smart-fabric suit, a slim cybernetic forearm with glowing seams, a transparent cyan heads-up visor that leaves the eyes visible, a compact energy tool holstered at the hip.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/mael-d`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue. His round glasses are smart glasses with the same round shape.
Rank tier d of 5, accomplished and well-equipped: sleek powered armour with articulated plates and magenta and cyan light lines, a long high-collared coat of smart fabric, a small hovering drone companion right next to the shoulder, within the width of the coat.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `cyberpunk/mael-e`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue. His round glasses are smart glasses with the same round shape.
Rank tier e of 5, legendary equipment: full high-end exo-suit with glowing circuit lines and smooth armour plates, a long flowing coat of light-reactive fabric, a faint holographic ring of light particles at chest height staying close to the body, the small drone companion right next to the shoulder, confident stance.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

## Classic

Used by the `light` and `dark` themes (Clair and Sombre). The E stage prompts ran twice for each character; the retained attempt is the one exported.

### Léna (classic)

Production batch 2 (ROM-234). Single reference for every stage: the ROM-227 trial image (`fantasy/lena-a`), for the face, hair and painting style.

#### `classic/lena-a`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier a of 5, modest beginner equipment: Plain, slightly worn everyday clothes: a simple sweater or T-shirt, worn jeans, canvas sneakers, a small canvas tote bag.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/lena-b`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier b of 5, simple adventurer equipment: Practical active outfit: light hooded rain jacket, sturdy trousers, trail shoes, small daypack, a water bottle on the strap.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/lena-c`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier c of 5, seasoned equipment: Capable traveller: waxed cotton field jacket with many pockets, leather shoulder satchel, good leather boots, a wristwatch, a rolled map in hand (no visible writing).
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/lena-d`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier d of 5, accomplished and well-equipped: Accomplished: tailored long wool coat over smart layers, scarf, leather gloves, polished boots, leather messenger bag with brass fittings.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/lena-e`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late twenties, fair skin with many freckles, copper-red wavy hair in a long loose braid over her left shoulder with a few loose strands, green-brown eyes, slim build, medium height, warm half-smile. Her main garment is moss green.
Rank tier e of 5, legendary equipment: Legendary: elegant long coat in fine fabric with subtle gold embroidery along the hems, polished brass and gold details, a soft warm rim light around the figure.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Idris (classic)

Production batch 2 (ROM-234). Single reference for every stage: the `fantasy/idris-a` master, for the face, hair and painting style.

#### `classic/idris-a`

Source: ROM-234. Regenerated at the board's request: the first render had a tote bag on a shoulder strap; the board wants no bag and no strap at this stage.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier a of 5, modest beginner equipment: Plain, slightly worn everyday clothes: a simple ochre sweater, worn jeans, canvas sneakers. No bag and no shoulder strap of any kind: no tote bag, no satchel, no backpack, no crossbody strap; both shoulders and hands are free.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/idris-b`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier b of 5, simple adventurer equipment: Practical active outfit: light hooded rain jacket, sturdy trousers, trail shoes, small daypack, a water bottle on the strap.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/idris-c`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier c of 5, seasoned equipment: Capable traveller: waxed cotton field jacket with many pockets, leather shoulder satchel, good leather boots, a wristwatch, a rolled map in hand (no visible writing).
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/idris-d`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier d of 5, accomplished and well-equipped: Accomplished: tailored long wool coat over smart layers, scarf, leather gloves, polished boots, leather messenger bag with brass fittings.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/idris-e`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his early forties, white, fair skin with a light tan, completely bald with a smooth shaved head, a long full dark-brown beard reaching the middle of the chest with a few grey strands, thick dark eyebrows, broad shoulders, sturdy build, kind eyes, calm friendly expression. His head is always uncovered: hood down, no helmet. His main garment is ochre.
Rank tier e of 5, legendary equipment: Legendary: elegant long coat in fine fabric with subtle gold embroidery along the hems, polished brass and gold details, a soft warm rim light around the figure.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Sana (classic)

Production batch 2 (ROM-234). Single reference for every stage: the `fantasy/sana-a` master, for the face, hair and painting style.

#### `classic/sana-a`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier a of 5, modest beginner equipment: Plain, slightly worn everyday clothes: a simple sweater or T-shirt, worn jeans, canvas sneakers, a small canvas tote bag.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/sana-b`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier b of 5, simple adventurer equipment: Practical active outfit: light hooded rain jacket, sturdy trousers, trail shoes, small daypack, a water bottle on the strap.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/sana-c`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier c of 5, seasoned equipment: Capable traveller: waxed cotton field jacket with many pockets, leather shoulder satchel, good leather boots, a wristwatch, a rolled map in hand (no visible writing).
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/sana-d`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier d of 5, accomplished and well-equipped: Accomplished: tailored long wool coat over smart layers, scarf, leather gloves, polished boots, leather messenger bag with brass fittings.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/sana-e`

Source: ROM-234.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a woman in her late thirties, East Asian, light tan skin, straight black shoulder-length hair with a blunt fringe, dark brown eyes, a small mole under her right eye, tall and athletic, composed focused look with a slight smile. Her main garment is deep teal.
Rank tier e of 5, legendary equipment: Legendary: elegant long coat in fine fabric with subtle gold embroidery along the hems, polished brass and gold details, a soft warm rim light around the figure.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

### Maël (classic)

Production batch 4 (ROM-236). Single reference for every stage: the `fantasy/mael-a` master, for the face, hair and painting style.

#### `classic/mael-a`

Source: ROM-236. Regenerated: the first render had a tote bag on a shoulder strap; the board rule since ROM-234 is no bag and no strap at this stage.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier a of 5, modest beginner equipment: Plain, slightly worn everyday clothes: a simple indigo blue sweater, worn jeans, canvas sneakers. No bag and no shoulder strap of any kind: no tote bag, no satchel, no backpack, no crossbody strap; both shoulders and hands are free.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/mael-b`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier b of 5, simple adventurer equipment: light hooded rain jacket, sturdy trousers, trail shoes, small daypack, a water bottle on the strap.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/mael-c`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier c of 5, seasoned equipment: waxed cotton field jacket with many pockets, leather shoulder satchel, good leather boots, a wristwatch, a rolled map in hand (no visible writing).
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/mael-d`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier d of 5, accomplished and well-equipped: tailored long wool coat over smart layers, scarf, leather gloves, polished boots, leather messenger bag with brass fittings.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

#### `classic/mael-e`

Source: ROM-236.

```text
Original character illustration for a role-playing game, single character.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, fine texture on cloth and leather, light paper grain, muted natural colours, gentle diffuse key light from the upper left, warm fill, no hard shadows.
Realistic adult proportions (about 7.5 heads tall), natural face with personality, relaxed confident standing pose, body turned very slightly, weight on both feet, arms close to the body.
Full body from the top of the head to the soles of the boots, centred, small empty margin all around; nothing above the head except hair, hood or circlet; weapons and tools worn or held low, never raised, never pointed at the viewer.
Transparent background: no scenery, no ground, no cast shadow, no frame, no vignette.
Forbidden: any text, letters, numbers, writing-like runes, logos, brand marks, watermarks, signatures, user-interface elements. Not a character from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Character: a man in his late twenties, white with an olive undertone, light-brown wavy hair to the jaw tucked behind his ears, clean-shaven, lean build, slightly short, round thin-rimmed glasses. His main garment is indigo blue.
Rank tier e of 5, legendary equipment: elegant long coat in fine fabric with subtle gold embroidery along the hems, polished brass and gold details, a soft warm rim light around the figure.
Use the reference image only for the face, hair and painting style; ignore its clothes, gear, accessories and background.
```

## Scenes

Production batch 3 (ROM-235). Generator: ImageGen (Codex built-in), no reference image. The tool returned 1672 × 941 PNG; the Illustrator centre-cropped and resampled each output to the 1536 × 1024 opaque master, then `export.mjs` cover-crops it to 1536 × 864 (§9). One attempt per scene. Exported files: `apps/web/public/illustrations/scenes/{universe}/{scene}.webp`.

### `classic/hub`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
A place where a hero would stand: a calm park terrace at morning: stone paving, a bench, trees, distant low-rise town. Open, flat, uncluttered ground in the lower third, between 30 % and 45 % from the left; the right half of the picture is calm with soft detail; depth and a distant view behind.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
Keep the standing spot clear at 30–45% from the left with feet at 85% height.
```

### `classic/map`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
Seen from high above in a three-quarter top-down view, an illustrated region: a small town and its countryside: river, park, hill, lake, fields, harbour, old quarter, woods. Eight open, flat, uncluttered clearings spread over the picture: top left, top centre, top right, middle far left, middle left of centre, middle right of centre, middle far right, bottom centre. Nothing written anywhere.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
Clearing centers as (x%, y%) from the upper left: (22, 26), (50, 18), (78, 26), (14, 56), (38, 50), (62, 50), (86, 56), (50, 80).
```

### `classic/merchant`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: today's world, timeless everyday hero. Neutral natural palette (denim, stone grey, warm beige, cream) with a few small indigo-violet accents (#5B47E0). Soft morning daylight, neutral white balance, mid-key values so the figure reads on both light and dark backgrounds.
A cosy corner market stand under a striped awning, gift boxes, plants, books with blank covers, seen from the front at eye level, goods spread along the counter, the left 40 % of the picture calmer and darker, nobody behind the counter.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
```

### `fantasy/hub`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
A place where a hero would stand: a clearing at the edge of a village at golden hour: campfire stones, a path, cottages and a hill behind. Open, flat, uncluttered ground in the lower third, between 30 % and 45 % from the left; the right half of the picture is calm with soft detail; depth and a distant view behind.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
Keep the standing spot clear at 30–45% from the left with feet at 85% height.
```

### `fantasy/map`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
Seen from high above in a three-quarter top-down view, an illustrated region: a region: forest, river, village, mountains, lake, farmland, tower ruin, harbour. Eight open, flat, uncluttered clearings spread over the picture: top left, top centre, top right, middle far left, middle left of centre, middle right of centre, middle far right, bottom centre. Nothing written anywhere.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
Clearing centers as (x%, y%) from the upper left: (22, 26), (50, 18), (78, 26), (14, 56), (38, 50), (62, 50), (86, 56), (50, 80).
```

### `fantasy/merchant`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: storybook medieval fantasy. Palette of parchment, earthy browns, moss green and brass (#B07D16), golden late-afternoon light (#FFE2B0).
A market stall under a canvas awning: potion bottles, rolled scrolls (blank), small chests, lanterns, seen from the front at eye level, goods spread along the counter, the left 40 % of the picture calmer and darker, nobody behind the counter.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
```

### `cyberpunk/hub`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
A place where a hero would stand: a rooftop above a neon city at night: railings, vents, cables, the skyline glowing behind. Open, flat, uncluttered ground in the lower third, between 30 % and 45 % from the left; the right half of the picture is calm with soft detail; depth and a distant view behind.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
Keep the standing spot clear at 30–45% from the left with feet at 85% height.
```

### `cyberpunk/map`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
Seen from high above in a three-quarter top-down view, an illustrated region: city districts at night: glowing streets, a park dome, a harbour, a market, towers, a river of light. Eight open, flat, uncluttered clearings spread over the picture: top left, top centre, top right, middle far left, middle left of centre, middle right of centre, middle far right, bottom centre. Nothing written anywhere.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
Clearing centers as (x%, y%) from the upper left: (22, 26), (50, 18), (78, 26), (14, 56), (38, 50), (62, 50), (86, 56), (50, 80).
```

### `cyberpunk/merchant`

Source: ROM-235.

```text
Original background illustration for a role-playing game, wide 16:9 landscape format.
Painted digital illustration with a hand-made look: soft gouache and watercolour brushwork, light paper grain, muted natural colours, atmospheric depth, slightly soft focus in the distance.
No people, no animals in the foreground, no characters.
Forbidden: any text, letters, numbers, signs with writing, compass roses, map labels, logos, brand marks, watermarks, signatures, frames, user-interface elements. Not a location from any existing game, film, comic, anime or book, and not in the style of any named artist or studio.
Universe: far-future high-tech megacity at night, about a century ahead of today, hopeful rather than grim. Clothing and gear are clearly futuristic and engineered: seamless smart fabrics, moulded matte ceramic and carbon-fibre armour plates, brushed titanium, integrated light lines, small holographic projections. Holograms are abstract shapes of light only: no pictograms, no curves, no interface. Nothing from today's streetwear: no hoodie, no denim, no cargo trousers, no sneakers, no leather or canvas bag. Dark navy and violet base (#13121F, #352B57), magenta rim light (#FF2E88) from the left side and cyan rim light (#00E5FF) from the right, tiny gold accents (#FFE14D). Same painted brushwork as the reference image, not glossy 3D, not anime.
A neon kiosk with holographic goods in glass cases; all signs are blank shapes or abstract light patterns, seen from the front at eye level, goods spread along the counter, the left 40 % of the picture calmer and darker, nobody behind the counter.
1536 × 1024 opaque master, high quality. Keep the 16:9 composition within the centered crop. No pseudo-writing; all signs, books, scrolls and labels are blank.
```
