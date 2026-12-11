# RPG screens (1.1.0): low-fi wireframes

- Ticket: ROM-228 (step 2 of ROM-226). For: Frontend (1.1.0 integration), CTO (estimation), QA.
- Frame: [ADR 0003](../adr/0003-illustrations.md). Images and their rules: [illustration-direction.md](illustration-direction.md). Components, tokens and accessibility rules stay those of [design-system.md](design-system.md); the 1.0 screens in [screens.md](screens.md) stay valid for everything not redrawn here.
- **Board rules**: game rules and data do not change. Tasks, quests and life areas stay, and the labels **« Tâches »**, **« Quêtes »**, **« Domaines de vie »** stay visible. Only the presentation becomes RPG. RPG names (« Carte », « Journal », « Marchand ») are **subtitles next to** the kept labels, never replacements.
- Same conventions as screens.md: text wireframes (desktop about 1280 px, mobile about 360 px), French copy as it will appear, legend `[Bouton]` primary, `(Bouton)` secondary, `‹lien›` link, `▓▓░░` bar, `●` area colour, `◆` stat point, `🔒` locked. `{IMG …}` marks an illustration. ⚠️ marks a new backend need.

Contents: [0 Shared rules](#0-shared-rules) · [1 Choix de l'avatar](#1-choix-de-lavatar) · [2 Tableau de bord](#2-tableau-de-bord) · [3 Carte des domaines de vie](#3-carte-des-domaines-de-vie) · [4 Journal de quêtes](#4-journal-de-quêtes) · [5 Fiche de personnage](#5-fiche-de-personnage) · [6 Marchand](#6-marchand-boutique-et-récompenses) · [7 Paramètres](#7-paramètres-changer-davatar) · [8 Other screens](#8-other-screens) · [9 Summary](#9-summary-for-estimation)

---

## 0. Shared rules

**Which image.** `universe` = `classic` for themes `light` and `dark`, else the theme name (ADR D3). `appearance` = `"abcde"[ceil(tier / 2) - 1]` with `tier = rankForLevel(level, ranks).tier` (ADR D4, never the rank name). Avatar file: `/illustrations/avatars/{universe}/{character}-{appearance}.webp`. Scene: `/illustrations/scenes/{universe}/{hub|map|merchant}.webp`. Changing the theme swaps the images at once (no reload).

**Avatar component** (`<AvatarFigure>`, one for every screen): the transparent WebP, `width`/`height` set (2:3) so nothing jumps, a CSS ellipse shadow under the feet, sizes below. `alt` in French: `Léna, apparence de rang Vétéran` (character name + current rank name). Next to a visible name and rank it is `alt=""`.

| Where | Desktop height | Mobile height |
|---|---|---|
| Dashboard hero | 360 px | 170 px (stage 200 px: the daily bonus must clear the bottom nav at first paint on 390×844, ROM-250) |
| Choice card | 280 px | 200 px (2 × 2 grid) |
| Fiche de personnage | 480 px | 300 px |
| Top bar / Paramètres thumbnail | 40 px circle, head crop (`object-position: 50% 8%`) | 32 px |

**Text never sits on the painting.** Words and numbers are on `surface` panels (opaque, or 92 % opacity with the theme's `border`). Scenes get a bottom gradient to `color.bg` so they blend into the page in light and dark. Contrast is therefore the one already checked in design-system.md §4.

**Scenes** are `background` images of a band (`object-fit: cover`), `alt=""` (decorative). Each page states the same information in text.

**Motion.** Allowed: a slow idle "breath" on the avatar (2 px up and down, 4 s), a cross-fade when the appearance changes (`duration-celebrate`), a glow on rank-up. With reduced motion (`prefers-reduced-motion` or the `reducedMotion` setting): no idle, no glow pulse, the new image replaces the old one instantly; toasts and texts are unchanged. Never more than 3 flashes per second.

**Loading.** Avatars and scenes have a `surface-sunken` placeholder of the same size; the image fades in (instant with reduced motion). Missing file (404): the placeholder stays with a neutral silhouette icon, nothing breaks.

**Navigation.** The 1.0 labels stay. One new entry, **« Personnage »** (Fiche de personnage, §5): desktop sidebar after « Tableau de bord », mobile in the « Plus » sheet. Tapping the avatar on the dashboard also opens it.

![Dashboard and mobile wireframes](img/rpg-dashboard.svg)

---

## 1. Choix de l'avatar

Route `/personnage/choix`. Shown **once**, while the `avatar.character` setting is absent (ADR D5): right after `/setup` (new game, level 1), and on the first visit after the update for a 1.0 player, whatever their level. The rest of the app redirects here until a choice is saved. No skip button (the choice is one tap and can be changed later in Paramètres).

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ {IMG scene hub, full width, 280 px, bottom gradient to bg}                                │
│ ┌ panel ───────────────────────────────────────────────────────────────────────────────┐ │
│ │ Choisissez votre personnage                                                          │ │
│ │ Il vous accompagne dans toute l'aventure et change d'apparence quand votre rang      │ │
│ │ monte. Vous pourrez en changer dans Paramètres.                                      │ │
│ └──────────────────────────────────────────────────────────────────────────────────────┘ │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐      │
│ │ {IMG lena-a}     │ │ {IMG sana-a}     │ │ {IMG idris-a}    │ │ {IMG mael-a}     │      │
│ │   280 px         │ │                  │ │                  │ │                  │      │
│ │ ◉ Léna           │ │ ○ Sana           │ │ ○ Idris          │ │ ○ Maël           │      │
│ │ Curieuse et      │ │ Calme et précise │ │ Solide et        │ │ Ingénieux et     │      │
│ │ tenace           │ │                  │ │ bienveillant     │ │ rêveur           │      │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘      │
│                                                          [ Commencer avec Léna ]         │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

**1.0 player variant** (any level): same layout, the panel says

```
│ Nouveau : choisissez votre personnage                                                    │
│ Votre niveau, votre rang, votre EXP et votre Or ne changent pas.                         │
│ Les personnages sont montrés avec l'apparence de votre rang : Vétéran (niveau 24).       │
│                                                          [ Continuer avec Idris ]        │
```

and the four cards show **the current appearance** (`c` for a Vétéran), not `a`.

**Mobile**

```
┌────────────────────────────────────┐
│ {IMG scene hub, 160 px}            │
│ Choisissez votre personnage        │
│ Il change d'apparence quand votre  │
│ rang monte.                        │
│ ┌───────────────┐┌───────────────┐ │  2 x 2 grid, each card is a
│ │ {IMG} 200 px  ││ {IMG}         │ │  radio (role="radio"), 44 px+
│ │ ◉ Léna        ││ ○ Sana        │ │
│ │ Curieuse et   ││ Calme et      │ │
│ │ tenace        ││ précise       │ │
│ └───────────────┘└───────────────┘ │
│ ┌───────────────┐┌───────────────┐ │
│ │ ○ Idris  …    ││ ○ Maël   …    │ │
│ └───────────────┘└───────────────┘ │
├────────────────────────────────────┤
│ [    Commencer avec Léna        ]  │  sticky bottom button
└────────────────────────────────────┘
```

- Accessible: the cards are a `radiogroup` labelled by the title; arrows move, `Espace` selects; the selected card has `accent` border 2 px + check, and `focus-ring` on focus. The image is `alt=""` (the name is the label).
- First card selected by default? **No**: nothing selected, the button reads `Choisissez un personnage` and is disabled until a choice (a conscious pick).
- States: saving (button spinner), error (toast `Impossible d'enregistrer votre choix. Réessayez.`), images loading (placeholders).
- After saving: new game → Tableau de bord with the « Bien démarrer » checklist (screens.md §2); 1.0 player → Tableau de bord, toast `Bienvenue, Idris !`.

**Data**: ⚠️ **new**: `Setting` key `avatar.character` (`lena` | `sana` | `idris` | `mael`), read in the `(app)` layout (redirect if absent), written by an `updateSetting` call with validation of the 4 ids. Read: `Avatar.totalExp` → level → rank tier → appearance; `Rank` names; `theme`. Nothing else.

---

## 2. Tableau de bord

Same blocks as 1.0 (screens.md §2: player card, check-in, life areas, habits, tasks, active quest). The 3D scene / 2D fallback is replaced by the **hero band**: the `hub` scene with the avatar standing in it.

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Tableau de bord                                                    mer. 9 déc.            │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌ HERO 420 px ─────────────────────────────────────────────────────────────────────────┐ │
│ │ {IMG scene hub, cover}                                                                │ │
│ │                 {IMG avatar                   ┌ PLAYER CARD (surface 92 %) ────────┐ │ │
│ │                  idris-c,                     │ Idris                              │ │ │
│ │                  360 px,                      │ 🛡 Vétéran · rang 5                 │ │ │
│ │                  x 30-45 %}                   │ Niveau 24                          │ │ │
│ │                                               │ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░ 1 646 / 2 939│ │ │
│ │                                               │ Prochain rang : Élite (niv. 30)    │ │ │
│ │                                               │ Prochaine apparence : Champion     │ │ │
│ │                                               │ (niveau 40)                        │ │ │
│ │                                               │ ● 1 840 Or  ◆ 4  🔥 12 j · +100 %  │ │ │
│ │                ═══ ellipse shadow ═══         │ [ Bonus du jour · +40 EXP · +20 Or]│ │ │
│ │                                               └────────────────────────────────────┘ │ │
│ └──────────────────────────────────────────────────────────────────────────────────────┘ │
│ Domaines de vie · Carte                                                   ‹Voir la carte›│
│ [● Santé Niv. 18 ▓▓▓░ 61 %] [● Carrière Niv. 21 ▓░ 22 %] [● Finances …] [● Relations …]  │
├─────────────────────────────────────────────┬────────────────────────────────────────────┤
│ Habitudes du jour               3 / 5 faites│ Quêtes en cours                ‹Journal›   │
│ (as 1.0)                                    │ ✦ Courir un semi-marathon ▓▓▓░ 3/8 tâches  │
│                                             │   Prochain objectif : ☐ Sortie longue 15 km│
│                                             │ Tâches à faire                 ‹Voir tout› │
│                                             │ ☐ Déclarer les impôts · En retard          │
└─────────────────────────────────────────────┴────────────────────────────────────────────┘
```

**Mobile**

```
┌────────────────────────────────────┐
│ Tableau de bord     ● 1 840  🔔3   │
├────────────────────────────────────┤
│ ┌ HERO 200 px ───────────────────┐ │  scene cropped to its centre,
│ │ {IMG scene hub}                │ │  avatar 170 px, centred
│ │        {IMG avatar}            │ │  (tap → Fiche de personnage)
│ │        ═══ shadow ═══          │ │
│ └────────────────────────────────┘ │
│ ┌ PLAYER CARD (overlaps hero by  ┐ │
│ │ 24 px, surface)                │ │
│ │ Idris · 🛡 Vétéran · Niveau 24  │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░ 56 %      │ │
│ │ ● 1 840 Or  ◆ 4  🔥 12 j       │ │
│ │ [ Bonus du jour · +40 EXP ·   ]│ │
│ │ [            +20 Or           ]│ │
│ └────────────────────────────────┘ │
│ Habitudes du jour       3 / 5      │
│ (as 1.0)                           │
│ Domaines de vie · Carte  ‹Carte›   │
│ (horizontal cards, as 1.0)         │
│ Quêtes en cours / Tâches à faire   │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

**States**

| State | What happens |
|---|---|
| First run (level 1, no area, no habit) | Hero with appearance `a`, the « Bien démarrer » checklist (screens.md §2) under the player card. |
| Level-up, same appearance | 1.0 toast + `elevation.glow` on the player card for 3 s. The avatar does a short "cheer" hop (CSS, 400 ms). |
| Rank-up, same appearance (e.g. tier 1 → 2) | 1.0 rank-up toast. The avatar glows once (`accent` drop-shadow, 1.2 s). |
| **Rank-up with a new appearance** (tier 2 → 3, 4 → 5, 6 → 7, 8 → 9) | A celebration dialog: title `Nouvelle apparence !`, the old and new images side by side, then the new one cross-fades in the hero. Copy: `Idris passe Aventurier. Son équipement évolue.` `[Continuer]`. `role="dialog"`, focus on the button, `Échap` closes. The new image is preloaded when the player is within 1 tier group (cheap: 1 file). |
| Same, reduced motion | Same dialog, no cross-fade, no glow: the new image is simply shown. |
| Rank goes down (reversal) | Silent: the appearance follows the tier, no dialog (engine §7: a reversal never produces a level-up event). |
| Image loading / missing | Placeholder (§0); the player card works without the image. |

**Data**: unchanged from 1.0 (screens.md §2) + `avatar.character` and `theme`. "Prochaine apparence" = the first `Rank` with `tier = 2 × appearanceIndex + 1` above the current tier (name + `minLevel`), from the existing `Rank` table. Hidden at appearance `e`. The appearance-change dialog is triggered by the existing `RANK_UP` event when `ceil(from / 2) ≠ ceil(to / 2)`. No new backend.

---

## 3. Carte des domaines de vie

Route unchanged (`/domaines`). Title **« Domaines de vie »**, subtitle « Carte ». Two views of the same data: **Carte** (default on desktop) and **Liste** (the 1.0 cards, default on mobile). Remembered in local storage.

![Map wireframe](img/rpg-map.svg)

**Desktop: carte**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Domaines de vie · Carte           [Carte | Liste]                  [+ Nouveau domaine]   │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌ {IMG scene map, 16:9, max 1200 × 675} ──────────────────────────────────────────────┐ │
│ │        (1)                     (2)                     (3)                            │ │
│ │     ● Santé 18              ● Carrière 21           ● Finances 12                     │ │
│ │                                                                                       │ │
│ │  (4)              (5)                       (6)                      (7)              │ │
│ │ ● Relations 9   ● Esprit 15               ● Maison 4               ● Loisirs 7        │ │
│ │                                (8)                                                    │ │
│ │                            ● Apprentissage 11                                         │ │
│ └───────────────────────────────────────────────────────────────────────────────────────┘ │
│ Autres domaines (from the 9th): [● Voyages Niv. 3 ▓░ 12 %]                               │
│ ‹Domaines archivés (1)›                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

A **pin** (HTML `<button>`, on the anchor of illustration-direction.md §6.1): a 44 px disc in the area's `barColor` with the area icon, a progress ring (EXP to next area level, `exp-fill` track `exp-track`), and under it a `surface` label `Santé · Niv. 18`. Hover / focus: `elevation.glow` + a popover with `466 / 764 EXP · +120 EXP aujourd'hui · 4 habitudes · 6 tâches · 1 quête` and `‹Ouvrir›`. Click opens the 1.0 area detail panel (screens.md §3), unchanged.

- Keyboard: pins are in `sortOrder` in the tab order (not in screen position); `Entrée` opens the detail. The map has `role="group"` `aria-label="Carte des domaines de vie"`; the image is `alt=""`.
- An area that earned EXP today shows a small sparkle on its pin (static with reduced motion).
- Réorganiser stays in the **Liste** view (1.0 keyboard pattern); the order sets the anchors.

**Mobile**

```
┌────────────────────────────────────┐
│ Domaines de vie · Carte   ● 1 840  │
├────────────────────────────────────┤
│ [Liste | Carte]                    │
│ ┌ {IMG map, width 100 %, 16:9} ──┐ │  on a phone the map is 328 × 185:
│ │  ①      ②      ③              │ │  pins become 28 px numbered dots
│ │ ④   ⑤      ⑥    ⑦             │ │  (aria-hidden, not clickable);
│ │        ⑧                       │ │  the list below is the control
│ └────────────────────────────────┘ │
│ ① ● Santé           Niv. 18  ›   │
│    ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░ 61 %        │
│ ② ● Carrière        Niv. 21  ›   │
│    ▓▓▓▓░░░░░░░░░░░░░ 22 %        │
│ ...                               │
│                               (+) │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

**States**

- **Empty** (no active area): the map image without pins, dimmed 40 %, with a centred `surface` card: `Votre carte est vide`, `Chaque domaine de vie devient un lieu de la carte (Santé, Carrière…). Il monte de niveau avec vous.`, `[Créer un domaine]` and the 1.0 optional `‹Utiliser les domaines suggérés›`.
- More than 8 areas: anchors 1-8 on the map, the rest in « Autres domaines » under it (same chips as the dashboard).
- Archived areas: never on the map (1.0 link to the archive).
- Reduced motion: no sparkle animation, no pin hover lift.

**Data**: 1.0 data (`LifeArea`, `levelFromExp`, counts, EXP today per area). Anchors are a Frontend constant (illustration-direction.md §6.1). No new backend.

---

## 4. Journal de quêtes

Route unchanged (`/quetes`). Title **« Quêtes »**, subtitle « Journal de quêtes ». Each quest is a journal entry; its **linked tasks are shown as objectives** (checkboxes that complete the task, with the task's own reward, exactly like the 1.0 quest detail). Tasks without a quest stay visible here in their own section, and the **« Tâches »** page (board and list, screens.md §5) stays as it is, restyled only.

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Quêtes · Journal de quêtes   [En cours | Planifiées | Capture | Terminées] [+ Nouvelle quête]│
├────────────────────────────────────────────┬─────────────────────────────────────────────┤
│ ┌ QUEST ENTRY (surface, theme texture) ───┐ │ ┌ QUEST ENTRY ───────────────────────────┐ │
│ │ ✦ Courir un semi-marathon          […]  │ │ │ ✦ Obtenir la promotion           […]  │ │
│ │ ●Santé · (🔥 Difficile) · ○ En cours     │ │ │ ●Carrière · (👑 Mode Dieu)             │ │
│ │ « Finir les 21 km sous 2 h. »           │ │ │ ...                                    │ │
│ │ Objectifs (tâches)          3 / 8       │ │ │ Objectifs (tâches)          1 / 6      │ │
│ │ ☑ Acheter des chaussures        +50 EXP │ │ │ ...                                    │ │
│ │ ☑ Courir 3 fois cette semaine  +100 EXP │ │ └────────────────────────────────────────┘ │
│ │ ☑ Sortie longue 10 km          +150 EXP │ │                                             │
│ │ ☐ Sortie longue 15 km          +150 EXP │ │                                             │
│ │ ☐ … 4 autres  ‹Tout afficher›           │ │                                             │
│ │ (+ Ajouter un objectif)                 │ │                                             │
│ │ 📅 12 avr. 2027 · dans 124 j             │ │                                             │
│ │ Récompense : +750 EXP · +75 Or · ◆ 8    │ │                                             │
│ │              [ Terminer la quête ]      │ │                                             │
│ └─────────────────────────────────────────┘ │                                             │
├────────────────────────────────────────────┴─────────────────────────────────────────────┤
│ Tâches hors quête  (7)                                         ‹Gérer dans Tâches›       │
│ ☐ Déclarer les impôts   ●Finances · Difficile · ⚠ En retard de 2 j · +150 EXP    […]     │
│ ☐ Appeler mamie         ●Relations · Facile · Demain · +50 EXP                    […]     │
│ ☐ Acheter un tapis de yoga  ●Santé · Facile · Capture · +50 EXP                   […]     │
│ (+ Nouvelle tâche)                                                                        │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- « Objectifs (tâches) » keeps the word « tâches » visible. « + Ajouter un objectif » creates a task linked to the quest (1.0 action), the form title stays `Nouvelle tâche`.
- `[…]` on a task in « Tâches hors quête »: Modifier, Déplacer vers… (stage), **Rattacher à une quête…** (sets `questId`, 1.0 field), Supprimer. Checkbox completes / reopens with the 1.0 confirmation.
- The objectives show the first 4 not-done tasks then `‹Tout afficher›`; done ones are struck through in `text-muted`.
- Completed quest (« Terminées » tab): a seal icon, `Terminée le 2 déc.`, `‹Rouvrir›` (1.0 confirmation).

**Mobile**

```
┌────────────────────────────────────┐
│ Quêtes · Journal          ● 1 840  │
├────────────────────────────────────┤
│ [En cours|Planifiées|Capture|Term.]│
│ ┌────────────────────────────────┐ │
│ │ ✦ Courir un semi-marathon  […] │ │
│ │ ●Santé · Difficile · 3 / 8     │ │
│ │ ▓▓▓▓▓▓░░░░░░░░                 │ │
│ │ ☐ Sortie longue 15 km  +150 ›  │ │  next 2 objectives,
│ │ ☐ Fractionné 6 × 400 m +100 ›  │ │  44 px rows
│ │ ‹Voir les 8 objectifs›         │ │
│ │ +750 EXP · +75 Or · ◆ 8        │ │
│ │ [     Terminer la quête      ] │ │
│ └────────────────────────────────┘ │
│ Tâches hors quête (7)   ‹Tâches›   │
│ ☐ Déclarer les impôts · En retard  │
│ ☐ Appeler mamie · Demain           │
│ ‹Voir les 7 tâches›           (+)  │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

**States**

- **Empty journal** (no quest): `Aucune quête`, `Une quête est un grand objectif. Ses tâches deviennent ses objectifs, et elle rapporte beaucoup d'EXP quand vous la terminez.`, `[Créer une quête]`; « Tâches hors quête » still shows under it.
- No task without a quest: the section reads `Toutes vos tâches font partie d'une quête.`
- Quest completed: 1.0 toast; the entry gets a seal stamp animation (scale 0.9 → 1, 200 ms; none with reduced motion).
- The theme gives the entry its texture: `classic` plain card; `fantasy` parchment tone (`surface` + a 1 px double border in `border`); `cyberpunk` a terminal-style card (square corners, `accent` 2 px left edge). CSS only, no image.

**Data**: 1.0 data: `Quest` + linked `Task` (title, stage, difficulty, reward preview, due), `Task` where `questId` is null and not `COMPLETED`. Actions: 1.0 (complete/reopen task and quest, create task with `questId`, update task `questId`). No new backend.

---

## 5. Fiche de personnage

New route `/personnage` (nav « Personnage »). One page that gathers what makes the character: avatar, rank, level, attributes, and the road of appearances. It reads existing data only; stat upgrades stay on « Statistiques » (one place to spend points).

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Fiche de personnage                                              ‹Changer de personnage› │
├────────────────────────────────┬─────────────────────────────────────────────────────────┤
│ ┌ {IMG scene hub, dim 60 %} ──┐ │ Idris                                                   │
│ │                              │ │ 🛡 Vétéran · rang 5 sur 10 · Niveau 24                   │
│ │      {IMG avatar idris-c     │ │ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░ 1 646 / 2 939 EXP                 │
│ │       480 px}                │ │ Total : 28 410 EXP · ● 1 840 Or · 🔥 12 jours           │
│ │                              │ │                                                         │
│ │      ═══ shadow ═══          │ │ Attributs                       ◆ 4 points à dépenser   │
│ └──────────────────────────────┘ │ Force         Niv. 12 ▓▓▓░░░░░░░░░░░░░                  │
│                                  │ Intelligence  Niv. 18 ▓▓▓▓░░░░░░░░░░░░                  │
│                                  │ Sagesse       Niv.  9 ▓▓░░░░░░░░░░░░░░                  │
│                                  │ …                          ‹Améliorer dans Statistiques›│
│                                  │                                                         │
│                                  │ Domaines les plus avancés                               │
│                                  │ ● Carrière Niv. 21 · ● Santé Niv. 18 · ● Esprit Niv. 15 │
├──────────────────────────────────┴─────────────────────────────────────────────────────────┤
│ Évolution de l'équipement                                                                  │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐                           │
│ │ {IMG a}  │ │ {IMG b}  │ │ {IMG c}  │ │ {IMG d}  │ │ {IMG e}  │   d and e: silhouette     │
│ │          │ │          │ │ ★ actuel │ │ ▓ silh.  │ │ ▓ silh.  │   (CSS brightness(0),     │
│ │ Novice - │ │Aventurier│ │ Vétéran -│ │ 🔒       │ │ 🔒       │   opacity .5) + lock      │
│ │ Apprenti │ │-Explorat.│ │ Élite    │ │ Champion │ │ Grand m. │                           │
│ │ niv. 1   │ │ niv. 10  │ │ niv. 20  │ │ niv. 40  │ │ niv. 65  │                           │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘                           │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Mobile**: avatar block (300 px) on top, then name / rank / level / bar, then attributes (read-only), then « Évolution de l'équipement » as a horizontal scroll of 5 cards (120 px images, lazy).

- Locked appearances show a dark silhouette of the real image (no spoiler of colours or details) + `🔒` + the level that unlocks them; screen reader text: `Apparence verrouillée, débloquée au rang Champion (niveau 40)`. The 5 rank names are the player's names (two per card, `Novice – Apprenti`).
- States: rank 10 → all 5 unlocked, the `e` card reads `Légende · apparence finale`; level 1 → only `a` unlocked. Reduced motion: no idle on the big avatar. Images of the road are lazy (below the fold on mobile).

**Data**: `Avatar` (totalExp, gold, statPoints, loginStreak), `levelFromExp`, `rankForLevel`, `Rank` (10 names + `minLevel`), `StatAttribute` (name, level), top 3 `LifeArea` by level, `avatar.character`. All existing. No new backend.

---

## 6. Marchand (Boutique et Récompenses)

Routes unchanged. Titles **« Boutique »** and **« Récompenses »** stay; the subtitle « Marchand » and the `merchant` scene band give the mood. Item cards, states and the purchase / discount-code flow are exactly those of screens.md §8.

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ ┌ {IMG scene merchant, 220 px band, bottom gradient to bg} ───────────────────────────┐  │
│ │ ┌ panel ──────────────────┐                                                          │  │
│ │ │ Boutique · Marchand     │                                                          │  │
│ │ │ Votre Or : ● 1 840      │                                                          │  │
│ │ └─────────────────────────┘                                                          │  │
│ └──────────────────────────────────────────────────────────────────────────────────────┘  │
│ [Boutique | Récompenses]        [Disponibles | Achetés | Tous]      [+ Ajouter un objet]   │
│ ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐            │
│ │ ◇ Soirée cinéma       │ │ ◇ Jeu vidéo au choix  │ │ 🔒 Week-end à la mer   │  1.0 cards,│
│ │ ● 300 Or  [Acheter]   │ │ ● 1 200 Or 🎟 [Acheter]│ │ Il manque 3 160 Or    │  « wares » │
│ └───────────────────────┘ └───────────────────────┘ └───────────────────────┘  frame     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- The 1.0 « 3D stall » slot on each card becomes the item's Lucide icon on a `surface-sunken` tile (no per-item image: items are user-created).
- **Mobile**: band 140 px (centre crop), balance strip sticky under it, then the 1.0 2-column grid.
- Purchase success: the 1.0 dialog; with motion on, three Gold coins (CSS) drop on the balance; reduced motion: none.
- Empty: `Le marchand n'a encore rien à vendre`, `Ajoutez vos propres objets et récompenses : ils se paient avec l'Or gagné.`, `[Ajouter un objet]`.

**Data**: 1.0 (screens.md §8). No new backend.

---

## 7. Paramètres: changer d'avatar

The 1.0 « Avatar » section becomes **« Personnage »**; « Scène 3D » disappears with the 3D (the setting is kept in the database, ADR consequences).

**Desktop**

```
│ Personnage                                                                           │
│ ┌──────┐ Idris · apparence Vétéran                                                   │
│ │{IMG} │ Votre personnage change d'apparence quand votre rang monte.                 │
│ │ 96px │ (Changer de personnage)                                                     │
│ └──────┘                                                                             │
│ Nom affiché  [Alexis__________]                                                      │
│ EXP de connexion [ 20 ]   Or de connexion [ 10 ]                                     │
```

`(Changer de personnage)` opens a dialog (mobile: full-screen sheet) with the same 4 cards as §1, in the **current appearance and universe**, the current one marked `Actuel`:

```
┌ Changer de personnage ───────────────────────────────────── ✕ ┐
│ Votre rang, votre niveau, votre EXP et votre Or sont conservés. │
│ [Léna] [Sana] [◉ Idris · Actuel] [Maël]                         │
│                               (Annuler)  [ Choisir Sana ]        │
└──────────────────────────────────────────────────────────────────┘
```

- Saving: toast `Votre personnage est maintenant Sana.`; every avatar in the app swaps at once.
- The 1.0 avatar colour fields (`primaryColor`, `secondaryColor`) recoloured the 3D model; illustrations cannot use them. **Proposal**: hide them in 1.1.0, keep the data (CTO to confirm in the integration ticket).
- « Nom affiché » is the 1.0 `Avatar.name` (the player's name). The character name (Léna…) is separate and fixed.

**Data**: `avatar.character` (⚠️ same new key as §1), `Avatar` (name, loginExp, baseGold). Action: update setting.

---

## 8. Other screens

One line each; layout and data stay as in screens.md.

| Screen | How it follows the mood |
|---|---|
| Habitudes | 1.0 list; the theme's display font on titles, a small avatar head (40 px) in the page header; validate gives the 1.0 toast + avatar "cheer" on the dashboard next visit only (no image per habit). |
| Compétences | Same treatment as the quest journal (§4): skills are entries with their tasks as objectives, title « Compétences », `[Maîtriser]` unchanged. |
| Statistiques | 1.0 screen unchanged in layout; a 96 px avatar beside the stat wallet and a link `‹Fiche de personnage›`. Upgrades stay here. |
| Notifications | 1.0 panel; rank-up notifications that changed the appearance show the new avatar head (32 px). |
| Historique | 1.0 ledger unchanged (a table is a table); only theme fonts and colours. |
| Connexion / Setup | 1.0 card on top of the universe's `hub` scene, dimmed 50 %. |

---

## 9. Summary for estimation

| # | Screen | Images used | Data | ⚠️ New backend |
|---|---|---|---|---|
| 1 | Choix de l'avatar | 4 avatars + `hub` | level → tier, `Rank`, theme | **`Setting` `avatar.character`** (+ validation, redirect while absent) |
| 2 | Tableau de bord | 1 avatar + `hub` | 1.0 | - |
| 3 | Carte des domaines de vie | `map` | 1.0 | - (anchors = Frontend constant) |
| 4 | Journal de quêtes | none (CSS textures) | 1.0 (`Quest`, `Task`, tasks without quest) | - |
| 5 | Fiche de personnage | 5 avatars (lazy) + `hub` | 1.0 | - (new route only) |
| 6 | Marchand | `merchant` | 1.0 | - |
| 7 | Paramètres | 1 + 4 avatars (dialog) | `avatar.character`, `Avatar` | same key as #1 |

The only new backend need is the **`avatar.character` setting**. Frontend work: the `AvatarFigure` component, image path helper, hero band, map with anchors, journal layout, character sheet route, choice screen + redirect, appearance-change dialog, settings section, removal of the 3D scene (separate step of the integration ticket).
