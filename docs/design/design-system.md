# Design system

- Ticket: ROM-192 (M1). Owner: Designer. Consumers: Frontend (M2 screens, M3 themes and scene).
- Tokens: [`tokens.json`](tokens.json). Screens: [`screens.md`](screens.md). 3D: [`3d-direction.md`](3d-direction.md).
- UI language: French (ADR 0001, D10). The French labels in this folder are **proposals** for `apps/web/src/i18n/fr.ts`. Frontend owns that file and copies the strings from here.

## 1. Principles

1. **Progress first.** EXP, Gold, level and streak are visible on every screen (top bar on desktop, compact header on mobile). Each action gives feedback within 200 ms (toast + number change).
2. **One primary action per card.** A habit card has one "Valider" button and a task card has one "Terminer" button. Everything else goes in a "…" menu.
3. **Themes change the mood, not the layout.** The four themes share the same components, spacing and keys. Only colours, the display font, corner radius and the 3D palette change.
4. **Phone first.** The NAS is often used from a phone. Every screen works at 360 px wide with one thumb: primary actions sit in the bottom half and touch targets are at least 44 × 44 px.
5. **French is long.** Labels are often about 30 % longer than in English ("Tableau de bord", "Domaines de vie", "Récompenses personnalisées"). Buttons never truncate: they grow, or the layout stacks. Card titles may wrap to 2 lines and then end with an ellipsis (the full title is in the detail view and in `title`). Area names on map pins and dashboard tiles are shortened in the middle (`shortenMiddle`) so the distinguishing end stays visible; the full name stays in `title`, the preview and the detail view.

## 2. Typography

| Role | Font | Licence | Used for |
|---|---|---|---|
| Body / UI | **Inter** (variable, 400-700) | SIL OFL 1.1 | Everything, in all themes |
| Display (Dark, Light) | Inter 700 | SIL OFL 1.1 | Page titles, player name, big numbers |
| Display (Fantasy) | **Cinzel** 700 | SIL OFL 1.1 | Page titles and the player card only (never body text: Cinzel has no true lowercase) |
| Display (Cyberpunk) | **Chakra Petch** 600, uppercase | SIL OFL 1.1 | Page titles, section headers, numbers on the player card |
| Mono | **JetBrains Mono** 500 | SIL OFL 1.1 | Discount codes, amounts in the transaction ledger |

- **Bundling**: woff2 files committed in the app (for example `apps/web/src/styles/fonts/`) and loaded with `next/font/local`, subsets `latin` + `latin-ext` (French accents, œ, «»). No Google Fonts and no CDN, because the NAS may be offline. Do not use `next/font/google` either: it downloads fonts at build time. The `@fontsource/*` npm packages are an acceptable source for the files.
- Theme font tokens: `font.display`, `font.body`, `font.mono`, `font.display-weight`, `font.display-transform`, `font.display-letter-spacing`.
- All numbers use `font-variant-numeric: tabular-nums` so counters do not jump while they animate.

**Type scale** (`shared.font-size` / `shared.line-height`):

| Token | Size / line | Use |
|---|---|---|
| `xs` | 12 / 16 | Metadata only (timestamps, "+5 %"). Never for anything you must read to act. |
| `sm` | 14 / 20 | Secondary text, badges, chips, table cells on desktop |
| `md` | 16 / 24 | **Body default.** Inputs are always 16 px, so iOS does not zoom on focus. |
| `lg` | 18 / 28 | Card titles |
| `xl` | 22 / 30 | Section titles, numbers in a card |
| `2xl` | 28 / 36 | Page titles (mobile: `xl`) |
| `3xl` | 36 / 44 | Player level on the dashboard, Gold balance in the shop |

**Number format** (`fr-FR`): `1 250 EXP`, `+50 EXP`, `+5 Or`, `−300 Or` (narrow no-break space as the thousands separator, a real minus sign). Dates: `mer. 9 déc.`, or `9 déc. 2026` when the year differs. Relative dates in lists: `Aujourd'hui`, `Hier`, `Dans 3 jours`, `En retard de 2 jours`.

## 3. Spacing, layout, radius, elevation

