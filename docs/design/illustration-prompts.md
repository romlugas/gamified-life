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

## Chibi novices

### ROM-258 — approved pilot exports

The board approved the Fantasy pilot with reinforced round glasses for Maël,
then approved Léna's aligned head in Classic and Cyberpunk. Keep both rims
and the bridge readable at native size. Preserve the Fantasy pilot's lid
shapes, pupils, gaze and expression across outfits. Léna's Classic and
Cyberpunk heads were shifted one native pixel to the viewer's left to align
with the body.

The following native PNGs are the lossless WebP inputs. Their ImageGen masters
and original prompt records are in `GamifiedLife-art/test/ROM-258/`.

| WebP stem | Native PNG |
|---|---|
| `fantasy/lena-a` | `lena-a-04-chibi.png` |
| `fantasy/sana-a` | `sana-a-chibi.png` |
| `fantasy/idris-a` | `idris-a-chibi.png` |
| `fantasy/mael-a` | `mael-a-chibi-v2.png` |
| `classic/lena-a` | `lena-classic-a-chibi-v4.png` |
| `cyberpunk/lena-a` | `lena-cyberpunk-a-chibi-v4.png` |

#### lena-a-04-chibi

Retour du board du 12 décembre 2026 « Essaie un style plus chibi ». La tête occupe environ deux cinquièmes de la hauteur visée dans le prompt. Le torse et les jambes sont raccourcis.

Référence ImageGen intégré à Codex `masters/avatars/fantasy/lena-a.png`. Fond transparent demandé. Export à 64 × 96 px par échantillonnage au plus proche voisin, alpha binaire, 20 couleurs opaques et aperçu ×6.

```text
Create one original full-body CHIBI pixel-art game sprite of Léna, using the attached approved Fantasy novice master for identity and costume. Make the chibi proportion obvious: the head including hair is approximately two fifths of total figure height, with a compact torso, short legs and small hands, while keeping her warm confident adult expression. Preserve fair skin, readable little freckles, green-brown eyes, copper fringe and long side braid (same side as the reference), moss-green patched travel cape with round brass clasp, cream linen tunic, leather shoulder satchel, wrist wraps and brown boots. Relaxed standing pose in slight front three-quarter view as in the master, one hand on the strap, both boots fully visible and planted. One centered figure on a portrait 2:3 canvas, with clear transparent margins. Design on one consistent 64 × 96 logical square-pixel grid, shown at integer enlargement, with 20 or fewer opaque colors, crisp stepped clusters and selective colored outlines that separate the copper braid from the cape. Upper-left light. True transparent background. No floor, shadow, gradient, glow, antialiasing, extra items, weapons, text, logo, or watermark. Original graphic style.
```

#### Essai chibi avec Sana, Idris et Maël

Retour du board « Essai avec les autres personnages ». Sana, Idris et Maël reprennent le traitement chibi du pilote de Léna. Chaque génération ImageGen intégrée à Codex utilise le master Fantasy novice du personnage pour l’identité et le pilote de Léna pour le traitement pixel art. Chaque sprite est exporté à 64 × 96 px avec alpha binaire, 20 couleurs opaques et les semelles alignées. La planche est agrandie ×6 au plus proche voisin.

#### Sana

Références `masters/avatars/fantasy/sana-a.png` et `test/ROM-258/lena-a-04-chibi-apercu-x6.png`.

```text
Create a single original full-body CHIBI pixel-art game sprite for a matching Fantasy novice set. Image 1 is the approved identity, costume and pose reference. Image 2, Léna, is solely the chibi proportion and pixel rendering reference. Depict Sana, a tall athletic East Asian adult woman with light tan skin, deep brown eyes, shoulder-length straight black hair with a blunt fringe, her small beauty mark under her right eye, a poised half-smile and a deep teal tunic. Keep the arms relaxed at her sides as in her master. Preserve the patched travel cape with hood down, round brass clasp, satchel, wrist wraps, trousers and scuffed boots from image 1. Match the set's large head, approximately one third to two fifths of body height, compact torso and short legs. Use the same slight front three-quarter view and warm upper-left lighting. Give both boots and the head clear margins. Center the full figure on portrait 2:3 transparent canvas. Render as one coherent 64 × 96 logical square-pixel grid at integer enlargement, with clean stepped silhouettes, flat opaque color clusters, selective colored outlines and at most 20 opaque colors. True transparency without halo, scenery, floor, shadow, gradient, blur, extra accessories, weapons, lettering, logo or watermark.
```

