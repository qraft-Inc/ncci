export type NavItem = {
  label: string;
  href: string;
};

// URLs are preserved from the original site. Pages not yet built are added in Sprint 1.
export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "The Four Pillars", href: "/pillars/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "For Institutions", href: "/for-facilities/" },
  { label: "Digital Ecosystem", href: "/ecosystem/" },
  { label: "Resources", href: "/resources/" },
  { label: "Contact", href: "/contact/" },
];

export const footerPrimary: NavItem[] = [
  { label: "About NCCI", href: "/about/" },
  { label: "The Four Pillars", href: "/pillars/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "For Institutions", href: "/for-facilities/" },
  { label: "Digital Ecosystem", href: "/ecosystem/" },
];

export const footerSecondary: NavItem[] = [
  { label: "Support Directory", href: "/directory/" },
  { label: "Knowledge Hub (preview)", href: "/knowledge-hub/" },
  { label: "Learning Academy (preview)", href: "/learning-academy/" },
  { label: "Beyond Training", href: "/beyond-training/" },
  { label: "Resources", href: "/resources/" },
  { label: "Contact", href: "/contact/" },
];
