# MVP screens: low-fi wireframes

- Ticket: ROM-192 (M1). For: Frontend (M2 screens, M3 scene). Components and tokens: [design-system.md](design-system.md).
- Wireframes are text, low-fi: they fix **layout, content, order and states**, not pixels. Desktop frames are drawn about 1280 px wide; mobile frames are about 360 px wide.
- All copy is in French, as it will appear in the UI (proposals for `apps/web/src/i18n/fr.ts`). Engine names and fields are in English.
- Legend: `[Bouton]` primary button, `(Bouton)` secondary, `‹lien›` ghost/link, `[…]` overflow menu, `▓▓▓░░` progress bar, `●` area colour dot, `◆` stat point, `🔒` locked, `⟳` loading. The flame/coin glyphs stand for the Lucide icons listed in design-system.md §6.
- **Data** lines name what each screen reads and which action it calls. Fields follow the engine specification §10. ⚠️ **New backend need** marks anything not yet in the spec.

Contents: [0 Shell](#0-app-shell) · [1 Setup/Connexion](#1-setup-and-login) · [2 Tableau de bord](#2-tableau-de-bord-dashboard) · [3 Domaines de vie](#3-domaines-de-vie-life-areas) · [4 Habitudes](#4-habitudes-habits) · [5 Tâches](#5-tâches-tasks) · [6 Quêtes](#6-quêtes-quests) · [7 Compétences](#7-compétences-skills) · [8 Boutique et Récompenses](#8-boutique-et-récompenses-marketplace-and-custom-rewards) · [9 Statistiques](#9-statistiques-stats) · [10 Notifications](#10-notifications) · [11 Historique](#11-historique-transactions) · [12 Paramètres](#12-paramètres-settings) · [13 Forms](#13-create-and-edit-forms) · [Summary](#summary-for-estimation)

---

## 0. App shell

Every screen after login sits in this shell. The player mini-status (level, EXP, Gold, streak) is always visible.

**Desktop**

```
┌──────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ ◇ Gamified Life      │  Tableau de bord                 Niv. 24 ▓▓▓▓▓▓░░░░ 56 %  ● 1 840 Or  🔥 12  🔔3 │
│                      ├──────────────────────────────────────────────────────────────────────────┤
│ ▣ Tableau de bord    │                                                                          │
│ ◎ Domaines de vie    │                                                                          │
│ ↻ Habitudes          │                          (page content,                                  │
│ ☑ Tâches             │                           max 1200 px, centered)                         │
│ ✎ Quêtes             │                                                                          │
│ 🎓 Compétences        │                                                                          │
│ ───────────          │                                                                          │
│ ⌂ Boutique           │                                                                          │
│ 🎁 Récompenses        │                                                                          │
│ ───────────          │                                                                          │
│ ▥ Statistiques  ◆ 4  │                                                                          │
│ ⟲ Historique         │                                                                          │
│                      │                                                                          │
│ ⚙ Paramètres         │                                                                          │
│ « Réduire            │                                                                          │
└──────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

- Sidebar 248 px, collapsible to a 72 px icon rail (icons + tooltips). Current page: `accent-soft` background + `accent-text`, `aria-current="page"`.
- "Statistiques" shows a `◆ 4` badge when the stat point wallet is above 0 (unspent points).
- Top bar: clicking the level opens the dashboard, Gold opens the Boutique, 🔔 opens the notification panel (§10), with an unread count.

**Mobile**

```
┌────────────────────────────────────┐
│ Tableau de bord     ● 1 840  🔔3   │  top bar 56 px, sticky
│ Niv. 24 ▓▓▓▓▓▓░░░░        🔥 12   │  mini-status row (32 px), hides on scroll down
├────────────────────────────────────┤
│                                    │
│            (page content)          │
│                                    │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │  bottom nav 64 px + safe area
│Accueil Habit.  Tâches Boutique Plus│
└────────────────────────────────────┘
```

- Bottom-nav labels: `Accueil`, `Habitudes`, `Tâches`, `Boutique`, `Plus`. If "Habitudes" does not fit at 360 px with the chosen font, the label uses 12 px; it is never cut. "Plus" opens a sheet listing the other pages (with the `◆` badge for Statistiques).
- Primary "create" action on list pages: a floating `+` button (56 px) above the bottom nav, bottom right, `aria-label="Créer une habitude"` (etc.).

**Data**: `Avatar` (totalExp → `levelFromExp`, gold, statPoints, loginStreak with the "today or yesterday" rule), unread `Notification` count. One query in the `(app)` layout, revalidated by every action.

---

## 1. Setup and login

`/setup` is shown only while no `User` exists (ADR D5). `/login` afterwards.

**Desktop** (centered card, 440 px, the theme background with a soft scene image or gradient)

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                      │
│                       ┌──────────────────────────────────────────┐                   │
│                       │  ◇ Gamified Life                         │                   │
│                       │                                          │                   │
│                       │  Bienvenue, aventurier                   │   <- /setup       │
│                       │  Créez le compte qui protège votre       │                   │
│                       │  progression. Il n'y a qu'un compte.     │                   │
│                       │                                          │                   │
│                       │  Nom d'utilisateur                       │                   │
│                       │  [______________________________]        │                   │
│                       │  Mot de passe                            │                   │
│                       │  [______________________________] 👁      │                   │
│                       │  10 caractères minimum                   │                   │
│                       │  Confirmer le mot de passe               │                   │
│                       │  [______________________________] 👁      │                   │
│                       │                                          │                   │
│                       │  [        Créer mon compte          ]    │                   │
│                       └──────────────────────────────────────────┘                   │
│                                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

Login variant (same card): title `Connexion`, fields `Nom d'utilisateur` and `Mot de passe`, button `[Se connecter]`, help line `Mot de passe oublié ? Voir le README : redémarrer avec RESET_AUTH=true.` in `text-muted`.

**Mobile**

```
┌────────────────────────────────────┐
│ ◇ Gamified Life                    │
│                                    │
│ Connexion                          │
│                                    │
│ Nom d'utilisateur                  │
│ [______________________________]   │
│ Mot de passe                       │
│ [__________________________] 👁    │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ ⚠ Identifiants incorrects.     │ │  danger-soft banner, role="alert"
│ └────────────────────────────────┘ │
│ [         Se connecter           ] │
│                                    │
│ Mot de passe oublié ? Voir le      │
│ README (RESET_AUTH=true).          │
└────────────────────────────────────┘
```

- States: field errors under each field (`Au moins 10 caractères.`, `Les mots de passe ne correspondent pas.`); wrong credentials (banner above); rate limit (`Trop de tentatives. Réessayez dans 15 minutes.`); button loading.
- `autocomplete="username"` / `new-password` / `current-password`. Show/hide password toggle with `aria-pressed`.
- After setup: go to the dashboard with a first-run empty state (§2, "first run").

**Data**: setup/login/logout server actions (ADR D5). No new needs.

---

## 2. Tableau de bord (Dashboard)

The home screen. It shows the player card, the 3D scene (M3) or its 2D fallback, the daily check-in, the Life Areas summary and what to do today.

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Tableau de bord                                                    mer. 9 déc.            │
├──────────────────────────────────┬───────────────────────────────────────────────────────┤
│ ┌ PLAYER CARD ─────────────────┐ │ ┌ SCENE 3D (M3) / 2D FALLBACK ──────────────────────┐ │
│ │ (avatar)  Alexis              │ │ │                                                   │ │
│ │  tier 5   🛡 Vétéran · rang 5   │ │ │        ◆ Santé 18      ◆ Carrière 21              │ │
│ │                               │ │ │                 \   (avatar)  /                   │ │
│ │ Niveau 24                     │ │ │     ◆ Finances 12 ────●───── ◆ Relations 9        │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░          │ │ │                  /         \                      │ │
│ │ 1 646 / 2 939 EXP             │ │ │            ◆ Esprit 15                            │ │
│ │ Prochain rang : Élite         │ │ │                                    (⛶) (2D/3D)    │ │
│ │ au niveau 30                  │ │ └───────────────────────────────────────────────────┘ │
│ │                               │ │  height 360 px, the canvas is aria-hidden            │
│ │ ● 1 840 Or   ◆ 4 points       │ │                                                       │
│ │ 🔥 Série : 12 jours · +100 %  │ │                                                       │
│ │                               │ │                                                       │
│ │ [ Bonus du jour · +40 EXP     │ │                                                       │
│ │           · +20 Or          ] │ │                                                       │
│ └───────────────────────────────┘ │                                                       │
├──────────────────────────────────┴───────────────────────────────────────────────────────┤
│ Domaines de vie                                                          ‹Tout voir›     │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌───┐│
│ │● Santé    Niv. 18│ │● Carrière Niv. 21│ │● Finances Niv. 12│ │● Relations Niv. 9│ │● E││
│ │▓▓▓▓▓░░░░ 61 %    │ │▓▓░░░░░░░ 22 %    │ │▓▓▓▓▓▓▓░░ 80 %    │ │▓░░░░░░░░ 9 %     │ │▓▓ ││
│ │+120 EXP aujourd'h│ │+0 aujourd'hui    │ │+50 aujourd'hui   │ │                  │ │   ││
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘ └───┘│
├─────────────────────────────────────────────┬────────────────────────────────────────────┤
│ Habitudes du jour               3 / 5 faites│ Tâches à faire                 ‹Voir tout› │
│ ┌─────────────────────────────────────────┐ │ ┌────────────────────────────────────────┐ │
│ │ ☐ Méditer 10 min  ●Esprit  Normal 🔥12  │ │ │ ☐ Déclarer les impôts  Difficile       │ │
│ │                       [Valider · +75]   │ │ │   ●Finances · En retard de 2 jours     │ │
│ │ ☑ Courir 5 km  ●Santé  Difficile 🔥4    │ │ │ ☐ Préparer la réunion  Focus           │ │
│ │                       ‹Annuler›         │ │ │   ●Carrière · Aujourd'hui              │ │
│ │ ☐ Lire 20 pages ●Esprit  Facile 🔥0     │ │ │ ☐ Appeler mamie  Facile · Demain       │ │
│ │                       [Valider · +25]   │ │ └────────────────────────────────────────┘ │
│ └─────────────────────────────────────────┘ │ Quête en cours : Courir un semi ▓▓▓░ 3/8  │
└─────────────────────────────────────────────┴────────────────────────────────────────────┘
```

**Mobile**

```
┌────────────────────────────────────┐
│ Tableau de bord     ● 1 840  🔔3   │
├────────────────────────────────────┤
│ ┌ SCENE (M3) / 2D FALLBACK ──────┐ │  220 px; hidden when "Scène 3D :
│ │   ◆     (avatar)     ◆          │ │  désactivée" -> 2D fallback card
│ │      ◆            ◆      (2D)   │ │
│ └────────────────────────────────┘ │
│ ┌ PLAYER CARD ───────────────────┐ │
│ │ (av) Alexis                    │ │
│ │      🛡 Vétéran · Niveau 24      │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░           │ │
│ │ 1 646 / 2 939 EXP              │ │
│ │ ● 1 840 Or  ◆ 4  🔥 12 j       │ │
│ │ [ Bonus du jour · +40 EXP ·   ]│ │
│ │ [            +20 Or           ]│ │
│ └────────────────────────────────┘ │
│ Habitudes du jour       3 / 5      │
│ ┌────────────────────────────────┐ │
│ │ Méditer 10 min       [Valider] │ │
│ │ ●Esprit Normal 🔥12  +75 EXP   │ │
│ ├────────────────────────────────┤ │
│ │ ✓ Courir 5 km        ‹Annuler› │ │
│ └────────────────────────────────┘ │
│ Domaines de vie        ‹Tout voir› │
│ ┌───────────┐┌───────────┐┌──      │  horizontal scroll (snap), cards 160 px
│ │●Santé N.18││●Carr. N.21││●Fi     │
│ │▓▓▓▓▓░ 61% ││▓▓░░░░ 22% ││▓▓      │
│ └───────────┘└───────────┘└──      │
│ Tâches à faire         ‹Voir tout› │
│ ☐ Déclarer les impôts · En retard  │
│ ☐ Préparer la réunion · Aujourd'hui│
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

**Check-in button states**

| State | Look |
|---|---|
| Available | Primary, `Bonus du jour · +40 EXP · +20 Or` (the amounts already include the streak bonus the claim will give) |
| Claimed today | Secondary, disabled-looking but readable: `✓ Bonus récupéré · revenez demain` |
| Streak at risk (claimed yesterday, not today, after 18:00 game time) | Primary + `warning` line: `Votre série de 12 jours se termine ce soir.` |
| Loading | spinner, same width |

**Other states**

- **First run** (no area, no habit): the player card is shown at level 1 "Novice", and instead of the lists a checklist card: `Bien démarrer` → `1. Créer un domaine de vie`, `2. Créer une habitude`, `3. Récupérer votre bonus du jour`. Each line is a link and is ticked when done.
- **Level-up / rank-up**: the player card gets `elevation.glow` for 3 s and the toast fires (design-system §5.6). The scene plays its effect (3d-direction.md §5).
- Scene loading: a `surface-sunken` block with a soft pulse (none with reduced motion). WebGL missing → the 2D fallback renders directly, no error.

**2D fallback** (same data as the scene, M2 builds it, M3 swaps in the canvas): the avatar tier illustration (static SVG per tier, see 3d-direction.md §3) in the centre, and around it one ring gauge per Life Area (ring = EXP progress in `barColor`, the level number inside, the name under it). Gold and streak are drawn as icons with counters.

**Data**:
- `Avatar` + `levelFromExp` + `rankForLevel` + next `Rank` (name and `minLevel`), `gold`, `statPoints`, `loginStreak`, `lastLoginDay`.
- Login preview: `loginReward()` for the streak the claim **would** reach (so the button can show the amounts). ⚠️ **New backend need (small)**: a read helper `previewLoginReward()` (or compute it in the page from `loginStreak` and the config).
- Life Areas: `LifeArea` + `levelFromExp(areaExp, areaCurve)`, plus "EXP today" per area. ⚠️ **New backend need (small)**: a sum of `Transaction.exp` per `lifeAreaId` for the current `gameDay` (one grouped query).
- Today's habits: non-archived `Habit` with `streak`, `lastDoneDay`, and whether they are done today (`HabitLog` for today) + the reward preview (`habitReward` with the next streak).
- Tasks: `Task` not `COMPLETED`, ordered by `due` (overdue first), limit 5. Active quest: the `ADVANCING` quest with the nearest `deadline` + progress.
- Streak-at-risk hint: needs the current game time. ⚠️ Optional, can be cut from M2.
- Actions: `claimLogin`, `executeHabit`, `undoHabit`.

---

## 3. Domaines de vie (Life Areas)

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Domaines de vie                                          (Réorganiser)  [+ Nouveau domaine]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌───────────────────────────────────────────┐ ┌───────────────────────────────────────────┐│
│ │ ● Santé                         Niv. 18 […]│ │ ● Carrière                       Niv. 21 […]││
│ │ « Garder un corps qui me porte loin »      │ │ « Construire un travail dont je suis fier »││
│ │ ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░  466 / 764 EXP        │ │ ▓▓▓▓░░░░░░░░░░░░░░░░  212 / 962 EXP        ││
│ │ Total 5 588 EXP · 541 Or gagnés            │ │ Total 7 820 EXP · 768 Or gagnés            ││
│ │ 4 habitudes · 6 tâches · 1 quête           │ │ 1 habitude · 11 tâches · 2 quêtes          ││
│ └───────────────────────────────────────────┘ └───────────────────────────────────────────┘│
│ ┌───────────────────────────────────────────┐ ┌───────────────────────────────────────────┐│
│ │ ● Finances                      Niv. 12 […]│ │ ● Relations                       Niv. 9 […]││
│ │ ...                                        │ │ ...                                        ││
│ └───────────────────────────────────────────┘ └───────────────────────────────────────────┘│
│ ‹Domaines archivés (1)›                                                                   │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- Clicking a card opens the **area detail** (same page, desktop: right-side panel 480 px; mobile: full screen): header (colour, name, purpose, level, bar), totals, `EXP manuelle` field (§13), and tabs `Habitudes · Tâches · Quêtes · Compétences` listing the linked items, plus the last 10 transactions of the area.
- `[…]` menu: Modifier, Archiver, Monter / Descendre (the keyboard alternative to "Réorganiser").
- Réorganiser: drag handles appear; also keyboard: focus a card, `Espace` to pick it up, arrows, `Espace` to drop (announced through `aria-live`).

**Mobile**

```
┌────────────────────────────────────┐
│ Domaines de vie           ● 1 840  │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │ ● Santé            Niv. 18 […] │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░           │ │
│ │ 466 / 764 EXP · 541 Or         │ │
│ │ 4 habitudes · 6 tâches         │ │
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ ● Carrière         Niv. 21 […] │ │
│ │ ▓▓▓▓░░░░░░░░░░░░░░░░           │ │
│ │ 212 / 962 EXP · 768 Or         │ │
│ └────────────────────────────────┘ │
│                               (+)  │  FAB "Nouveau domaine"
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

- Empty state: icon `orbit`, `Aucun domaine de vie`, `Un domaine regroupe vos habitudes, tâches et quêtes (Santé, Carrière…). Il monte de niveau avec vous.`, `[Créer un domaine]`. Optional: `‹Utiliser les domaines suggérés›` creates Santé, Carrière, Finances, Relations, Esprit (⚠️ needs a small "create suggested areas" action, or the seed can do it; CTO to decide).

**Data**: `LifeArea` (name, purpose, barColor, icon, manualExp, sortOrder, archived, totalExp, totalGold) + `levelFromExp(areaCurve)`; counts of linked habits/tasks/quests/skills (grouped counts); area transactions (detail). Actions: create, update, archive, reorder (`sortOrder`), set manual EXP.

---

## 4. Habitudes (Habits)

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Habitudes                    [Toutes ▾ domaine] [À faire | Faites | Toutes]  [+ Nouvelle habitude]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ Aujourd'hui · 3 sur 5 faites ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░                                         │
│ ┌──────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ ↻ Méditer 10 min                ● Esprit   (○ Normal)   🔥 12 j · +50 %              │ │
│ │                                                       +75 EXP · +8 Or  [ Valider ] […]│ │
│ ├──────────────────────────────────────────────────────────────────────────────────────┤ │
│ │ ✓ Courir 5 km                   ● Santé    (🔥 Difficile) 🔥 4 j · +15 %   Fait ✓     │ │
│ │                                                            +86 EXP · +9 Or ‹Annuler›  │ │
│ ├──────────────────────────────────────────────────────────────────────────────────────┤ │
│ │ ↻ Boire 2 L d'eau   ⟲ répétable ● Santé    (🪶 Facile)    🔥 30 j · +50 %             │ │
│ │   2 fois aujourd'hui                                    +38 EXP · +4 Or  [ Valider ] […]│ │
│ ├──────────────────────────────────────────────────────────────────────────────────────┤ │
│ │ ↻ Faire le point budget         ● Finances (👑 Mode Dieu) 🔥 0                         │ │
│ │                                                      +125 EXP · +13 Or [ Valider ] […]│ │
│ └──────────────────────────────────────────────────────────────────────────────────────┘ │
│ ‹Habitudes archivées (2)›                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

**Mobile**

```
┌────────────────────────────────────┐
│ Habitudes                 ● 1 840  │
├────────────────────────────────────┤
│ [À faire | Faites | Toutes]  (⚲ ▾) │  filter sheet: domaine, difficulté
│ 3 sur 5 faites ▓▓▓▓▓▓▓▓▓▓░░░░░     │
│ ┌────────────────────────────────┐ │
│ │ Méditer 10 min             […] │ │
│ │ ●Esprit · Normal · 🔥 12 j     │ │
│ │ [ Valider · +75 EXP · +8 Or  ] │ │  full-width primary
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ ✓ Courir 5 km              […] │ │
│ │ ●Santé · Difficile · 🔥 4 j    │ │
│ │ Fait · +86 EXP      ‹Annuler›  │ │
│ └────────────────────────────────┘ │
│                               (+)  │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

- States: to do (primary `Valider`), done today (non-repeatable: check, muted title, `‹Annuler›`), repeatable (button stays, counter `2 fois aujourd'hui`, the undo removes the last one), archived (only in the archived list, `Restaurer`), error `ALREADY_DONE_TODAY` (toast, the card refreshes).
- The amount shown is the **preview** for the next execution, including the streak bonus it will reach.
- `[…]`: Modifier, Voir l'historique (filters §11 on this habit), Archiver, Supprimer.
- Sort: not done first, then by area order.

**Data**: `Habit` (+ area, difficulty, repeatable, streak, lastDoneDay, archived), today's `HabitLog` count per habit, reward preview (`habitReward` + `streakBonusPct` with the next streak). Actions: `executeHabit`, `undoHabit`, create/update/archive/delete.

---

## 5. Tâches (Tasks)

Two views of the same data: **Tableau** (board by stage, default on desktop) and **Liste** (default on mobile). The choice is remembered (⚠️ small `Setting` key `tasks.view`, or local storage).

**Desktop: board**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Tâches        [Tableau | Liste]  [Domaine ▾] [Difficulté ▾] [Échéance ▾]  [+ Nouvelle tâche]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ○ Capture  4        ○ En attente  3        ○ En cours  2          ○ Terminée  12  ‹Masquer›│
│ ┌────────────────┐  ┌────────────────┐     ┌────────────────┐     ┌────────────────┐       │
│ │ Acheter un     │  │ Déclarer les   │     │ Préparer la    │     │ ✓ Réserver le  │       │
│ │ tapis de yoga  │  │ impôts         │     │ réunion        │     │ train          │       │
│ │ ●Santé (Facile)│  │ ●Finances      │     │ ●Carrière      │     │ +100 EXP       │       │
│ │                │  │ (Difficile)    │     │ (Focus)        │     │ hier           │       │
│ │ +50 EXP        │  │ ⚠ En retard 2 j│     │ Aujourd'hui    │     └────────────────┘       │
│ │           […]  │  │ ☑ 1/3          │     │ ✎ Quête : Promo│                              │
│ └────────────────┘  │ +150 EXP  […]  │     │ +200 EXP       │                              │
│ ┌────────────────┐  └────────────────┘     │ [Terminer] […] │                              │
│ │ ...            │                         └────────────────┘                              │
│ └────────────────┘                                                                         │
│ (+ Ajouter)         (+ Ajouter)            (+ Ajouter)                                     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- Columns 1-3 have a quick-add field at the bottom (title + Entrée creates a task in that stage).
- Moving a card: drag-and-drop **or** `[…]` → `Déplacer vers…` (Capture / En attente / En cours / Terminée). Moving into "Terminée" completes the task (reward toast). Moving out of "Terminée" reopens it and shows a confirmation: `Rouvrir cette tâche retire +200 EXP et +20 Or.` `[Rouvrir]` `(Annuler)`.
- Only cards in "En cours" show the `[Terminer]` button; the others complete through the menu or a drag.
- "Terminée" column: last 7 days only, `‹Voir tout›` opens the list filtered on completed.

**Desktop: list**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Tâches        [Tableau | Liste]  [Domaine ▾] [Étape ▾] [Difficulté ▾]   [+ Nouvelle tâche]│
├────┬──────────────────────────────┬────────────┬────────────┬─────────────┬──────────┬────┤
│ ☐  │ Titre                       ▲│ Domaine    │ Étape      │ Difficulté  │ Échéance │ EXP│
├────┼──────────────────────────────┼────────────┼────────────┼─────────────┼──────────┼────┤
│ ☐  │ Déclarer les impôts  ☑ 1/3   │ ●Finances  │ ○En attente│ Difficile   │ ⚠ 7 déc. │ 150│
│ ☐  │ Préparer la réunion          │ ●Carrière  │ ○En cours  │ Focus       │ Aujourd'h│ 200│
│ ☐  │ Acheter un tapis de yoga     │ ●Santé     │ ○Capture   │ Facile      │ -        │  50│
│ ☑  │ Réserver le train            │ ●Relations │ ○Terminée  │ Moyen       │ 8 déc.   │ 100│
└────┴──────────────────────────────┴────────────┴────────────┴─────────────┴──────────┴────┘
```

- The checkbox completes the task (or reopens it, with the same confirmation). Clicking a row opens the **task detail panel** (right panel 480 px / mobile full screen): title, notes, stage chip selector, difficulty, EXP, due date, area, quest, skill, "Récompense visée" (custom reward link, informational), sub-task checklist (`☑ 1/3`, no reward), the reward preview, `[Terminer · +150 EXP · +15 Or]`.

**Mobile: list (default)**

```
┌────────────────────────────────────┐
│ Tâches                    ● 1 840  │
├────────────────────────────────────┤
│ [Liste | Tableau]           (⚲ ▾)  │
│ [Capture 4][En attente 3][En cours │  stage chips, horizontal scroll,
│  2][Terminée]                      │  act as a filter (multi-select)
│ En retard                          │
│ ┌────────────────────────────────┐ │
│ │ ☐ Déclarer les impôts      […] │ │
│ │ ●Finances · Difficile · ☑ 1/3  │ │
│ │ ⚠ En retard de 2 jours · +150  │ │
│ └────────────────────────────────┘ │
│ Aujourd'hui                        │
│ ┌────────────────────────────────┐ │
│ │ ☐ Préparer la réunion      […] │ │
│ │ ●Carrière · Focus · En cours   │ │
│ │ +200 EXP · +20 Or              │ │
│ └────────────────────────────────┘ │
│ Sans échéance                      │
│ ...                           (+)  │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

- Grouped by due date: En retard, Aujourd'hui, Demain, Cette semaine, Plus tard, Sans échéance.
- The checkbox target is the full 44 px left column.
- **Mobile board**: one column per screen, horizontal swipe with snap, a tab row of stages at the top (`Capture · En attente · En cours · Terminée`). Moving a card uses `[…] → Déplacer vers…` (no drag on mobile).
- Empty board column: `Rien ici` + hint (design-system §5.8).

**Data**: `Task` (+ SubTask counts, area, quest, skill, customReward), filters on area/stage/difficulty/due. Reward preview `taskReward`. Actions: create (quick add), update, move stage (complete/reopen), toggle sub-task, delete. Grouping by due date uses the game day.

---

## 6. Quêtes (Quests)

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Quêtes                  [En cours | Planifiées | Capture | Terminées]     [+ Nouvelle quête]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌───────────────────────────────────────────┐ ┌───────────────────────────────────────────┐│
│ │ ✎ Courir un semi-marathon            […]  │ │ ✎ Obtenir la promotion                […]  ││
│ │ ●Santé  (🔥 Difficile)  ○ En cours         │ │ ●Carrière (👑 Mode Dieu) ○ En cours        ││
│ │ Finir les 21 km sous 2 h.                 │ │ ...                                        ││
│ │ Progression ▓▓▓▓▓▓░░░░░░░░ 3 / 8 tâches   │ │ Progression ▓▓░░░░░░░░░░░░ 1 / 6 tâches   ││
│ │ 📅 Échéance : 12 avr. 2027 (dans 124 j)    │ │ 📅 Échéance : dépassée de 3 jours ⚠        ││
│ │ Récompense : +750 EXP · +75 Or · ◆ 8      │ │ Récompense : +1 250 EXP · +125 Or · ◆ 12  ││
│ │              [ Terminer la quête ]        │ │              [ Terminer la quête ]        ││
│ └───────────────────────────────────────────┘ └───────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- A quest can be completed at any progress (engine §7). If progress < 100 %, the button asks: `3 tâches sur 8 sont terminées. Terminer la quête quand même ?`.
- Clicking a quest opens the **quest detail**: description, stage selector, deadline, difficulty, EXP, area, the linked tasks (checklist that completes tasks, with their own rewards), `(+ Ajouter une tâche)` (creates a task linked to the quest), reward preview.
- Completed quest card: `stage-completed` chip, `Terminée le 2 déc.`, ghost `‹Rouvrir›` (with the reversal confirmation).

**Mobile**

```
┌────────────────────────────────────┐
│ Quêtes                    ● 1 840  │
├────────────────────────────────────┤
│ [En cours|Planifiées|Capture|Term.]│  scrollable segmented control,
│ ┌────────────────────────────────┐ │  full labels, scroll if needed
│ │ Courir un semi-marathon    […] │ │
│ │ ●Santé · Difficile             │ │
│ │ ▓▓▓▓▓▓░░░░░░░░ 3 / 8 tâches    │ │
│ │ 📅 12 avr. 2027 · dans 124 j    │ │
│ │ +750 EXP · +75 Or · ◆ 8        │ │
│ │ [     Terminer la quête      ] │ │
│ └────────────────────────────────┘ │
│                               (+)  │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

(On mobile the segment label "Terminées" is written in full; the control scrolls horizontally if the four labels do not fit.)

- Empty state: `Aucune quête`, `Une quête est un grand objectif découpé en tâches. Elle rapporte beaucoup d'EXP quand vous la terminez.`, `[Créer une quête]`.

**Data**: `Quest` + progress (count of linked `Task` completed / total), area, deadline; reward preview `questReward`. Actions: create, update, change stage, complete (`COMPLETED`), reopen, link/create tasks.

---

## 7. Compétences (Skills)

Same structure as Quêtes (engine: same model, `skillExp`, "Master"). Visual differences: icon `graduation-cap`, the main button is `[Maîtriser]`, the completed state is `Maîtrisée` with a medal, and the tab labels are `En cours | Planifiées | Capture | Maîtrisées`.

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Compétences            [En cours | Planifiées | Capture | Maîtrisées]  [+ Nouvelle compétence]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌───────────────────────────────────────────┐ ┌───────────────────────────────────────────┐│
│ │ 🎓 Parler espagnol (B1)               […]  │ │ 🎓 Jouer « Clair de lune » au piano   […]  ││
│ │ ●Esprit (○ Normal) ○ En cours              │ │ ●Esprit (🔥 Difficile) ○ En cours          ││
│ │ Apprentissage ▓▓▓▓▓▓▓▓░░░░░ 5 / 8 tâches  │ │ Apprentissage ▓▓░░░░░░░░░░░ 1 / 5 tâches  ││
│ │ Récompense : +1 000 EXP · +100 Or · ◆ 10  │ │ Récompense : +1 500 EXP · +150 Or · ◆ 15  ││
│ │                     [ Maîtriser ]         │ │                     [ Maîtriser ]         ││
│ └───────────────────────────────────────────┘ └───────────────────────────────────────────┘│
│ Maîtrisées récemment : 🏅 Cuisiner sans recette (14 nov.)                                   │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

**Mobile**

```
┌────────────────────────────────────┐
│ Compétences               ● 1 840  │
├────────────────────────────────────┤
│ [En cours|Planifiées|Capture|Maît.]│  (full labels, scrolls)
│ ┌────────────────────────────────┐ │
│ │ Parler espagnol (B1)       […] │ │
│ │ ●Esprit · Normal               │ │
│ │ ▓▓▓▓▓▓▓▓░░░░░ 5 / 8 tâches     │ │
│ │ +1 000 EXP · +100 Or · ◆ 10    │ │
│ │ [         Maîtriser          ] │ │
│ └────────────────────────────────┘ │
│                               (+)  │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

- Mastering a skill is a big moment (+1 000 EXP by default): confirmation dialog `Maîtriser « Parler espagnol (B1) » ? +1 000 EXP · +100 Or · ◆ 10`, then a large toast and, in M3, the level-up effect if it triggers one.

**Data**: `Skill` (same as Quest + `masteredAt`), linked task progress (⚠️ check: the spec gives Task a `skillId`, so progress = linked tasks; OK), reward preview `skillReward`. Actions: create, update, change stage, master, reopen.

---

## 8. Boutique et Récompenses (Marketplace and Custom Rewards)

Two pages that share one layout: **Boutique** (`MarketItem`, often one-off, may carry a discount code) and **Récompenses** (`CustomReward`, repeatable treats). A balance header sits on top of both.

**Desktop: Boutique**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Boutique                                     [Disponibles | Achetés | Tous]  [+ Ajouter un objet]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ Votre Or :  ● 1 840                                     ‹Voir les récompenses personnalisées›│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────┐│
│ │  [ icon / 3D stall ]  │ │  [ icon / 3D stall ]  │ │  [ 🔒 greyed stall  ]  │ │ [ ✓ ]     ││
│ │ Soirée cinéma         │ │ Jeu vidéo au choix    │ │ Week-end à la mer     │ │ Livre     ││
│ │ Une séance + popcorn  │ │ Jusqu'à 40 €          │ │                       │ │ audio     ││
│ │ ● 300 Or              │ │ ● 1 200 Or            │ │ 🔒 ● 5 000 Or          │ │ Acheté le ││
│ │                       │ │ 🎟 Code promo inclus   │ │ Il manque 3 160 Or    │ │ 2 déc.    ││
│ │ [ Acheter ]           │ │ [ Acheter ]           │ │ ▓▓▓▓▓░░░░░░░ 37 %      │ │ 🎟 Code : ││
│ │                       │ │                       │ │ (Acheter) disabled    │ │ LIVRE-7Q2 ││
│ └───────────────────────┘ └───────────────────────┘ └───────────────────────┘ │ (Copier)  ││
│  available                 available + code          unaffordable (locked)     │ purchased ││
│                                                                                 └───────────┘│
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

**Item states**

| State | When | Look |
|---|---|---|
| Disponible | `gold ≥ price`, not claimed | Normal card, `[Acheter]` primary, `elevation.glow` on hover |
| Trop cher (verrouillé) | `gold < price` | `locked-surface`, 🔒 icon, price in `locked`, `Il manque 3 160 Or`, a Gold progress bar (`gold-fill`) toward the price, button disabled with that reason as tooltip. In 3D: greyed stall. |
| Acheté | non-repeatable and `claimedAt` set | Check badge, `Acheté le 2 déc.`, the **discount code** in mono in a `surface-sunken` box with `(Copier)` (copies, toast `Code copié`) |
| Achat en cours | action pending | button spinner |

**Purchase flow** (dialog, mobile sheet):

```
┌ Acheter « Jeu vidéo au choix » ? ──────────┐
│ Prix : ● 1 200 Or                          │
│ Votre Or après l'achat : ● 640             │
│ Cet objet ne peut être acheté qu'une fois. │
│                (Annuler)  [ Acheter ]      │
└────────────────────────────────────────────┘
          ↓ success
┌ Achat réussi ! ────────────────────────────┐
│ 🎟 Votre code promo                         │
│ ┌────────────────────────────┐             │
│ │   JEU-4F8K-2026            │  (Copier)   │  JetBrains Mono, xl, selectable
│ └────────────────────────────┘             │
│ Retrouvez-le à tout moment dans « Achetés ».│
│                              [ Fermer ]    │
└────────────────────────────────────────────┘
```

The code is never in the page before the purchase (engine §7: sent to the client only after the purchase). A "Achetés" tab lists purchased items with their codes.

**Desktop: Récompenses** (same grid, differences only)

```
│ Récompenses personnalisées                         [+ Nouvelle récompense]               │
│ Votre Or :  ● 1 840                                                                       │
│ ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐            │
│ │ 🎁 Pause café dehors   │ │ 🎁 Épisode de série    │ │ 🎁 Restaurant         │            │
│ │ ● 50 Or               │ │ ● 120 Or              │ │ 🔒 ● 2 500 Or          │            │
│ │ Réclamée 14 fois      │ │ Réclamée 3 fois       │ │ Il manque 660 Or      │            │
│ │ [ Réclamer ]          │ │ [ Réclamer ]          │ │ (Réclamer) disabled   │            │
│ └───────────────────────┘ └───────────────────────┘ └───────────────────────┘            │
```

- Button `Réclamer` (repeatable by default). No discount code. "Réclamée 14 fois" = count of `REWARD` transactions for this reward (not reversed).
- Linked tasks: the reward detail lists `Tâches qui visent cette récompense` (informational link, engine §10).

**Mobile: Boutique**

```
┌────────────────────────────────────┐
│ Boutique                  🔔3      │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │ Votre Or         ● 1 840       │ │  sticky balance strip
│ └────────────────────────────────┘ │
│ [Boutique | Récompenses]           │  switch between the two pages
│ [Disponibles | Achetés | Tous]     │
│ ┌──────────────┐┌──────────────┐   │  2-column grid
│ │ [icon]       ││ [icon]       │   │
│ │ Soirée cinéma││ Jeu vidéo au │   │
│ │ ● 300 Or     ││ choix        │   │
│ │ [ Acheter ]  ││ ● 1 200 Or   │   │
│ └──────────────┘│ [ Acheter ]  │   │
│ ┌──────────────┐└──────────────┘   │
│ │ [🔒 greyed]   │                   │
│ │ Week-end à la│                   │
│ │ mer          │                   │
│ │ ● 5 000 Or   │                   │
│ │ Il manque    │                   │
│ │ 3 160 Or     │                   │
│ └──────────────┘                   │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

- M3 "3D Marketplace": on desktop, a `[Vue 3D | Grille]` toggle shows the stalls scene above the grid (3d-direction.md §6). The grid stays the accessible, keyboard path and the mobile default.
- Errors: `INSUFFICIENT_GOLD` (toast, should not happen because the button is disabled), `ALREADY_CLAIMED` (toast + refresh). Negative balance after a reversal: the balance shows `● −40` in `danger` with the help line `Votre solde est négatif : les achats sont bloqués.`
- Empty state: `La boutique est vide` (§5.8).

**Data**: `Avatar.gold`; `MarketItem` (name, description, price, repeatable, claimedAt; `discountCode` **only** for claimed items); `CustomReward` (name, description, price, repeatable, icon) + claim count (grouped `Transaction` count by `sourceId`, source `REWARD`, not reversed). Actions: `purchaseItem`, `claimReward`, create/update/delete for both.

---

## 9. Statistiques (Stats)

RPG attributes and the stat point wallet.

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Statistiques                                                                              │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌ Portefeuille ───────────────┐ ┌ Résumé ───────────────────────────────────────────────┐ │
│ │ ◆ 4 points de stat           │ │ Niveau 24 · Vétéran        Total : 28 410 EXP          │ │
│ │ à dépenser                   │ │ Or gagné : 3 120 · dépensé : 1 280                     │ │
│ │ Gagnés : 161 · dépensés : 157│ │ Plus longue série : 21 jours                          │ │
│ └──────────────────────────────┘ └───────────────────────────────────────────────────────┘ │
│ Attributs                                                                                 │
│ ┌──────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ Force          Niv. 12 ▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ /100  Coût ◆ 3 [Améliorer]│ │
│ │ Intelligence   Niv. 18 ▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ /100  Coût ◆ 4 [Améliorer]│ │
│ │ Sagesse        Niv.  9 ▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ /100  Coût ◆ 2 [Améliorer]│ │
│ │ Charisme       Niv.  4 ▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ /100  Coût ◆ 1 [Améliorer]│ │
│ │ Vitalité       Niv. 14 ▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ /100  Coût ◆ 3 [Améliorer]│ │
│ │ Discipline     Niv. 20 ▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░ /100  Coût ◆ 5 (Améliorer)│ │
│ │                                                       disabled: « Il manque 1 point » │ │
│ └──────────────────────────────────────────────────────────────────────────────────────┘ │
│ ‹Comment gagner des points ?› Habitude : 1 par jour · Tâche : 1 à 3 · Quête : 3 à 12 ·    │
│ Compétence : 5 à 25.                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- `Améliorer` is not reversible (engine §7), so the first upgrade of a session asks for confirmation `Améliorer Force (12 → 13) pour ◆ 3 ? Ce choix est définitif.` with a checkbox `Ne plus demander` (⚠️ small `Setting` key).
- Level 100: `Niv. 100 · Maximum` badge, no button.
- Optional (not in MVP scope unless the board asks): a radar chart of the 6 attributes. The bars are enough for M2.

**Mobile**

```
┌────────────────────────────────────┐
│ Statistiques              ● 1 840  │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │ ◆ 4 points à dépenser          │ │
│ │ Gagnés 161 · dépensés 157      │ │
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ Force                 Niv. 12  │ │
│ │ ▓▓▓▓▓▓░░░░░░░░░░░░░░░░░ /100   │ │
│ │ Coût ◆ 3        [ Améliorer ]  │ │
│ ├────────────────────────────────┤ │
│ │ Intelligence          Niv. 18  │ │
│ │ ▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░ /100   │ │
│ │ Coût ◆ 4        [ Améliorer ]  │ │
│ └────────────────────────────────┘ │
│ Résumé                             │
│ Niveau 24 · 28 410 EXP au total    │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

**Data**: stat point wallet (spec §5), earned (sum of `Transaction.statPoints`) and spent (sum of `StatTransaction.cost`); `StatAttribute` (name, description, color, level, sortOrder); `statUpgradeCost(level)`. Summary: totals from the ledger. ⚠️ **"Plus longue série"** (longest login streak ever) is not stored: either compute it from the Login transactions (`gameDay` list) or drop it. Action: `upgradeStat`.

---

## 10. Notifications

Desktop: a **panel** that drops down from the 🔔 (400 px wide, 70 % of the height), plus a full page `/notifications` (link at the bottom of the panel). Mobile: the full page.

**Desktop (panel)**

```
                                                    ┌ Notifications ──────── ‹Tout marquer lu› ┐
                                                    │ Aujourd'hui                              │
                                                    │ ● ⬆ Niveau 24 atteint !          10:42   │  unread = accent dot
                                                    │ ●  ✦ Courir 5 km                 10:41   │  + bold title
                                                    │      +86 EXP · +9 Or · ◆ 1 · Santé       │
                                                    │    🔥 Série de connexion : 12 jours 08:03 │
                                                    │    📅 Bonus du jour : +40 EXP · +20 Or   │
                                                    │ Hier                                     │
                                                    │    ⚠ Série perdue : Lire 20 pages (6 j)  │  warning
                                                    │    🛒 Acheté : Livre audio · −450 Or     │
                                                    │ ──────────────────────────────────────── │
                                                    │           ‹Voir toutes les notifications›│
                                                    └──────────────────────────────────────────┘
```

**Mobile (page)**

```
┌────────────────────────────────────┐
│ ← Notifications   ‹Tout marquer lu›│
├────────────────────────────────────┤
│ [Toutes | Non lues]                │
│ Aujourd'hui                        │
│ ┌────────────────────────────────┐ │
│ │● ⬆ Niveau 24 atteint !   10:42 │ │
│ ├────────────────────────────────┤ │
│ │● ✦ Courir 5 km           10:41 │ │
│ │  +86 EXP · +9 Or · ◆ 1         │ │
│ ├────────────────────────────────┤ │
│ │  🔥 Série de connexion : 12 j   │ │
│ └────────────────────────────────┘ │
│ Hier                               │
│ ...                                │
│        (Charger plus)              │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

- Icon and colour per `kind`: gain (`sparkles`, `exp`), level-up (`chevrons-up`, `accent-text`), rank-up (`shield`, `gold`), streak (`flame`, `flame`), streak lost (`flame` struck, `warning`), purchase (`store`, `gold`), stat upgrade (`diamond`), reversal (`undo-2`, `text-muted`).
- Opening the panel does **not** mark everything read; clicking a notification marks it read and goes to its source (habit, task, shop…) when there is one. "Tout marquer lu" marks all.
- Paginated by 30 (cursor), grouped by game day.
- Empty: `Tout est lu` (§5.8).

**Data**: `Notification` (kind, title, body, exp, gold, readAt, transactionId, createdAt), unread count. Link to the source via `transactionId → Transaction.source/sourceId`. Actions: mark one read, mark all read.

---

## 11. Historique (Transactions)

The ledger, read only (plus "Annuler" where the engine allows it).

**Desktop**

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Historique                                                                                │
│ [Type ▾ Tous] [Domaine ▾ Tous] [Période ▾ 30 derniers jours] [Gains | Dépenses | Tout]   │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ Sur la période : +4 820 EXP · +512 Or gagnés · −750 Or dépensés · ◆ +23                   │
├──────────────┬──────────┬───────────────────────────────┬────────────┬────────┬──────┬────┤
│ Date         │ Type     │ Libellé                       │ Domaine    │ EXP    │ Or   │ ◆  │
├──────────────┼──────────┼───────────────────────────────┼────────────┼────────┼──────┼────┤
│ Aujourd'hui  │ Habitude │ Courir 5 km                   │ ●Santé     │   +86  │  +9  │ +1 │
│ 10:41        │          │                     ‹Annuler› │            │        │      │    │
│ Aujourd'hui  │ Connexion│ Bonus du jour (série 12)      │ -          │   +40  │ +20  │    │
│ Hier         │ Boutique │ Livre audio                   │ -          │        │ −450 │    │
│ Hier         │ Tâche    │ Réserver le train             │ ●Relations │  +100  │ +10  │ +1 │
│ 7 déc.       │ Ajustem. │ EXP manuelle : Santé          │ ●Santé     │   −20  │      │    │
│ 6 déc.       │ Tâche    │ ↩ Annulation : Ranger le      │ ●Esprit    │   −50  │  −5  │ −1 │  reversal rows
│              │          │   bureau                      │            │        │      │    │  in text-muted
├──────────────┴──────────┴───────────────────────────────┴────────────┴────────┴──────┴────┤
│                                        (Charger plus)                                     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- Amounts in mono, right-aligned, `exp` / `gold` colours for gains, `danger` for negatives.
- "Annuler" appears only on rows the engine can undo (a habit execution of the current game day, engine §7). Other undos happen from their entity (reopening a task or quest).
- Type labels (`Transaction.source`): HABIT Habitude, TASK Tâche, QUEST Quête, SKILL Compétence, LOGIN Connexion, REWARD Récompense, MARKET Boutique, ADJUSTMENT Ajustement.

**Mobile**

```
┌────────────────────────────────────┐
│ Historique                ● 1 840  │
├────────────────────────────────────┤
│ (⚲ Filtres · 2)   [Gains|Dép.|Tout]│  "Dép." = Dépenses (full label if it fits)
│ +4 820 EXP · +512 Or · −750 Or     │
│ Aujourd'hui                        │
│ ┌────────────────────────────────┐ │
│ │ ↻ Courir 5 km        +86 EXP   │ │
│ │ Habitude · ●Santé · 10:41 +9 Or│ │
│ │                      ‹Annuler› │ │
│ ├────────────────────────────────┤ │
│ │ 📅 Bonus du jour      +40 EXP   │ │
│ │ Connexion · 08:03      +20 Or  │ │
│ └────────────────────────────────┘ │
│ Hier                               │
│ │ ⌂ Livre audio         −450 Or  │ │
│        (Charger plus)              │
├────────────────────────────────────┤
│  ▣      ↻       ☑       ⌂      ≡   │
└────────────────────────────────────┘
```

**Data**: `Transaction` with filters (source, lifeAreaId, gameDay range, direction), cursor pagination, the period totals (one aggregate query), `reversalOfId` (to show reversals and hide "Annuler" on reversed rows). Action: `undoHabit` (from the row).

---

## 12. Paramètres (Settings)

**Desktop** (sections on one page, with an anchor list on the left)

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Paramètres                                                                                │
├───────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Apparence         │ Apparence                                                            │
│ Scène 3D          │ Thème                                                                │
│ Avatar            │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐                   │
│ Rangs             │ │ ▓▓ ░░    │ │ ░░ ▓▓    │ │ ✦ ▓▓     │ │ ⌁ ▓▓     │   radio group,    │
│ Compte            │ │ Sombre ◉ │ │ Clair ○  │ │ Fantasy ○│ │Cyberpunk○│   live preview    │
│                   │ └──────────┘ └──────────┘ └──────────┘ └──────────┘                   │
│                   │ ☐ Animations réduites (aussi activé si votre système le demande)      │
│                   ├──────────────────────────────────────────────────────────────────────┤
│                   │ Scène 3D                                                             │
│                   │ (◉ Automatique  ○ Activée  ○ Désactivée)                              │
│                   │ Automatique : 3D si l'appareil le permet, sinon la version 2D.       │
│                   │ ⓘ Cet appareil : WebGL disponible.                                   │
│                   ├──────────────────────────────────────────────────────────────────────┤
│                   │ Avatar                                                               │
│                   │ Nom  [Alexis__________]   Couleur principale [■ ▾] secondaire [■ ▾]  │
│                   │ EXP de connexion [ 20 ]   Or de connexion [ 10 ]                      │
│                   ├──────────────────────────────────────────────────────────────────────┤
│                   │ Rangs                                                   ‹Réinitialiser›│
│                   │  Rang │ Nom                    │ À partir du niveau                   │
│                   │   1   │ [Novice_____________]  │ 1 (fixe)                             │
│                   │   2   │ [Apprenti___________]  │ [ 5 ]                                │
│                   │   3   │ [Aventurier_________]  │ [10 ]                                │
│                   │  ...  │                        │                                      │
│                   │   5   │ [Vétéran____________]  │ [20 ]   ← rang actuel (niveau 24)    │
│                   │  ...  │                        │                                      │
│                   │  10   │ [Légende____________]  │ [80 ]                                │
│                   │ ⚠ Les niveaux doivent être strictement croissants.                    │
│                   │                                            [ Enregistrer les rangs ] │
│                   ├──────────────────────────────────────────────────────────────────────┤
│                   │ Compte                                                               │
│                   │ Connecté en tant que alexis · Fuseau : Europe/Paris · Jour : 0 h      │
│                   │ (Se déconnecter)                                                     │
└───────────────────┴──────────────────────────────────────────────────────────────────────┘
```

**Mobile**

```
┌────────────────────────────────────┐
│ ← Paramètres                       │
├────────────────────────────────────┤
│ Thème                              │
│ ┌───────────────┐┌───────────────┐ │
│ │ Sombre      ◉ ││ Clair       ○ │ │  2 x 2 grid of theme cards
│ └───────────────┘└───────────────┘ │
│ ┌───────────────┐┌───────────────┐ │
│ │ Fantasy     ○ ││ Cyberpunk   ○ │ │
│ └───────────────┘└───────────────┘ │
│ ☐ Animations réduites              │
│ ─────────────────────────────────  │
│ Scène 3D                           │
│ ◉ Automatique                      │
│ ○ Activée                          │
│ ○ Désactivée                       │
│ ─────────────────────────────────  │
│ Avatar                         ›   │  opens a sub-page
│ Rangs                          ›   │  sub-page: list of 10 rows,
│ Compte                         ›   │  name above the level field
└────────────────────────────────────┘
```

- Theme and scene mode apply immediately (optimistic) and are saved; theme is server-rendered on the next load (ADR D7). The theme picker cards show the theme's own `bg`, `surface`, `accent` and display font.
- Rank validation errors are shown on the row (`Doit être supérieur à 10.`). Tier 1 is fixed at level 1 (engine §3).
- `TZ` and `DAY_START_HOUR` are environment variables: shown read-only, with `Modifiable dans docker-compose.yml`.

**Data**: `Setting` (`theme`, `sceneMode`; ⚠️ **new keys**: `reducedMotion`, and the optional `tasks.view`, `confirmStatUpgrade`), `Avatar` (name, colours, loginExp, baseGold), `Rank` (tier, name, minLevel), username, `TZ` and `DAY_START_HOUR` (read from env on the server). Actions: update setting, update avatar, update ranks (validated), logout. ⚠️ **Not in the spec, not drawn**: change password (today only `RESET_AUTH`). Flagged for the CTO; out of the MVP unless the board asks.

---

## 13. Create and edit forms

All creation and edit forms use the same modal (desktop) / bottom sheet (mobile) pattern (design-system §5.7). Example: habit.

**Desktop**

```
┌ Nouvelle habitude ─────────────────────────────────── ✕ ┐
│ Nom *                                                   │
│ [Méditer 10 min_______________________________]         │
│ Domaine de vie                                          │
│ [● Esprit                                  ▾]           │
│ Difficulté                                              │
│ (Facile ×0,5) (◉ Normal ×1) (Difficile ×1,5) (Mode Dieu ×2,5)│
│ EXP de base [ 50 ]     Or de base [ 5 ]                 │
│ ☐ Répétable (plusieurs fois par jour)                   │
│ Couleur  ■ ■ ■ ■ ■ ■ ■ ■                                │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Aperçu : +50 EXP · +5 Or par jour (série 1)          │ │
│ │ jusqu'à +75 EXP · +8 Or avec une série de 11 jours   │ │
│ └─────────────────────────────────────────────────────┘ │
│                              (Annuler)  [ Créer ]       │
└─────────────────────────────────────────────────────────┘
```

**Mobile**: the same fields in a bottom sheet, one per row; the difficulty radio becomes a 2 × 2 grid; `[Créer]` is sticky at the bottom.

Forms per entity (fields from engine §10):

| Form | Fields |
|---|---|
| Domaine de vie | Nom*, Raison d'être (purpose), Couleur (8 presets + hex), Icône (Lucide picker, 24 suggestions), EXP manuelle (edit only, with the note `Crée un ajustement dans l'historique`) |
| Habitude | as above |
| Tâche | Titre*, Notes, Étape, Difficulté (Facile/Moyen/Difficile/Focus), EXP (100), Échéance (date), Domaine, Quête, Compétence, Récompense visée, Sous-tâches (add/reorder/remove) |
| Quête / Compétence | Titre*, Description, Étape, Échéance, Difficulté, EXP (500 / 1 000), Domaine |
| Objet de boutique | Nom*, Description, Prix*, Code promo (optional, masked field `••••` with a show toggle; stored, revealed after purchase), Achat unique / répétable |
| Récompense | Nom*, Description, Prix*, Icône, Répétable (on by default) |

- Validation: zod messages in French (`Ce champ est obligatoire.`, `Entre 0 et 100 000.`).
- Numbers: `inputmode="numeric"`, steppers on desktop.
- The reward **preview** is computed client-side with the engine functions (they are pure, so Frontend can import them).

---

## Summary for estimation

| # | Screen | Desktop | Mobile | Main data | ⚠️ New backend needs |
|---|---|---|---|---|---|
| 0 | Shell | §0 | §0 | Avatar, unread count | - |
| 1 | Setup / Connexion | §1 | §1 | auth actions | - |
| 2 | Tableau de bord | §2 | §2 | Avatar, ranks, areas, today's habits, tasks, active quest | login preview helper; EXP today per area; (optional) streak-at-risk hint |
| 3 | Domaines de vie | §3 | §3 | LifeArea + counts + transactions | (optional) create suggested areas |
| 4 | Habitudes | §4 | §4 | Habit, HabitLog today, reward preview | - |
| 5 | Tâches (tableau + liste) | §5 | §5 | Task, SubTask, links | (optional) `tasks.view` setting |
| 6 | Quêtes | §6 | §6 | Quest + linked task progress | - |
| 7 | Compétences | §7 | §7 | Skill + linked task progress | - |
| 8 | Boutique + Récompenses | §8 | §8 | Avatar.gold, MarketItem, CustomReward, claim counts | claim count per reward (grouped query) |
| 9 | Statistiques | §9 | §9 | wallet, StatAttribute | longest streak (compute or drop); `confirmStatUpgrade` setting |
| 10 | Notifications | §10 | §10 | Notification | - |
| 11 | Historique | §11 | §11 | Transaction (filters, totals, pagination) | period totals query |
| 12 | Paramètres | §12 | §12 | Setting, Avatar, Rank, env | `reducedMotion` setting; change password not planned |
| 13 | Forms | §13 | §13 | all entities | - |
