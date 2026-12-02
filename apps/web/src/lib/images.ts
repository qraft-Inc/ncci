/**
 * Photography slots (BRAND §7). Real, consented Ugandan photography goes in
 * src/assets/images/ under the file names below. A slot renders nothing until its
 * file exists, so every layout looks finished without photos. Never add stock or
 * hotlinked images.
 */
import type { ImageMetadata } from "astro";

const files = import.meta.glob<ImageMetadata>("../assets/images/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  import: "default",
});

export type ImageSlotSpec = {
  /** File name without extension, in src/assets/images/ */
  file: string;
  /** Where it appears */
  where: string;
  /** What the photo should show (brief for the photographer) */
  brief: string;
  ratio: "3x2" | "16x9";
};

export const imageSlots = {
  homeRouteLeadership: {
    file: "home-route-leadership",
    where: "Home → primary routes → For institutional leadership card",
    brief: "Hospital leadership team in a planning meeting at a Ugandan health facility (consented).",
    ratio: "3x2",
  },
  homeRouteWorkers: {
    file: "home-route-workers",
    where: "Home → primary routes → For healthcare workers card",
    brief: "Healthcare workers (nurses, midwives, clinicians) together on a ward or in a staff area, natural light (consented).",
    ratio: "3x2",
  },
  pillarP1: {
    file: "pillar-1",
    where: "Pillar I page header strip",
    brief: "Peer support or a wellbeing session among health workers; dignified, no distress (consented).",
    ratio: "16x9",
  },
  pillarP2: {
    file: "pillar-2",
    where: "Pillar II page header strip",
    brief: "Safe working conditions: staff room, rest area or occupational safety practice at a facility (consented).",
    ratio: "16x9",
  },
  pillarP3: {
    file: "pillar-3",
    where: "Pillar III page header strip",
    brief: "A staff welfare or financial-literacy session at a facility (consented; no money or documents legible).",
    ratio: "16x9",
  },
  pillarP4: {
    file: "pillar-4",
    where: "Pillar IV page header strip",
    brief: "Mentorship, CME or a quality-improvement huddle among health workers (consented).",
    ratio: "16x9",
  },
} satisfies Record<string, ImageSlotSpec>;

export function imageFor(slot: ImageSlotSpec): ImageMetadata | null {
  for (const ext of ["jpg", "jpeg", "png", "webp", "avif"]) {
    const hit = files[`../assets/images/${slot.file}.${ext}`];
    if (hit) return hit;
  }
  return null;
}