#### Idris

Références `masters/avatars/fantasy/idris-a.png` et `test/ROM-258/lena-a-04-chibi-apercu-x6.png`.

```text
Create a single original full-body CHIBI pixel-art game sprite for a matching Fantasy novice set. Image 1 is the approved identity, costume and pose reference. Image 2, Léna, is solely the chibi proportion and pixel rendering reference. Depict Idris, a sturdy broad-shouldered adult man in his early forties, a completely bald uncovered scalp, heavy brows, kind eyes and a long dark-brown beard with visible grey locks reaching mid-chest. His dominant garment is the ochre amber tunic. Keep both arms relaxed at his sides as in his master. Preserve the patched travel cape with hood down, round brass clasp, satchel, wrist wraps, trousers and scuffed boots from image 1. Match the set's large head, approximately one third to two fifths of body height, compact torso and short legs. Use the same slight front three-quarter view and warm upper-left lighting. Give both boots and the head clear margins. Center the full figure on portrait 2:3 transparent canvas. Render as one coherent 64 × 96 logical square-pixel grid at integer enlargement, with clean stepped silhouettes, flat opaque color clusters, selective colored outlines and at most 20 opaque colors. True transparency without halo, scenery, floor, shadow, gradient, blur, extra accessories, weapons, lettering, logo or watermark.
```

#### Maël

Références `masters/avatars/fantasy/mael-a.png` et `test/ROM-258/lena-a-04-chibi-apercu-x6.png`.

```text
Create a single original full-body CHIBI pixel-art game sprite for a matching Fantasy novice set. Image 1 is the approved identity, costume and pose reference. Image 2, Léna, is solely the chibi proportion and pixel rendering reference. Depict Maël, a slightly short, lean, clean-shaven adult man in his late twenties with fair olive-toned skin, wavy light-brown hair down to the jaw and distinct thin round spectacles. Keep both circular rims visibly separate from the eyes with one-pixel-readable contrast, an indigo-blue tunic and the hand resting on the satchel strap as in his master. Preserve the patched travel cape with hood down, round brass clasp, satchel, wrist wraps, trousers and scuffed boots from image 1. Match the set's large head, approximately one third to two fifths of body height, compact torso and short legs. Use the same slight front three-quarter view and warm upper-left lighting. Give both boots and the head clear margins. Center the full figure on portrait 2:3 transparent canvas. Render as one coherent 64 × 96 logical square-pixel grid at integer enlargement, with clean stepped silhouettes, flat opaque color clusters, selective colored outlines and at most 20 opaque colors. True transparency without halo, scenery, floor, shadow, gradient, blur, extra accessories, weapons, lettering, logo or watermark.
```

#### Maël Fantasy novice — lunettes renforcées

Retour du board « Les lunettes de Maël ne sont pas assez visibles ». Pour les prochains sprites de Maël, vérifier les deux montures rondes et le pont à la résolution finale. Employer une teinte nettement plus sombre que la peau, et des traits assez épais pour survivre à la réduction.

Édition ImageGen à partir du master d’essai `test/ROM-258/masters/mael-a-chibi.png`. Export au plus proche voisin à 64 × 96 px, alpha binaire, 20 couleurs opaques.

```text
Make a precise local edit to this full-body transparent Maël Fantasy novice chibi pixel sprite. Change only the glasses. Replace the faint gold rim with two bold, closed, unmistakably ROUND dark espresso bronze rings, large enough to frame each eye with visible skin clearance between the pupils and the lower rims. Join the two rings with a short dark bridge over the nose and retain a short dark temple arm. Use flat dark brown (#352521 or similarly dark), with a tiny bronze highlight at most, so the complete outline stays legible against peach skin and warm hair at actual 64 × 96 pixels. Each ring stroke should be clearly visible after whole-image downsampling, about 2 logical pixels (roughly 30 output pixels at 1024 wide), with chunky deliberate steps, no thin lines or skin-colored segments. Transparent lenses show his same eyes through them. Keep every other element of the input sprite, including identity, hair, head size, expression, pose, full body, indigo tunic, accessories, and original framing and pixel style. Actual transparent background with clean alpha, no floor, new object, shadow, writing, or logo. Output a single full-body edited sprite.
```

Monture renforcée validée par le board le 12 décembre 2026. Le sprite de référence du pilote chibi de Maël est `mael-a-chibi-v2.png`.

#### Léna chibi novice — Classique et Cyberpunk

