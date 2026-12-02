export type NavItem = {
  label: string;
  href: string;
  /** Shows a "Preview" chip (BRAND §9.8) */
  preview?: boolean;
};

// URLs are preserved from the original site. Pages not yet built show the
// "being prepared" 404 page until their content is supplied (backlog E1-04).

/** Shown in the header bar on wide screens (BRAND §6.1). */
export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "The Four Pillars", href: "/pillars/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "For Institutions", href: "/for-facilities/" },
  { label: "Digital Ecosystem", href: "/ecosystem/" },
];

/** Grouped under the "Resources" menu. */
export const resourcesNav: NavItem[] = [
  { label: "Resources", href: "/resources/" },
  { label: "Support Directory", href: "/directory/" },
  { label: "Knowledge Hub", href: "/knowledge-hub/", preview: true },
  { label: "Learning Academy", href: "/learning-academy/", preview: true },
  { label: "Beyond Training", href: "/beyond-training/" },
];

export const contactNav: NavItem = { label: "Contact", href: "/contact/" };

export const footerPrimary: NavItem[] = [
  { label: "About NCCI", href: "/about/" },
  { label: "The Four Pillars", href: "/pillars/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "For Institutions", href: "/for-facilities/" },
  { label: "Digital Ecosystem", href: "/ecosystem/" },
];

export const footerSecondary: NavItem[] = [
  { label: "Support Directory", href: "/directory/" },
  { label: "Knowledge Hub", href: "/knowledge-hub/", preview: true },
  { label: "Learning Academy", href: "/learning-academy/", preview: true },
  { label: "Beyond Training", href: "/beyond-training/" },
  { label: "Resources", href: "/resources/" },
  { label: "Contact", href: "/contact/" },
];

export function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href);
}
