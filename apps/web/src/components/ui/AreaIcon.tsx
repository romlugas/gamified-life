import {
  Apple, BookOpen, Briefcase, Brain, Dumbbell, Heart, Home, Landmark, Leaf, Music, Orbit, Palette,
  PiggyBank, Plane, Sparkles, Star, Sun, Users, Wallet, Wrench, Smile, Moon, Gamepad2, GraduationCap,
  type LucideIcon,
} from "lucide-react";

/** The 24 suggested Life Area icons (screens.md section 13). The stored value is the key. */
export const AREA_ICONS: Record<string, LucideIcon> = {
  heart: Heart, dumbbell: Dumbbell, apple: Apple, brain: Brain, "book-open": BookOpen, briefcase: Briefcase,
  wallet: Wallet, "piggy-bank": PiggyBank, landmark: Landmark, users: Users, home: Home, leaf: Leaf,
  music: Music, palette: Palette, plane: Plane, sparkles: Sparkles, star: Star, sun: Sun, moon: Moon,
  wrench: Wrench, smile: Smile, "gamepad-2": Gamepad2, "graduation-cap": GraduationCap, orbit: Orbit,
};
export const AREA_ICON_KEYS = Object.keys(AREA_ICONS);

export function AreaIcon({ name, size = 20 }: { name: string; size?: number }) {
  const Icon = AREA_ICONS[name] ?? Orbit;
  return <Icon size={size} aria-hidden="true" />;
}