À la demande du board « fais des propositions dans les autres univers ». Chaque génération ImageGen intégrée à Codex utilise le master novice de l’univers comme référence de tenue et le pilote chibi Fantasy pour le visage, les proportions et le traitement pixel art. Sprites 64 × 96 px à 20 couleurs opaques, alpha binaire, semelles alignées et aperçu ×6 au plus proche voisin.

#### Classique

Références `masters/avatars/classic/lena-a.png` et `test/ROM-258/lena-a-04-chibi-apercu-x6.png`.

```text
Create one original full-body CHIBI pixel art sprite of Léna at novice tier. Image 1 is the approved classic master and controls the clothes and accessories. Image 2 is the existing Fantasy chibi pilot and controls only the face, copper braid, proportions and pixel-art treatment. Preserve the same recognizable fair freckled adult face, green-brown eyes, warm half smile, long copper braid on the same side and slim build, head about two fifths of total height, compact torso and short legs. Outfit and pose: Moss-green knitted sweater, faded worn blue jeans, cream canvas sneakers with restrained violet details, small cream canvas tote with two discreet indigo-violet stripes. One hand lightly holds the tote strap at chest height, the other arm relaxed. Soft neutral daylight. Centered slight front three-quarter standing rest pose with both feet visible and clear margins in a 2:3 portrait. One consistent 64 × 96 logical square-pixel grid at integer enlargement, at most 20 opaque colors, sharp stepped outlines and flat clusters, no antialiasing. Actual transparent background without halo, scenery, floor, shadow, text, logo, or added props.
```

#### Cyberpunk

Références `masters/avatars/cyberpunk/lena-a.png` et `test/ROM-258/lena-a-04-chibi-apercu-x6.png`.

```text
Create one original full-body CHIBI pixel art sprite of Léna at novice tier. Image 1 is the approved cyberpunk master and controls the clothes and accessories. Image 2 is the existing Fantasy chibi pilot and controls only the face, copper braid, proportions and pixel-art treatment. Preserve the same recognizable fair freckled adult face, green-brown eyes, warm half smile, long copper braid on the same side and slim build, head about two fifths of total height, compact torso and short legs. Outfit and pose: Moss-green short asymmetrical high-collar technical jacket over a dark navy-violet smart-fabric suit, compact hard-shell backpack, light magnetic boots, slim wristband emitting one small blank cyan hologram represented by a simple crisp cyan lozenge attached immediately above the wrist. The accent is bright cyan with a little magenta on the left silhouette and tiny amber seam highlights. Keep one hand lightly on the backpack strap. No streetwear, medieval clothes or weapons. Centered slight front three-quarter standing rest pose with both feet visible and clear margins in a 2:3 portrait. One consistent 64 × 96 logical square-pixel grid at integer enlargement, at most 20 opaque colors, sharp stepped outlines and flat clusters, no antialiasing. Actual transparent background without halo, scenery, floor, shadow, text, logo, or added props.
```

#### Léna chibi novice — harmonisation des yeux

Retour du board « les yeux ne correspondent pas bien ». Pour les prochains sprites de Léna, reprendre le pilote Fantasy pour l’ouverture des paupières, les iris vert noisette, l’écart et la direction des pupilles. Contrôler les yeux côte à côte après export à 64 × 96 px.

Prompt ImageGen utilisé séparément pour les masters d’essai `masters/lena-classic-a-chibi.png` et `masters/lena-cyberpunk-a-chibi.png`, avec `lena-a-04-chibi-apercu-x6.png` en référence commune. Export au plus proche voisin, alpha binaire, 20 couleurs opaques.

```text
Precise local edit of image 1, the full-body Léna novice chibi pixel sprite. Image 2 is the approved Fantasy chibi Léna, the exact reference for BOTH EYES. Match the eye pixel clusters from image 2 as faithfully as possible: its softly almond-shaped relaxed upper lids, visible lower eyelid, the near eye a little wider than the far eye, similarly sized muted olive-hazel irises, dark pupils looking the same way, and one small warm cream catchlight per eye. Match the reference relative eye spacing and height and keep both pupils aligned to one gaze. Ensure the eyes remain readable in a 64 by 96 pixel export; no broad glaring white areas, no cyan or magenta in the irises. Edit only the eyes and immediately adjacent eyelid pixels of image 1. Preserve all remaining pixels or their appearance as exactly as possible, including the eyebrows, freckles, existing mouth, hair, head placement, clothes, color accents, pose, accessories, complete feet and true transparency. Return a single transparent full-body sprite, same framing and crisp pixel clusters as image 1.
```