- **Spacing**: 4 px base (`shared.space`: 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64). Card padding is 16 (mobile) or 20 (desktop). The gap between cards is 12 (mobile) or 16 (desktop). Page gutters are 16 / 24 / 32 px.
- **Breakpoints**: mobile ≤ 639 px, tablet 640-1023 px, desktop ≥ 1024 px, wide ≥ 1440 px. Content is capped at 1200 px.
- **App shell**:
  - Desktop: left sidebar of 248 px (collapsible to a 72 px icon rail), plus a top bar with the player mini-status (level, EXP bar, Gold, streak flame, notifications bell).
  - Mobile: a compact top bar (page title, Gold, bell) and a **bottom navigation** of 64 px + safe area with 5 slots: `Accueil`, `Habitudes`, `Tâches`, `Boutique`, `Plus`. "Accueil" is the short label for "Tableau de bord" (the full name stays in the page title and in `aria-label`). "Plus" opens a sheet with Domaines de vie, Quêtes, Compétences, Récompenses, Statistiques, Historique, Notifications, Paramètres.
- **Radius**: `shape.radius-sm` (chips, inputs), `radius-md` (buttons, cards), `radius-lg` (modals, the player card), `radius-pill` (badges, progress bars). The theme changes the values: soft in Dark/Light, a little sharper in Fantasy, almost square in Cyberpunk.
- **Elevation**: `elevation.1` resting cards, `2` menus and popovers, `3` modals and sheets, `glow` for highlighted things (a level-up card, an affordable item on hover). On dark themes, a 1 px `border` carries most of the separation. Shadows are subtle.

## 4. Colour usage

Semantic keys only (no raw hex in components). The full list and values are in `tokens.json` → `themes.<name>.color`.

| Key | Meaning |
|---|---|
| `bg`, `surface`, `surface-raised`, `surface-sunken` | Page, card, popover/modal, inputs and progress tracks |
| `border`, `border-strong` | Dividers / form field and control outlines (≥ 3:1) |
| `text`, `text-muted`, `text-on-accent` | Main, secondary, text on an `accent` fill |
| `accent`, `accent-hover`, `accent-text`, `accent-soft` | Primary actions, links and selected states, tinted backgrounds of selected items |
| `focus-ring` | Keyboard focus outline (a colour that differs from `accent`, so focus is never mistaken for selection) |
| `success`, `warning`, `danger`, `info` + `*-soft` | Status text/icons + tinted backgrounds (toasts, banners) |
| `exp`, `exp-fill`, `exp-track` | EXP numbers / EXP bar fill / bar track |
| `gold`, `gold-fill` | Gold amounts (text) / coin icon and Gold bar fill |
| `flame` | Streak counter and flame icon |
| `locked`, `locked-surface` | Locked or unaffordable items |
| `diff-easy`, `diff-normal`, `diff-hard`, `diff-god`, `diff-focus` | Difficulty badges. Task "Moyen" uses `diff-normal`; "Focus" uses `diff-focus`. |
| `stage-capture`, `stage-pending`, `stage-advancing`, `stage-completed` | Stage chips. Quest/Skill "Queued" uses `stage-pending`. |
| `overlay` | Scrim behind modals and sheets |

**Life Area colours** (`barColor`) are user data. When an area is created, the colour picker offers the 8 presets in `shared.area-palette` (each ≥ 3:1 against `bg` in the four themes) plus a free hex field. An area colour is only used for **fills** (bars, crystals, the dot before the name), never for text. The area name is always written in `text`.

### Contrast check

Computed with WCAG 2.2 relative luminance by [`tools/check_tokens.py`](tools/check_tokens.py) (`python3 -I docs/design/tools/check_tokens.py docs/design/tokens.json --md`). It also fails if the themes do not have the same keys. Required: 4.5:1 for text (AA, normal size), 3:1 for focus rings, control borders and bar fills (WCAG 1.4.11). **All pairs pass.**

