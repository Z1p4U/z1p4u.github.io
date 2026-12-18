export const GA_MEASUREMENT_ID = "G-RC2J8C15WC";

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/service", label: "Services" },
  { href: "/project", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export function isNavLinkActive(pathname: string, href: string) {
  return (
    pathname === href ||
    (href === "/project" &&
      (pathname === "/projects" || pathname.startsWith("/project/")))
  );
}

export const footerLinks = navLinks.filter((link) => link.href !== "/");

export const routeLabels: Record<string, string> = {
  ...Object.fromEntries(navLinks.map(({ href, label }) => [href, label])),
  "/projects": "Projects",
  "/pricing": "Pricing",
  "/credits": "Credits",
};