#### Léna chibi novice — visage de référence commun

Retour du board « Revois les yeux et le visage, ils ne correspondent pas ». Utiliser le sprite Fantasy approuvé comme base d’édition, puis conserver les pixels du haut de la tête au menton lors de l’export. Vérifier l’égalité des pixels opaques et de l’alpha sur cette zone après export. ImageGen fournit le corps habillé. La palette du corps est ramenée à 20 couleurs au total, avec priorité aux couleurs de la tête.

#### Classique

Références `lena-a-04-chibi-apercu-x6.png` et `masters/lena-classic-a-chibi.png`.

```text
Image 1 is the base sprite to edit, the approved full-body Fantasy chibi Léna. Image 2 is a wardrobe reference only for the classic novice outfit. This is a clothing swap, not a reinterpretation. Strictly lock the entire head of image 1: retain the exact outline and coordinates of hair and jaw, face width and tilt, pixel shapes and spacing of both eyes and pupils, eyelids, hazel-green iris colors, brown brows, nose, cheeks, freckles and half smile. Keep the full copper braid. The head should look as if copied verbatim from image 1 in an identical position on the same square pixel grid. Only below the jaw, change the Fantasy clothing and gear to those of image 2. Transfer the moss sweater, worn jeans, light sneakers and cream tote bag; preserve the body pose, chibi proportions, margins and foot baseline of image 1. No color accents on the face or hair. Single full-body true transparent PNG, one consistent 64 × 96 logical square-pixel grid at integer scale, sharp edges, no cast shadow, scenery, lettering or logo.
```

#### Cyberpunk

Références `lena-a-04-chibi-apercu-x6.png` et `masters/lena-cyberpunk-a-chibi.png`.

```text
Image 1 is the base sprite to edit, the approved full-body Fantasy chibi Léna. Image 2 is a wardrobe reference only for the cyberpunk novice outfit. This is a clothing swap, not a reinterpretation. Strictly lock the entire head of image 1: retain the exact outline and coordinates of hair and jaw, face width and tilt, pixel shapes and spacing of both eyes and pupils, eyelids, hazel-green iris colors, brown brows, nose, cheeks, freckles and half smile. Keep the full copper braid. The head should look as if copied verbatim from image 1 in an identical position on the same square pixel grid. Only below the jaw, change the Fantasy clothing and gear to those of image 2. Transfer the asymmetric moss technical jacket, navy-violet suit, magnetic boots, hard-shell pack, and cyan wrist indicator with restrained cyan and magenta costume accents; preserve the body pose, chibi proportions, margins and foot baseline of image 1. No color accents on the face or hair. Single full-body true transparent PNG, one consistent 64 × 96 logical square-pixel grid at integer scale, sharp edges, no cast shadow, scenery, lettering or logo.
```

#### Léna chibi — décalage de la tête

Retour du board « Décale la tête un tout petit peu vers la gauche, pour que ce soit cohéren avec le reste du corps ». Cible retenue pour Classique et Cyberpunk, un pixel natif vers la gauche de l’image, sans déplacement vertical. Le pilote Fantasy sert toujours de référence.

ImageGen a reçu chaque sprite v3 agrandi ×12 au plus proche voisin. Les essais servent de référence visuelle du raccord. L’export applique le déplacement exact aux 35 premières lignes de la v3 afin de conserver les pixels du visage et du corps. Le raccord de la tresse et du cou est vérifié sur l’aperçu.

```text
Make an extremely small precise edit on the existing transparent 64 by 96 pixel art sprite, shown at 12x. Move the entire head, including face, both eyes, hair silhouette and upper braid, exactly one logical pixel (12 image pixels) horizontally to the viewer's left; zero vertical shift. Preserve the face pixels and expression as-is. Reconnect neatly at the neckline and at the upper braid with only the tiny pixel adjustment needed at that join. Keep outfit, body pose, feet, colors, existing framing, and complete alpha silhouette elsewhere. No new objects, effects, text, gradients or blurred pixels. Return one transparent full-body sprite in the same portrait frame.
```

Alignement validé par le board le 12 décembre 2026. Sprites de référence de Léna novice hors Fantasy : `lena-classic-a-chibi-v4.png` et `lena-cyberpunk-a-chibi-v4.png`.

### Sana, Idris et Maël chibi novices — ROM-265

