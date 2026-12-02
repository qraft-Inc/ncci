export type NavItem = {
  label: string;
  href: string;
};

export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "The Four Pillars", href: "/pillars/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "For Facilities", href: "/for-facilities/" },
  { label: "Support Directory", href: "/directory/" },
  { label: "Beyond Training", href: "/beyond-training/" },
  { label: "Resources", href: "/resources/" },
  { label: "Contact", href: "/contact/" },
];

export const footerPrimary: NavItem[] = [
  { label: "About NCCI", href: "/about/" },
  { label: "The Four Pillars", href: "/pillars/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "For Facilities", href: "/for-facilities/" },
];

export const footerSecondary: NavItem[] = [
  { label: "Support Directory", href: "/directory/" },
  { label: "Apply to Be Listed", href: "/directory/apply/" },
  { label: "Report a Concern", href: "/directory/report-a-concern/" },
  { label: "Beyond Training", href: "/beyond-training/" },
  { label: "Resources", href: "/resources/" },
  { label: "Contact", href: "/contact/" },
];
