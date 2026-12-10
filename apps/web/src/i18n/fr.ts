/**
 * All user-facing strings (board decision 2026-12-09: the UI is in French). Components never hold
 * inline text: they call `t("key")`. Screen tickets add their keys here. Placeholders use `{name}`.
 * Keep keys grouped by prefix: app, nav, topbar, a11y, toast, error, auth, page, common.
 */
export const fr = {
  "app.name": "Gamified Life",
  "app.skipToContent": "Aller au contenu",

  "common.cancel": "Annuler",
  "common.close": "Fermer",
  "common.loading": "Chargement…",
  "common.comingSoon": "Cet écran arrive bientôt.",

  "nav.dashboard": "Tableau de bord",
  "nav.dashboardShort": "Accueil",
  "nav.areas": "Domaines de vie",
  "nav.habits": "Habitudes",
  "nav.tasks": "Tâches",
  "nav.quests": "Quêtes",
  "nav.skills": "Compétences",
  "nav.marketplace": "Boutique",
  "nav.rewards": "Récompenses",
  "nav.stats": "Statistiques",
  "nav.history": "Historique",
  "nav.notifications": "Notifications",
  "nav.settings": "Paramètres",
  "nav.more": "Plus",
  "nav.moreTitle": "Plus de pages",
  "nav.main": "Navigation principale",
  "nav.mobile": "Navigation mobile",
  "nav.collapse": "Réduire",
  "nav.expand": "Agrandir le menu",
  "nav.statPointsBadge": "{n} points de stat à dépenser",
  "nav.logout": "Se déconnecter",

  "topbar.level": "Niv. {level}",
  "topbar.levelLabel": "Niveau {level}, {percent} % vers le niveau suivant",
  "topbar.gold": "{amount} Or",
  "topbar.streak": "Série de {n} jours",
  "topbar.noStreak": "Pas de série en cours",
  "topbar.notifications": "Notifications",
  "topbar.notificationsUnread": "Notifications, {n} non lues",
  "topbar.status": "État du joueur",

  "page.comingSoonTitle": "En construction",
  "page.dashboard.title": "Tableau de bord",
  "page.dashboard.welcome": "Bienvenue dans Gamified Life.",

  "toast.region": "Notifications de jeu",
  "toast.dismiss": "Fermer la notification",
  "toast.more": "+{n}",
  "toast.undo": "Annuler",
  "toast.gain.exp": "+{amount} EXP",
  "toast.gain.gold": "+{amount} Or",
  "toast.gain.statPoints.one": "+{amount} point de stat",
  "toast.gain.statPoints.other": "+{amount} points de stat",
  "toast.levelUp.player": "Niveau {level} !",
  "toast.levelUp.area": "{area} passe au niveau {level}",
  "toast.levelUp.areaFallback": "Un domaine",
  "toast.rankUp": "Nouveau rang : {name}",
  "toast.streak.login": "Série de {n} jours",
  "toast.streak.habit": "Série de {n} jours : {habit}",
  "toast.streak.bonus": "bonus +{pct} %",
  "toast.streakLost.login": "Série de connexion perdue ({n} jours)",
  "toast.streakLost.habit": "Série perdue : {habit} ({n} jours)",
  "toast.streakLost.habitFallback": "Une habitude",
  "toast.purchased": "Acheté : {item}",
  "toast.purchasedFallback": "un objet",
  "toast.goldSpent": "−{amount} Or",
  "toast.statUpgraded": "{attribute} niveau {level}",
  "toast.statUpgradedFallback": "Statistique",
  "toast.statUpgradedCost.one": "−{cost} point",
  "toast.statUpgradedCost.other": "−{cost} points",
  "toast.reversed": "Action annulée",

  "error.generic": "Une erreur est survenue. Réessayez.",
  "error.network": "Le serveur ne répond pas. Vérifiez votre connexion et réessayez.",
  "error.ALREADY_DONE_TODAY": "Déjà fait aujourd'hui.",
  "error.ARCHIVED": "Cet élément est archivé.",
  "error.UNDO_WINDOW_CLOSED": "Il n'est plus possible d'annuler : la journée de jeu est terminée.",
  "error.ALREADY_COMPLETED": "Déjà terminé.",
  "error.ALREADY_CLAIMED_TODAY": "Le bonus du jour est déjà récupéré.",
  "error.INSUFFICIENT_GOLD": "Pas assez d'Or.",
  "error.INSUFFICIENT_GOLD_MISSING": "Pas assez d'Or : il manque {amount} Or.",
  "error.ALREADY_CLAIMED": "Déjà obtenu.",
  "error.INSUFFICIENT_STAT_POINTS": "Pas assez de points de stat.",
  "error.MAX_LEVEL": "Niveau maximum atteint.",

  "auth.setup.title": "Bienvenue, aventurier",
  "auth.setup.intro": "Créez le compte qui protège votre progression. Il n'y a qu'un compte.",
  "auth.setup.submit": "Créer mon compte",
  "auth.setup.username": "Nom d'utilisateur",
  "auth.setup.password": "Mot de passe",
  "auth.setup.passwordHint": "{min} caractères minimum",
  "auth.setup.confirmation": "Confirmer le mot de passe",
  "auth.setup.error.username": "Le nom d'utilisateur est obligatoire (64 caractères au plus).",
  "auth.setup.error.password_short": "Le mot de passe doit contenir au moins {min} caractères.",
  "auth.setup.error.password_long": "Le mot de passe est trop long (256 caractères au plus).",
  "auth.setup.error.mismatch": "Les deux mots de passe ne sont pas identiques.",
  "auth.setup.error.closed": "Un compte existe déjà.",
  "auth.login.title": "Connexion",
  "auth.login.username": "Nom d'utilisateur",
  "auth.login.password": "Mot de passe",
  "auth.login.submit": "Se connecter",
  "auth.login.forgot":
    "Mot de passe oublié ? Voir le README : redémarrer avec RESET_AUTH=true.",
  "auth.login.error.invalid": "Nom d'utilisateur ou mot de passe incorrect.",
  "auth.login.error.rate_limited": "Trop de tentatives échouées. Réessayez dans quelques minutes.",
} as const;

export type MessageKey = keyof typeof fr;
export type MessageParams = Record<string, string | number>;

/** Typed lookup with `{name}` interpolation. An unknown key is a compile error. */
export function t(key: MessageKey, params?: MessageParams): string {
  const template: string = fr[key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Looks up a key built at runtime (for example an engine error code); undefined when missing. */
export function tryT(key: string, params?: MessageParams): string | undefined {
  return key in fr ? t(key as MessageKey, params) : undefined;
}