Les tenues proviennent des essais ImageGen de ROM-262. Pour la reprise
demandée par le CTO le 12 décembre 2026, utiliser les PNG natifs Fantasy
validés sur ROM-258 comme source des pixels de la tête, à la même position
sur la grille. Conserver les cheveux, le visage, les yeux, la barbe et les
lunettes selon le personnage. Adapter la tenue ImageGen au col. Garder les
accents cyan et magenta sur l’équipement Cyberpunk et retirer les pixels
néon isolés près des épaules et des mains.

Appliquer la limite de 20 couleurs opaques **par sprite**. Garder les valeurs
RVB exactes de la tête Fantasy et réduire uniquement la palette de la tenue.
Les six PNG validés sur ROM-258 restent la référence intacte. Le carré de
recadrage commun commence en (8, 0) et mesure 48 × 48 px. Il inclut une
partie de la tenue sous la tête. Les PNG natifs corrigés sont dans
`GamifiedLife-art/masters/avatars-chibi/native/{classic,cyberpunk}/`.

Sources des tenues dans `GamifiedLife-art/test/ROM-262/` :

| Personnage | Classique | Cyberpunk |
| --- | --- | --- |
| Sana | `sana-classic-a-chibi.png` | `sana-cyberpunk-a-chibi.png` |
| Idris | `idris-classic-a-chibi.png` | `idris-cyberpunk-a-chibi.png` |
| Maël | `mael-classic-a-chibi-v3.png` | `mael-cyberpunk-a-chibi.png` |

Les prompts ImageGen d’origine sont reproduits ci-dessous. Le raccord de
ROM-265 réutilise ces générations par compositing sur la grille native.

#### ROM-262 — Prompts Classique novice

Les chemins sont relatifs à `GamifiedLife-art`. Tous les appels utilisent ImageGen intégré à Codex avec `transparent_background: true`. Les références sont listées dans l’ordre exact fourni à l’outil.

##### Retours du board repris de ROM-258

- Conserver les yeux, le regard et le visage de référence. Aligner la tête sur le cou en prenant Léna Classique v4 comme repère et conserver l’identité propre à chaque personnage.
- Garder les deux cercles et le pont de la monture ronde de Maël lisibles à 64 × 96 px.

##### Sana

1. `test/ROM-258/sana-a-chibi.png` · [référence sur ROM-258](/api/attachments/26c9098c-7b88-4a5a-ab71-ad358ac8347d/content)
2. `masters/avatars/classic/sana-a.png`
3. `test/ROM-258/lena-classic-a-chibi-v4.png` · [référence sur ROM-258](/api/attachments/c656b447-016d-4d92-874c-95b6978a88a3/content)

```text
Create one original full-body novice Classic chibi pixel sprite of Sana for the Gamified Life set. Image 1 is the approved Sana Fantasy chibi and is the base: preserve Sana's head, face, near and far eyelid shapes and single coherent gaze, adult East Asian features, dark eyes, small beauty mark under her right eye, light tan skin, shoulder-length straight black hair with blunt fringe, tall athletic chibi build and relaxed arms. Image 2 is wardrobe only: deep teal rolled-sleeve crewneck sweater with cream undershirt edge, worn blue-grey jeans, cream canvas sneakers and one small cream canvas shoulder tote with subdued twin violet stripes at the same hip as in image 2. Image 3 is the approved aligned Classic Léna: match the adult facial pixel treatment, slight three-quarter angle, compact body, palette treatment and aligned head-to-neck join, while keeping Sana's identity and hairstyle from image 1. Replace the medieval outfit and gear entirely. Head approximately two fifths of total figure height, both hands and both shoes visible, generous margins. On a portrait 2:3 transparent canvas, render one consistent 64 by 96 logical square-pixel grid at integer enlargement, stepped edges, clean flat clusters, selective colored outlines, up to 20 opaque colors. True transparency. No text, logo, watermark, extra props, halo, scenery, floor, or cast shadow.
```

##### Idris

1. `test/ROM-258/idris-a-chibi.png` · [référence sur ROM-258](/api/attachments/77969593-1d51-4e01-b2e9-3879d12177d1/content)
2. `masters/avatars/classic/idris-a.png`
3. `test/ROM-258/lena-classic-a-chibi-v4.png` · [référence sur ROM-258](/api/attachments/c656b447-016d-4d92-874c-95b6978a88a3/content)

