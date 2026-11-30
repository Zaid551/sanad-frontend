export type NavItem = {
  label: string;
  to: string;
  /** "page" = real route (gets active state), "section" = hash anchor on the home page */
  kind: "page" | "section";
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/", kind: "page" },
  { label: "How It Works", to: "/#how-it-works", kind: "section" },
  { label: "Live Network", to: "/#live-network", kind: "section" },
  { label: "About Us", to: "/about", kind: "page" },
];
