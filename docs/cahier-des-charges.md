# Gamified Life — Cahier des charges

Clone auto-hébergé (Docker / NAS) du template Notion **Gamified Life OS**, avec éléments 3D Three.js.

## Décisions
- Architecture A : monolithe Next.js (App Router, TypeScript) + SQLite (Prisma) + react-three-fiber/drei. 1 conteneur Docker, données dans le volume `./data`.
- Périmètre V1 : MVP gameplay + 3D (jalons M0 à M3). M4 (modules vie) et M5 (qualité, déploiement) ensuite.
- Moteur de gamification isolé (`packages/engine`) pour pouvoir évoluer vers une API séparée plus tard.
- Image Docker multi-arch (amd64 + arm64), `docker-compose.yml` avec volume `./data`, `PORT`, `TZ`, healthcheck.

## Modèle de données (issu de Gamified Life OS)
- **Avatar** : niveau total, rang (Rank 1..10 nommables), EXP total, Or total, streak et multiplicateur de connexion (Login), Base Gold, Login EXP, couleurs.
- **Life Area** : Purpose, Bar Color, Manual EXP, Total EXP / Total Gold / Area Level (calculés).
- **Habit** : Difficulty (Easy/Normal/Hard/God Mode), Habit EXP, multiplicateurs par difficulté, Base Gold, Repeatable, Streak, Color. **HabitLog** : date, checkbox, EXP/Gold calculés, Stat Points.
- **Task** : Task EXP (défaut 100), Difficulty (Easy/Medium/Hard/Focus), Stage (Capture, Pending, Advancing, Completed), Due, sous-tâches, liens Area/Quest/Skill/Custom Reward, EXP/Gold calculés, Stat Points.
- **Quest** : Description, Deadline, Stage (Capture, Queued, Advancing, Completed), Difficulty (Easy/Normal/Hard/God Mode), Quest EXP, progression = tâches liées complétées, Stat Point. **Skill** : même structure (Skill EXP, bouton Master).
- **Économie** : MarketItem (Item, Price, Description, ClaimedStatus, Discount Code révélé à l'achat), Custom Reward, **Transaction** (Earn/Spend ; type Habit/Task/Quest/Reward/Market/Login ; EXP/Gold ; Life Area), Notification (toasts EXP/Gold).
- **Stats RPG** : Stat Points wallet, StatAttribute (Level 0-100, action Upgrade), StatTransaction.
- **Hors MVP (M4)** : Notes, Notebooks, Resources, Library, Journal, Wealth Goals + Deposit Log, Adventures/Attractions, Meal Planner/Recipes, Workouts/Exercises/Logs, Cinema.

## Mécaniques
- Gain EXP/Gold = base x multiplicateur de difficulté.
- Chaque action (Execute / Complete / Master / Claim / Login / Upgrade) crée une Transaction et une Notification.
- Courbe de niveau par Life Area : configurable (la formule Notion n'est pas exposée, à définir par le CTO).
- Streak de connexion avec multiplicateur ; reset par cron selon `TZ`.
- Achats Marketplace payés en Gold.
- Thèmes : Dark/Light + au moins Fantasy et Cyberpunk (Solo Leveling, Minimalist, Ghibli, Whimsy plus tard).

## 3D (Three.js)
- Scène d'accueil : avatar low-poly dont l'aspect change avec le rang, entouré d'un cristal ou d'une île par Life Area (taille = niveau, couleur = Bar Color, jauge = EXP).
- Effets : level-up, gain d'Or, flammes de streak.
- Marketplace : étals 3D cliquables (items verrouillés grisés).
- Contraintes : canvas chargé dynamiquement (SSR désactivé), fallback 2D sans WebGL, glTF compressé, cap de FPS sur mobile.

## Jalons
- M0 Cadrage : ADR, spécification du modèle et de la courbe de niveau.
- M1 Socle : schéma Prisma, moteur EXP/Gold/niveaux/streaks, Dockerfile multi-stage + compose.
- M2 MVP gameplay : Player, Life Areas, Habits, Tasks, Quests, Marketplace/Custom Rewards, Notifications, Stat Points.
- M3 3D : scène du dashboard, animations, thèmes, fallback 2D.
- M4 Modules vie (ensuite). M5 Qualité : tests moteur, e2e Playwright, import Notion optionnel, guide NAS.

## Critères d'acceptation MVP
- `docker compose up -d` démarre l'app ; healthcheck OK ; données persistées après redémarrage.
- Cocher une habitude crée la transaction, met à jour EXP/Gold/streak/niveau et la scène 3D réagit.
- Un achat Marketplace débite l'Or.
- Tests unitaires du moteur et e2e verts.