```text
Create one original full-body novice Classic chibi pixel sprite of Idris for Gamified Life. Image 1 is the approved Fantasy chibi base. Preserve the character's head geometry, identity and scale: keep his fully bald exposed scalp, thick dark brows, fair tan skin, kind eyes looking together, broad shoulders, long full dark-brown beard with a few grey locks reaching mid-chest and a subtle smile. Image 2 controls the modern outfit: an ochre amber crewneck sweater with rolled sleeves, faded blue-grey jeans and cream canvas sneakers with discreet violet details. Both arms rest near the body; no bag or extra gear. Image 3 is the approved aligned Classic Léna and controls the adult face rendering, slight three-quarter angle, compact body, palette treatment and aligned head-to-neck join. Keep Idris's own facial features from image 1. Replace the medieval outfit and gear entirely. Head approximately two fifths of total figure height, both hands and shoes visible, generous margins. On a portrait 2:3 transparent canvas, render one consistent 64 by 96 logical square-pixel grid at integer enlargement, stepped edges, clean flat clusters, selective colored outlines, up to 20 opaque colors. True transparency. No text, logo, watermark, extra props, halo, scenery, floor, or cast shadow.
```

##### Maël — génération initiale

1. `test/ROM-258/mael-a-chibi-v2.png` · [référence sur ROM-258](/api/attachments/141c66f0-244a-4c06-944a-9aa16b00d773/content)
2. `masters/avatars/classic/mael-a.png`
3. `test/ROM-258/lena-classic-a-chibi-v4.png` · [référence sur ROM-258](/api/attachments/c656b447-016d-4d92-874c-95b6978a88a3/content)

```text
Create one original full-body novice Classic chibi pixel sprite of Maël for Gamified Life. Image 1 is the approved Fantasy chibi base. Preserve the character's head geometry, identity and scale: keep his jaw-length wavy light-brown hair, clean-shaven olive-toned adult face, lean short build and distinct dark bronze round glasses, with both circular rims and the bridge legible at 64 by 96 and clear eyes behind them. Image 2 controls the modern outfit: an indigo-blue crewneck sweater with pushed-up sleeves, faded blue-grey jeans and cream canvas sneakers with discreet violet trim. Both arms rest near the body; no bag or extra gear. Image 3 is the approved aligned Classic Léna and controls the adult face rendering, slight three-quarter angle, compact body, palette treatment and aligned head-to-neck join. Keep Maël's own facial features from image 1. Replace the medieval outfit and gear entirely. Head approximately two fifths of total figure height, both hands and shoes visible, generous margins. On a portrait 2:3 transparent canvas, render one consistent 64 by 96 logical square-pixel grid at integer enlargement, stepped edges, clean flat clusters, selective colored outlines, up to 20 opaque colors. True transparency. No text, logo, watermark, extra props, halo, scenery, floor, or cast shadow.
```

##### Maël — renforcement de la monture

1. `test/ROM-262/masters/mael-classic-a-chibi.png` (master initial archivé sous `test/ROM-262/masters/mael-classic-a-chibi-v1.png`)
2. `test/ROM-258/mael-a-chibi-lunettes-comparatif-x6.png` · [référence sur ROM-258](/api/attachments/3881d220-40f0-48db-af10-a5335766ad75/content)

```text
Make a precise local edit to image 1, the full-body Classic novice Maël chibi pixel sprite for Gamified Life. The right-hand figure in image 2 shows the approved Fantasy glasses contrast. On image 1, strengthen the two complete round dark bronze spectacle rims and the dark bronze bridge, with a solid near-black-brown outline on both lower rims; target two logical pixels of thickness so they will survive downsampling to 64 by 96 pixels. Keep transparent lenses, both coherent eyes visible, and all facial features, hair, original slight three-quarter angle, legible short lean silhouette, indigo-blue sweater, jeans, shoes, relaxed hands and exact framing. Return only the full-body Classic figure of image 1 on true transparency. Keep the crisp square-pixel grid and omit all text, logos, shadows, additional props and effects.
```

##### Maël Classique — correction du regard

Retour du board « Les yeux de Maël ne sont pas bons ». Pour chaque prochain sprite de Maël, reprendre les deux yeux du Fantasy validé comme cible. Vérifier les ouvertures, l’orientation commune des pupilles et leur séparation du pont et des deux cercles, à 64 × 96 px. Léna reste le repère du traitement chibi du visage.

1. `test/ROM-262/masters/mael-classic-a-chibi.png` · master Classique avant correction.
2. `test/ROM-258/mael-a-chibi-lunettes-comparatif-x6.png` · [comparatif ROM-258, référence à droite](/api/attachments/3881d220-40f0-48db-af10-a5335766ad75/content).

