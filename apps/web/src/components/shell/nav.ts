import {
  ChartColumn,
  Gift,
  GraduationCap,
  History,
  LayoutDashboard,
  Orbit,
  Repeat,
  ScrollText,
  Settings,
  UserRound,
  SquareCheckBig,
  Store,
  Bell,
  type LucideIcon,
} from "lucide-react";
import type { MessageKey } from "@/i18n/fr";

export interface NavItem {
  href: string;
  label: MessageKey;
  icon: LucideIcon;
  /** Sidebar groups are separated by a rule (screens.md section 0). */
  group: 1 | 2 | 3 | 4;
  /** Shown in the 4 first slots of the mobile bottom bar (the 5th is "Plus"). */
  mobileSlot?: { label: MessageKey };
  /** Shows the unspent stat points badge. */
  statBadge?: boolean;
  /** Shows the unread notifications badge. */
  unreadBadge?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "nav.dashboard", icon: LayoutDashboard, group: 1, mobileSlot: { label: "nav.dashboardShort" } },
  { href: "/personnage", label: "nav.character", icon: UserRound, group: 1 },
  { href: "/areas", label: "nav.areas", icon: Orbit, group: 1 },
  { href: "/habits", label: "nav.habits", icon: Repeat, group: 1, mobileSlot: { label: "nav.habits" } },
  { href: "/tasks", label: "nav.tasks", icon: SquareCheckBig, group: 1, mobileSlot: { label: "nav.tasks" } },
  { href: "/quests", label: "nav.quests", icon: ScrollText, group: 1 },
  { href: "/skills", label: "nav.skills", icon: GraduationCap, group: 1 },
  { href: "/marketplace", label: "nav.marketplace", icon: Store, group: 2, mobileSlot: { label: "nav.marketplace" } },
  { href: "/rewards", label: "nav.rewards", icon: Gift, group: 2 },
  { href: "/stats", label: "nav.stats", icon: ChartColumn, group: 3, statBadge: true },
  { href: "/history", label: "nav.history", icon: History, group: 3 },
  { href: "/notifications", label: "nav.notifications", icon: Bell, group: 3, unreadBadge: true },
  { href: "/settings", label: "nav.settings", icon: Settings, group: 4 },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function currentItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => isActive(pathname, item.href));
}
