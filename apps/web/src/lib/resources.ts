/**
 * Published programme documents (Resources page).
 *
 * Every file is self-hosted in apps/web/public/resources/ (no hotlinking; the CSP
 * allows same-origin only). Add a document only after it has been read in full and
 * approved for publication, and record the decision (D-37 for the concept note).
 * Titles, descriptions and contents are taken from the documents themselves.
 */
export type ProgrammeDocument = {
  id: string;
  title: string;
  /** Subtitle as printed on the document */
  description: string;
  status: string;
  date: string;
  href: string;
  format: "PDF";
  pages: number;
  /** Bytes, for the size label */
  bytes: number;
  sha256: string;
  contents?: readonly string[];
  /** Notices printed in the document itself */
  notices: readonly string[];
};

export const programmeDocuments: readonly ProgrammeDocument[] = [
  {
    id: "master-concept-note",
    title: "NCCI Master Concept Note",
    description:
      "A technology-enabled healthcare workforce wellbeing and health-system strengthening initiative for Uganda.",
    status: "Final programme concept note",
    date: "December 2026",
    href: "/resources/ncci-master-concept-note-december-2026.pdf",
    format: "PDF",
    pages: 18,
    bytes: 431518,
    sha256: "a1ee1d759b018ac09ade23f8ce6dc3bf2ed2575b1f43f70fbda1308e6acd009a",
    contents: [
      "Executive summary",
      "Background and rationale",
      "Goal, objectives and theory of change",
      "Pillar I — Wellbeing & Mental Resilience",
      "Pillar II — Decent Work & Social Protection",
      "Pillar III — Socio-Economic Wellbeing & Security",
      "Pillar IV — Professional Growth, Leadership & Innovation",
      "Digital ecosystem and operating model",
      "Health Workforce Monitoring & Assessment System",
      "NCCI Learning Academy",
      "Knowledge & Documentation Hub",
      "SHHMU alignment and institutional governance",
      "First-phase scope and implementation",
      "Five-year implementation roadmap",
      "Monitoring, evaluation and learning",
      "Data governance, privacy and safeguarding",
      "Budget, financing and sustainability",
      "Risks and mitigation",
      "Document suite and decision requested",
    ],
    notices: [
      "Institutional participation, funding and use of government branding remain subject to the relevant authorizations.",
      "Final document status does not imply government approval or funding commitment.",
    ],
  },
];

export function sizeLabel(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}