| Foreground | Background | Min. | Dark | Light | Fantasy | Cyberpunk |
|---|---|---|---|---|---|---|
| `text` | `bg` | 4.5 | 16.3 | 16.2 | 13.5 | 17.5 |
| `text` | `surface` | 4.5 | 14.8 | 17.5 | 15.0 | 16.5 |
| `text` | `surface-raised` | 4.5 | 13.4 | 17.5 | 15.7 | 15.1 |
| `text` | `surface-sunken` | 4.5 | 16.8 | 15.1 | 12.0 | 17.9 |
| `text` | `accent-soft` | 4.5 | 13.0 | 14.7 | 13.4 | 14.3 |
| `text-muted` | `bg` | 4.5 | 8.0 | 6.3 | 6.4 | 9.0 |
| `text-muted` | `surface` | 4.5 | 7.3 | 6.8 | 7.1 | 8.5 |
| `text-muted` | `surface-raised` | 4.5 | 6.6 | 6.8 | 7.4 | 7.8 |
| `text-on-accent` | `accent` | 4.5 | 5.7 | 6.1 | 6.1 | 5.6 |
| `text-on-accent` | `accent-hover` | 4.5 | 7.5 | 7.8 | 8.0 | 6.9 |
| `accent-text` | `bg` | 4.5 | 8.0 | 7.1 | 6.2 | 7.6 |
| `accent-text` | `surface` | 4.5 | 7.3 | 7.6 | 6.9 | 7.2 |
| `accent-text` | `accent-soft` | 4.5 | 6.4 | 6.4 | 6.2 | 6.2 |
| `success` | `surface` | 4.5 | 9.9 | 6.5 | 6.0 | 14.0 |
| `success` | `success-soft` | 4.5 | 8.2 | 5.7 | 5.4 | 11.1 |
| `warning` | `surface` | 4.5 | 10.3 | 5.6 | 6.2 | 10.1 |
| `warning` | `warning-soft` | 4.5 | 8.8 | 5.0 | 5.4 | 8.2 |
| `danger` | `surface` | 4.5 | 6.2 | 6.5 | 6.9 | 6.2 |
| `danger` | `danger-soft` | 4.5 | 5.8 | 5.5 | 5.8 | 5.6 |
| `info` | `surface` | 4.5 | 6.8 | 6.7 | 6.9 | 12.0 |
| `info` | `info-soft` | 4.5 | 5.9 | 5.7 | 6.0 | 9.8 |
| `text` | `success-soft` | 4.5 | 12.3 | 15.4 | 13.6 | 13.1 |
| `text` | `warning-soft` | 4.5 | 12.6 | 15.7 | 13.1 | 13.4 |
| `text` | `danger-soft` | 4.5 | 13.8 | 14.8 | 12.6 | 14.7 |
| `text` | `info-soft` | 4.5 | 13.0 | 14.8 | 13.2 | 13.5 |
| `exp` | `surface` | 4.5 | 7.3 | 7.6 | 6.9 | 12.0 |
| `exp` | `bg` | 4.5 | 8.0 | 7.1 | 6.2 | 12.8 |
| `gold` | `surface` | 4.5 | 10.6 | 5.9 | 5.9 | 14.2 |
| `gold` | `bg` | 4.5 | 11.6 | 5.5 | 5.3 | 15.1 |
| `flame` | `surface` | 4.5 | 8.2 | 5.2 | 5.7 | 7.9 |
| `locked` | `surface` | 4.5 | 5.9 | 5.7 | 5.8 | 5.5 |
| `locked` | `locked-surface` | 4.5 | 5.8 | 5.0 | 4.9 | 5.5 |
| `diff-easy` | `surface` | 4.5 | 9.9 | 6.5 | 6.0 | 14.0 |
| `diff-normal` | `surface` | 4.5 | 6.8 | 6.7 | 6.9 | 12.0 |
| `diff-hard` | `surface` | 4.5 | 10.3 | 5.6 | 6.2 | 10.1 |
| `diff-god` | `surface` | 4.5 | 6.5 | 6.0 | 7.2 | 7.2 |
| `diff-focus` | `surface` | 4.5 | 9.3 | 7.1 | 7.8 | 9.2 |
| `stage-capture` | `surface` | 4.5 | 7.3 | 6.8 | 7.1 | 8.5 |
| `stage-pending` | `surface` | 4.5 | 6.8 | 6.7 | 6.9 | 12.0 |
| `stage-advancing` | `surface` | 4.5 | 10.3 | 5.6 | 6.2 | 10.1 |
| `stage-completed` | `surface` | 4.5 | 9.9 | 6.5 | 6.0 | 14.0 |
| `focus-ring` | `bg` | 3 | 13.1 | 6.2 | 5.4 | 12.8 |
| `focus-ring` | `surface` | 3 | 11.9 | 6.7 | 6.0 | 12.0 |
| `border-strong` | `surface` | 3 | 3.6 | 3.9 | 4.1 | 4.0 |
| `exp-fill` | `exp-track` | 3 | 3.9 | 4.8 | 3.6 | 7.6 |
| `accent` | `surface` | 3 | 5.2 | 6.1 | 5.8 | 5.3 |