```text
Precisely edit only Maël’s eyes and immediately adjacent eyelids and lens interiors in image 1, the full-body Classic novice chibi pixel sprite. The right-hand figure in image 2 is the approved Fantasy Maël and is the exact reference for the two eye clusters. Match its calm, softly narrowed adult gaze and the relative shape, opening and spacing of near and far eyes, with both pupils visible and looking in one direction behind the spectacles. Set the pupils visibly apart from the rims and bridge. Both lens interiors should read as clear, with visible skin, small whites, and a distinct pupil in each, avoiding any black patch that obscures either eye. Keep the two dark bronze round frames and bridge readable when reduced to 64 by 96. Preserve image 1's hair, brows, nose, mouth, head placement, outfit, silhouette, body, margins and foot baseline. No other changes. Crisp square pixel clusters. One full-body image on true transparency without extras, cast shadow, text or logos.
```

Export `mael-classic-a-chibi-v2.png` : intégration de la zone des yeux générée dans le sprite précédent, avec sa palette. Contrôle pixel à pixel : 81 pixels changés dans la zone des yeux et des lunettes, alpha identique.

##### Maël Classique — deuxième correction, œil gauche

Retour du board « Non, l’œil gauche n’est pas cohérent ». Contrôler l’œil gauche de Maël, visible à droite de l’image, derrière le verre le plus étroit. À taille native, comparer la direction des deux pupilles et vérifier que le bord de la monture laisse lire le blanc et la pupille de l’œil éloigné.

1. `test/ROM-262/masters/mael-classic-a-chibi-v2-reference-x12.png`
2. `test/ROM-258/mael-a-chibi-lunettes-comparatif-x6.png`

```text
Perform a tiny local pixel art correction on image 1, the full-body Classic Maël sprite shown at 12x. His own left eye is the far eye at the right side of the image, behind the narrower right-hand lens. The black upper rim currently merges into the eye and the pupil reads poorly. Make that eye clearly readable: preserve the slim bronze rim with a skin-toned gap inside it, use a small cream sclera and a distinct dark brown pupil, with the same calm gaze direction as the near eye. The far eye is slightly narrower due to perspective, and its upper eyelid follows the face angle. Both pupils must read as looking toward image right, at matching relative positions inside the openings. The right-hand figure in image 2 is the approved face and spectacles reference. Preserve the near eye in image 1, the glasses bridge, and everything outside the far lens. Keep the existing 12x squared pixel grid, full figure, pose, apparel, palette, silhouette, margins and transparency. Return only image 1 with the local correction and no marks, text or new objects.
```

Export `mael-classic-a-chibi-v3.png` réalisé à partir de la zone retouchée par ImageGen, ramenée à la palette du sprite. Le contrôle pixel à pixel confirme 50 pixels modifiés autour de l’œil gauche, avec alpha identique et œil droit préservé.

#### ROM-262 — Prompts Cyberpunk novice

ImageGen intégré à Codex avec `transparent_background: true`. Les fichiers sont listés dans l’ordre exact fourni à l’outil.

##### Retours du board appliqués

- Prendre la tête alignée de Léna Cyberpunk v4 comme repère.
- Reprendre le regard de Maël Classique v3 et le comparer au Fantasy validé. Vérifier en particulier son œil gauche, à droite sur l’image, ainsi que la lisibilité des deux cercles et du pont de la monture.

##### sana

1. `sana-face.png`
2. `sana-outfit.png`
3. `lena.png`

```text
Create one original full-body novice Cyberpunk chibi pixel sprite for Gamified Life. Image 1 is the approved Classic chibi and controls character identity, face, aligned head, silhouette and proportions. Image 2 controls wardrobe only: replicate its short asymmetric signature-color technical jacket, navy-violet fitted smart-fabric suit with sparse luminous seams, compact hard-shell backpack, magnetic-soled boots, and slim wrist band with small blank hologram made of simple flat pixel clusters. Image 3 is the approved Cyberpunk Léna pilot and controls pixel scale, proportions, three-quarter angle, aligned neck, placement, restrained cyan/magenta accents and legibility. Sana: preserve her black blunt fringe and shoulder-length hair, light tan skin, dark eyes, beauty mark under her right eye, composed expression, tall athletic chibi build. Use a deep teal jacket. Keep pose relaxed with both hands and boots visible, head and feet entirely inside frame. Render one consistent 64 by 96 logical square-pixel grid at integer enlargement, flat color clusters, stepped edges, up to 20 opaque colors. True transparent background. No text, logos, glow clouds, shadow, floor, scenery or extra items.
```

##### idris

