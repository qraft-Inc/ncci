/**
 * Icon assignments (BRAND §7). One set only: Lucide.
 * Pillars: heart-pulse (I), briefcase (II), wallet (III), graduation-cap (IV).
 * Systems: activity (A), book-open (B), library (C). Systems never use pillar colours.
 */
import type { PillarCode, SystemCode } from "@ncci/config";
import type { IconName } from "../components/Icon.astro";

export const pillarIcons: Record<PillarCode, IconName> = {
  P1: "HeartPulse",
  P2: "BriefcaseBusiness",
  P3: "Wallet",
  P4: "GraduationCap",
};

export const systemIcons: Record<SystemCode, IconName> = {
  A: "Activity",
  B: "BookOpen",
  C: "Library",
};

/** Delivery modes and programme components (codes from @ncci/config delivery.ts) */
export const componentIcons: Record<string, IconName> = {
  MODE_SHIFT: "Repeat",
  COMP_ACTION_PLANNING: "ClipboardList",
  COMP_FOLLOW_UP: "RefreshCw",
  COMP_CONTINUOUS_LEARNING: "Route",
  COMP_QUARTERLY_REVIEW: "CalendarClock",
};