| Area preset | Dark | Light | Fantasy | Cyberpunk |
|---|---|---|---|---|
| `violet` #7C6CF0 | 4.7 | 3.7 | 3.3 | 4.9 |
| `blue` #3B82F6 | 5.1 | 3.4 | 3.1 | 5.4 |
| `teal` #0E8A89 | 4.5 | 3.9 | 3.5 | 4.7 |
| `green` #1A8C4C | 4.4 | 4.0 | 3.6 | 4.6 |
| `amber` #B87306 | 4.9 | 3.5 | 3.2 | 5.2 |
| `orange` #CF5A1C | 4.6 | 3.8 | 3.4 | 4.8 |
| `rose` #E0457B | 4.8 | 3.7 | 3.3 | 5.0 |
| `slate` #7A8599 | 5.1 | 3.4 | 3.1 | 5.3 |

Swatches: ![Theme swatches](img/theme-swatches.svg)

## 5. Components

States for every interactive component: default, hover (pointer only), active/pressed, **focus-visible** (2 px solid `focus-ring` outline, 2 px offset, never removed), disabled (50 % opacity, `aria-disabled`, still focusable when a tooltip explains why), loading (spinner in place of the icon, same width, `aria-busy`).

### 5.1 Buttons

| Variant | Look | Use |
|---|---|---|
| Primary | `accent` fill, `text-on-accent` | The one main action: Valider, Terminer, Acheter, Réclamer, Enregistrer |
| Secondary | `surface-raised` fill, `border-strong` 1 px, `text` | Annuler, Filtrer, secondary actions |
| Ghost | no fill, `accent-text` | Links, "Tout voir", toolbar actions |
| Danger | `danger-soft` fill, `danger` text and border | Supprimer, Réinitialiser |
| Icon | 44 × 44 hit area, 20 px icon, ghost look, **mandatory `aria-label`** | "…" menu, close, edit |

- Sizes: `md` 44 px high (default, phone friendly), `sm` 36 px (desktop tables and toolbars only, hit area still padded to 44 px). Horizontal padding 16 px, `font-size.md`, weight 600, `radius-md`.
- An action that earns something shows the reward **inside the button**: `Valider · +50 EXP`. On mobile the reward goes to a second line under the label when space is short; it never truncates.
- In Cyberpunk, the primary button gets `elevation.glow` on hover/focus. In Fantasy, buttons have a 1 px inner `gold-fill` line (a decorative inset border).

### 5.2 Cards

- Base: `surface`, `border` 1 px, `radius-md`, `elevation.1`, padding 16/20.
- **Entity card** (habit, task, quest, skill, reward): title (`lg`, 2 lines max), meta row (area dot + name, difficulty badge, due date or streak), progress if relevant, primary action at the bottom right (desktop) or full width (mobile when it is the only action).
- **Player card** (dashboard): `radius-lg`, `elevation.2`, see screens.md §2.
- **Done state**: the card stays in place for the rest of the game day with a check icon, the title in `text-muted` and the button replaced by "Annuler" (ghost). Undo is only possible on the same game day (engine spec §7).
- **Locked / unaffordable state** (shop): `locked-surface` fill, icon and price in `locked`, a lock icon and a reason line: `Il manque 120 Or`. The card stays readable (≥ 4.5:1), only the CTA is disabled.

### 5.3 EXP and progress bars

```
Niv. 24  ███████████░░░░░░░░░  1 646 / 2 939 EXP
```

- Track `exp-track`, fill `exp-fill` (player), `barColor` (Life Area), `gold-fill` (Gold goal), `accent` (quest/skill progress). Height `progress-sm` 6 px (in cards), `progress-md` 10 px (lists), `progress-lg` 14 px (player card). Radius pill.
- **The value is always written as text** next to or under the bar (never colour only). Markup: `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax=expForNext`, `aria-valuenow=expIntoLevel`, `aria-valuetext="1 646 sur 2 939 EXP pour le niveau 25"`.
- Data: `levelFromExp()` → `{ level, expIntoLevel, expForNext, progress }` (engine spec §2).
- Gain animation: the fill grows over `duration-slow` with `easing-standard`. A "+50" ghost label floats up from the end of the bar. On level-up: fill to 100 %, a short flash (`glow`), reset to 0, then grow to the new value. With `prefers-reduced-motion`: no float and no flash, just the final value.

