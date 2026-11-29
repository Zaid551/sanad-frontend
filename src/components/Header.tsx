import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  ArrowLeftRight,
  Bell,
  LayoutDashboard,
  Menu,
  Moon,
  Package,
  Pill,
  Sun,
  TriangleAlert,
  X,
} from "lucide-react";

const navLinks = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/alerts", label: "Alerts", icon: TriangleAlert },
  { to: "/exchange", label: "Exchange", icon: ArrowLeftRight },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-theme ${
    isActive
      ? "bg-primary-soft text-primary"
      : "text-muted hover:bg-surface-secondary hover:text-foreground"
  }`;

const iconButtonClass =
  "relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-border " +
  "bg-surface text-muted transition-theme hover:border-border-strong hover:text-foreground";

function useTheme() {
  const [isDark, setIsDark] = useState(
    () =>
      localStorage.getItem("theme") === "dark" ||
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  return { isDark, toggleTheme: () => setIsDark((prev) => !prev) };
}

export default function Header() {
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md transition-theme">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-page">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Pill size={22} />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-extrabold text-foreground">Sanad</span>
            <span className="hidden text-xs text-muted sm:block">Pharmacy Network</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={navLinkClass}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={iconButtonClass}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/alerts" aria-label="Notifications" className={iconButtonClass}>
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
          </Link>

          <button
            type="button"
            aria-label="Account"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground sm:inline-flex"
          >
            SP
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className={`${iconButtonClass} md:hidden`}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-page py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
