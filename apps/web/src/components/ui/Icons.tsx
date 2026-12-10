import {
  ChevronsUp, CircleAlert, Coins, Diamond, Flame, Shield, Sparkles, TriangleAlert, Undo2,
  type LucideIcon,
} from "lucide-react";
import type { ToastIcon } from "@/client/toast-mapping";

export const TOAST_ICONS: Record<ToastIcon, LucideIcon> = {
  sparkles: Sparkles,
  "chevrons-up": ChevronsUp,
  shield: Shield,
  flame: Flame,
  "triangle-alert": TriangleAlert,
  coins: Coins,
  diamond: Diamond,
  "undo-2": Undo2,
  "circle-alert": CircleAlert,
};