### 5.4 Difficulty badges

Pill, `radius-pill`, 1 px border and text in the difficulty colour, transparent background, `sm` 600, an icon before the text. **The text always says the level** (colour is never the only signal).

| Engine value | Label (fr) | Icon (Lucide) | Token |
|---|---|---|---|
| `EASY` | Facile | `feather` | `diff-easy` |
| `NORMAL` | Normal | `circle` | `diff-normal` |
| `MEDIUM` (tasks) | Moyen | `circle` | `diff-normal` |
| `HARD` | Difficile | `flame-kindling` | `diff-hard` |
| `GOD_MODE` | Mode Dieu | `crown` | `diff-god` |
| `FOCUS` (tasks) | Focus | `crosshair` | `diff-focus` |

A badge may show the multiplier in a tooltip: `Difficile · ×1,5`.

### 5.5 Stage chips

Chip, `radius-sm`, `surface-sunken` background, an 8 px dot in the stage colour + label in `text`. When the chip is interactive (a stage selector), it is a `<select>`-like menu button with a chevron.

| Engine value | Task label | Quest / Skill label | Token |
|---|---|---|---|
| `CAPTURE` | Capture | Capture | `stage-capture` |
| `PENDING` | En attente | - | `stage-pending` |
| `QUEUED` | - | Planifiée | `stage-pending` |
| `ADVANCING` | En cours | En cours | `stage-advancing` |
| `COMPLETED` | Terminée | Terminée (Skill: Maîtrisée) | `stage-completed` |

### 5.6 Toasts

- Position: bottom right on desktop. On mobile, at the top, under the header, so the bottom navigation and the thumb zone stay free. Stack of 3 at most; older toasts collapse into "+2".
- Container `role="status"` `aria-live="polite"` (errors: `role="alert"`). Auto-dismiss after 4 s (8 s for level-up/rank-up). Pause on hover/focus. Close button. Never the only place where information is shown: everything also goes to Notifications.
- Kinds (mapped from the engine events, spec §8):

| Event | Toast |
|---|---|
| `EXP_GAINED` + `GOLD_GAINED` (merged) | `+50 EXP · +5 Or` with the area name ("Santé") and a "Annuler" link while the undo is possible |
| `STAT_POINTS_GAINED` | merged into the line above: `· +1 point de stat` |
| `LEVEL_UP` player | Large toast, `glow`: `Niveau 25 !` + bar. Area: `Santé passe au niveau 6` |
| `RANK_UP` | Large toast: `Nouveau rang : Vétéran` + rank tier icon |
| `STREAK_UPDATED` | Flame icon `Série de 5 jours · bonus +20 %` (only when the streak grows) |
| `STREAK_LOST` | `warning`: `Série perdue : Méditer (12 jours)` |
| `ITEM_PURCHASED` / `GOLD_SPENT` | `Acheté : Soirée cinéma · −300 Or` |
| `STAT_UPGRADED` | `Force niveau 8 · −2 points` |
| Error (`INSUFFICIENT_GOLD`…) | `danger`: `Pas assez d'Or : il manque 120 Or.` |

### 5.7 Modals and sheets

- Desktop: centered dialog, max 560 px wide, `surface-raised`, `radius-lg`, `elevation.3`, `overlay` scrim.
- Mobile: a **bottom sheet**, full width, up to 90 % of the height, a drag handle, and the primary button sticky at the bottom above the safe area.
- `role="dialog"`, `aria-modal="true"`, labelled by its title; focus goes to the first field; focus is trapped; `Esc` and the close button close it; focus returns to the opener. Destructive confirmations put the focus on "Annuler".
- Forms: labels above the fields (never placeholder-only), 16 px inputs, errors under the field in `danger` with an icon and `aria-describedby`.

### 5.8 Empty states

Centered in the section: a 48 px Lucide icon in `text-muted` inside a 96 px `surface-sunken` circle, a title (`lg`), one sentence of help, one primary button. Examples:

