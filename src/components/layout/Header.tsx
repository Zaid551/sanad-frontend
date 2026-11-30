import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import Logo from "../Logo";
import { NAV_ITEMS } from "../../data/navigation";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { LayoutDashboard } from "lucide-react";

const baseLink =
  "rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-surface-secondary hover:text-foreground";
const idleLink = `${baseLink} text-muted`;
const activeLink = "rounded-full bg-primary-soft px-4 py-2 text-sm font-semibold text-primary";

export default function Header() {
  const { isDarkMode, toggleTheme } = useTheme();
  const { profile } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      {/* Slim status bar: replaces the "Network Live" chip that crowded the old header */}
      <div className="hidden border-b border-border bg-primary-soft text-xs text-primary sm:block">
        <div className="mx-auto flex h-8 w-full max-w-7xl items-center justify-between px-page">
          <span className="flex items-center gap-2 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
            </span>
            Pilot region: Latakia countryside, Syria
          </span>
          <span className="text-muted">MVP · sample data</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-all duration-200 ${
          scrolled
            ? "border-border bg-background/85 shadow-sm backdrop-blur-xl"
            : "border-transparent bg-background/70 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-page lg:grid lg:grid-cols-[1fr_auto_1fr]">
          {/* Brand */}
          <Link to="/" onClick={close} className="flex items-center gap-2.5" aria-label="Sanad home">
            <Logo
              showBadge={false}
              className="p-1! shadow-none"
              imgClassName="h-8! w-8!"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-extrabold tracking-tight">
                Sanad <span className="text-primary">| سند</span>
              </span>
              <span className="mt-1 hidden text-[0.65rem] font-medium uppercase tracking-wider text-muted sm:block">
                Rural Pharmacy Network
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) =>
              item.kind === "page" ? (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) => (isActive ? activeLink : idleLink)}
                >
                  {item.label}
                </NavLink>
              ) : (
                <Link key={item.label} to={item.to} className={idleLink}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? "Switch to light theme" : "Switch to dark theme"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-foreground"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {profile ? (
              <Link
                to="/dashboard"
                className="hidden h-10 items-center gap-2.5 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-4 transition-colors hover:border-border-strong sm:inline-flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                  {(profile.pharmacyName || "S").trim().charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-40 leading-tight md:block">
                  <span className="block truncate text-sm font-semibold">{profile.pharmacistName}</span>
                  <span className="block truncate text-xs text-muted">{profile.pharmacyName}</span>
                </span>
                <LayoutDashboard size={15} className="text-muted" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden h-10 items-center rounded-lg px-4 text-sm font-semibold transition-colors hover:bg-surface-secondary sm:inline-flex"
                >
                  Sign In
                </Link>
                <Link to="/login" className="btn-primary hidden h-10 text-sm sm:inline-flex">
                  Request Stock <ArrowRight size={16} />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface lg:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile panel */}
        {open && (
          <div className="border-t border-border bg-background lg:hidden">
            <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col gap-1 px-page py-4">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={close}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-medium ${
                      isActive && item.kind === "page"
                        ? "bg-primary-soft font-semibold text-primary"
                        : "text-foreground hover:bg-surface-secondary"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {profile ? (
                  <>
                    <Link to="/dashboard" onClick={close} className="btn-primary col-span-2">
                      <LayoutDashboard size={16} /> Open Dashboard
                    </Link>
                    <Link to="/" onClick={close} className="btn-secondary">
                      Back to site
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={close} className="btn-secondary">
                      Sign In
                    </Link>
                    <Link to="/login" onClick={close} className="btn-primary">
                      Request Stock
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
