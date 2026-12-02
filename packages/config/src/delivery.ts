/**
 * Configurable intervention packages and programme components.
 * Source of truth: SOT-05, SOT-06. Authority: S1 §13, §17; S0 §3.
 *
 * Nothing here is tied to facility level. Administrators configure packages by
 * institution type, workforce size, resources, approved scope and need. These are
 * the default seed values; the database copy (ref.delivery_package) is what
 * the platform uses at runtime.
 *
 * Fees: no fee values live in code. Fees are versioned records (ref.fee_schedule_version)
 * and none is active by default.
 */

export type DeliveryPackage = {
  code: string;
  name: string;
  kind: "learning_package" | "delivery_mode" | "programme_component";
  durationDays: number | null;
  indicativeUse: string;
  active: boolean;
};

export const defaultDeliveryPackages: readonly DeliveryPackage[] = [
  {
    code: "PKG_2D",
    name: "Two-day package",
    kind: "learning_package",
    durationDays: 2,
    indicativeUse: "Focused priority learning and practical action planning.",
    active: true,
  },
  {
    code: "PKG_3D",
    name: "Three-day package",
    kind: "learning_package",
    durationDays: 3,
    indicativeUse: "Core pillar learning, applied exercises and management planning.",
    active: true,
  },
  {
    code: "PKG_5D",
    name: "Five-day package",
    kind: "learning_package",
    durationDays: 5,
    indicativeUse: "Expanded learning, practical work and institutional planning.",
    active: true,
  },
  {
    code: "MODE_SHIFT",
    name: "Shift-based delivery in rotating cohorts",
    kind: "delivery_mode",
    durationDays: null,
    indicativeUse:
      "Learning delivered in rotating cohorts or shifts so services continue. Confirm staffing cover, participant numbers, venue, facilitators and follow-up before scheduling.",
    active: true,
  },
  {
    code: "COMP_ACTION_PLANNING",
    name: "Institutional action planning",
    kind: "programme_component",
    durationDays: null,
    indicativeUse: "Agree priorities, owners, costs and timelines after findings review.",
    active: true,
  },
  {
    code: "COMP_FOLLOW_UP",
    name: "Follow-up interventions",
    kind: "programme_component",
    durationDays: null,
    indicativeUse: "Targeted support after midline review and corrective action.",
    active: true,
  },
  {
    code: "COMP_CONTINUOUS_LEARNING",
    name: "Continuous learning",
    kind: "programme_component",
    durationDays: null,
    indicativeUse: "Learning Academy pathways that extend facilitated learning.",
    active: true,
  },
  {
    code: "COMP_QUARTERLY_REVIEW",
    name: "Quarterly monitoring and reviews",
    kind: "programme_component",
    durationDays: null,
    indicativeUse: "Each review connects expenditure, implementation evidence and outcomes.",
    active: true,
  },
] as const;

/** Labels required wherever a fee is displayed (SOT-06). */
export const FEE_DISCLAIMER =
  "Indicative only. Subject to the institution's own approval, budget and procurement procedures.";

/** Quarterly improvement cycle (S1 §14). */
export const quarterlyCycle = [
  { quarter: 1, focus: "Baseline, set-up and quick wins" },
  { quarter: 2, focus: "Priority implementation and service uptake" },
  { quarter: 3, focus: "Midline review, corrective action and targeted support" },
  { quarter: 4, focus: "Endline, cost review and institutionalisation" },
] as const;