1. `idris-face.png`
2. `idris-outfit.png`
3. `lena.png`

```text
Create one original full-body novice Cyberpunk chibi pixel sprite for Gamified Life. Image 1 is the approved Classic chibi and controls character identity, face, aligned head, silhouette and proportions. Image 2 controls wardrobe only: replicate its short asymmetric signature-color technical jacket, navy-violet fitted smart-fabric suit with sparse luminous seams, compact hard-shell backpack, magnetic-soled boots, and slim wrist band with small blank hologram made of simple flat pixel clusters. Image 3 is the approved Cyberpunk Léna pilot and controls pixel scale, proportions, three-quarter angle, aligned neck, placement, restrained cyan/magenta accents and legibility. Idris: preserve his completely bald uncovered scalp, fair tan skin, thick brows, kind eyes, long dark brown beard with grey locks, sturdy broad build. Use an ochre jacket. Keep pose relaxed with both hands and boots visible, head and feet entirely inside frame. Render one consistent 64 by 96 logical square-pixel grid at integer enlargement, flat color clusters, stepped edges, up to 20 opaque colors. True transparent background. No text, logos, glow clouds, shadow, floor, scenery or extra items.
```

##### mael

1. `mael-face.png`
2. `mael-outfit.png`
3. `lena.png`
4. `mael-fantasy.png`

```text
Create one original full-body novice Cyberpunk chibi pixel sprite for Gamified Life. Image 1 is the approved Classic chibi and controls character identity, face, aligned head, silhouette and proportions. Image 2 controls wardrobe only: replicate its short asymmetric signature-color technical jacket, navy-violet fitted smart-fabric suit with sparse luminous seams, compact hard-shell backpack, magnetic-soled boots, and slim wrist band with small blank hologram made of simple flat pixel clusters. Image 3 is the approved Cyberpunk Léna pilot and controls pixel scale, proportions, three-quarter angle, aligned neck, placement, restrained cyan/magenta accents and legibility. Maël: preserve his jaw-length wavy light-brown hair, clean-shaven olive face, lean short build, and round bronze smart glasses. Image 4 is his approved Fantasy face reference. Match the approved Classique gaze, including his own left eye at image right behind the narrower lens. Keep a skin-toned gap inside the rim, small cream sclera and distinct dark pupil looking with the other eye toward image right, and keep both rims and bridge legible at native size. Use an indigo jacket. Keep pose relaxed with both hands and boots visible, head and feet entirely inside frame. Render one consistent 64 by 96 logical square-pixel grid at integer enlargement, flat color clusters, stepped edges, up to 20 opaque colors. True transparent background. No text, logos, glow clouds, shadow, floor, scenery or extra items.
```


##### Retouche de Sana

1. `sana-cyberpunk-first.png`
2. `sana-outfit.png`

```text
Edit image 1, the Sana Cyberpunk novice full-body pixel sprite. Only recolor the main fabric panels of her short asymmetric jacket to a clearly readable deep teal, using image 2 as the wardrobe color reference. Let teal read immediately against the darker navy-violet undersuit. Retain the jacket cut, dark armor pads, minimal luminous seams and fittings. Preserve the existing head, gaze, hairstyle, pose, anatomy, compact backpack and wrist hologram, complete feet, centered framing and translucent-free transparent background. Match the existing crisp square-pixel grid and maintain flat color clusters. Return one sprite on true transparency, no text or new objects.
```

##### Retouche de Maël

1. `mael-cyberpunk-first.png`
2. `mael-face-x12.png` (Classique v3 agrandi au plus proche voisin)

```text
Edit image 1, the generated Cyberpunk novice Maël sprite. Change only the face and glasses using image 2, the board-approved Classic Maël, as an exact facial template. Keep the hair, proportions, body, outfit, backpack, wrist hologram, pose, feet, framing and transparent background of image 1. Both round dark bronze frames must be continuous and joined with a visible bridge. The near lens and the narrower far lens at image right each contain one readable eye, with a pale opening and a dark brown pupil distinct from the rim. Copy the calm eye shapes and common rightward gaze of image 2. Keep the rims dark bronze with subdued highlights and the two pupils separated from the rims. Crisp, flat square pixel clusters readable at 64 by 96. Full body, true transparency, no text or extra objects.
```

Exports 64 × 96 px à alpha binaire, alignés sur la hauteur des Classiques et quantifiés à 20 couleurs opaques. La planche agrandit chaque sprite ×6 au plus proche voisin. Ordre de la planche : Léna v4, Sana, Idris, Maël.