| Screen | Title | Help | Button |
|---|---|---|---|
| Habitudes | Aucune habitude pour l'instant | Une habitude rapporte de l'EXP et de l'Or chaque jour où vous la validez. | Créer une habitude |
| Tâches (column) | Rien ici | Glissez une tâche ou utilisez « Déplacer vers… ». | (none) |
| Boutique | La boutique est vide | Ajoutez des objets à acheter avec votre Or. | Ajouter un objet |
| Notifications | Tout est lu | Vos gains et vos montées de niveau apparaîtront ici. | (none) |
| Historique | Aucune transaction | Validez une habitude pour gagner vos premiers points. | Aller aux habitudes |

### 5.9 Other components

- **Gold amount**: coin icon (`coins`, `gold-fill`) + number in `gold`, `tabular-nums`. Negative: `danger`.
- **Streak flame**: `flame` icon + number in `flame`. 0 = grey icon, no number, tooltip "Pas de série en cours".
- **Area dot**: 10 px circle in `barColor` + the area name in `text`.
- **Segmented control** (Tableau / Liste, filters): `surface-sunken` track, the selected segment `surface-raised` + `elevation.1`, `aria-pressed` or a radio group.
- **Stat attribute row**: name, level `0-100` as a bar of 100 (colour from `StatAttribute.color`), upgrade cost, an "Améliorer" button.
- **Skeletons** while loading: `surface-sunken` blocks with no shimmer when reduced motion is on.

## 6. Iconography

- Set: **Lucide** (https://lucide.dev), licence **ISC** (Feather-derived parts under MIT). Use the `lucide-react` npm package: icons are tree-shaken and bundled into the app, so there is no CDN. Stroke 2 px (1.75 px at 24 px), `currentColor`.
- Sizes: 16 (inline in text), 20 (buttons, navigation), 24 (headers), 48 (empty states).
- Decorative icons get `aria-hidden="true"`. Icon-only buttons have an `aria-label`.

| Concept | Icon | Concept | Icon |
|---|---|---|---|
| Tableau de bord | `layout-dashboard` | EXP | `sparkles` |
| Domaines de vie | `orbit` | Or | `coins` |
| Habitudes | `repeat` | Série (streak) | `flame` |
| Tâches | `square-check-big` | Niveau | `chevrons-up` |
| Quêtes | `scroll-text` | Rang | `shield` |
| Compétences | `graduation-cap` | Point de stat | `diamond` |
| Boutique | `store` | Verrouillé | `lock` |
| Récompenses | `gift` | Code promo | `ticket` |
| Statistiques | `chart-column` | Connexion quotidienne | `calendar-check` |
| Historique | `history` | Annuler (undo) | `undo-2` |
| Notifications | `bell` | Menu "…" | `ellipsis` |
| Paramètres | `settings` | Thème | `palette` |
| Scène 3D | `box` | Déconnexion | `log-out` |

Rank tier icons (5 visual tiers, same split as the avatar in 3d-direction.md): `sprout` (1-2), `sword` (3-4), `shield-half` (5-6), `swords` (7-8), `crown` (9-10).

## 7. Motion and celebrations

- Durations and easings in `shared.motion`. UI transitions use `duration-base`. Celebrations (level-up, rank-up) use `duration-celebrate`.
- `prefers-reduced-motion: reduce` **or** the setting "Animations réduites" removes floats, flashes, particles and the 3D camera moves. Numbers change instantly and toasts still appear.
- Never flash more than 3 times per second.

## 8. Accessibility checklist (for Frontend and QA)

- [ ] Text contrast ≥ 4.5:1, UI ≥ 3:1: guaranteed by the tokens above, as long as components use the documented pairs.
- [ ] Visible keyboard focus on every control (`focus-ring`, 2 px outline, 2 px offset).
- [ ] Logical tab order. A "Aller au contenu" skip link is the first focusable element.
- [ ] Every action has a keyboard path: the task board has a "Déplacer vers…" menu in addition to drag-and-drop.
- [ ] Information is never conveyed by colour alone: difficulty and stage have labels, locked items have a lock icon and a reason.
- [ ] Touch targets ≥ 44 × 44 px. Body text ≥ 16 px. Zoom up to 200 % without horizontal scroll at 320 px wide.
- [ ] `lang="fr"` on `<html>`.
- [ ] The 3D canvas is decorative: `aria-hidden="true"` plus a text summary in the page (the 2D fallback content is always in the DOM for screen readers).
