import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Package,
  Store,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import Logo from "../components/Logo";
import Modal from "../components/ui/Modal";
import PageLoader from "../components/ui/PageLoader";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { DashboardProvider, useDashboard } from "../features/dashboard/DashboardContext";
import type { DashboardActions } from "../features/dashboard/outletContext";
import MedicineForm from "../features/inventory/MedicineForm";
import RequestForm, { type RequestPrefill } from "../features/exchange/RequestForm";
import { buildAlerts } from "../utils/alerts";

type NavEntry = { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: number };

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Sanad home">
      <Logo showBadge={false} className="p-1! shadow-none" imgClassName="h-8! w-8!" />
      <span className="leading-none">
        <span className="block font-display text-lg font-extrabold tracking-tight">
          Sanad <span className="text-primary">| سند</span>
        </span>
        <span className="mt-1 block text-[0.65rem] font-medium uppercase tracking-wider text-muted">
          Pharmacy workspace
        </span>
      </span>
    </Link>
  );
}

function PharmacyAvatar({ name, className = "" }: { name?: string; className?: string }) {
  const initial = (name ?? "S").trim().charAt(0).toUpperCase();
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

function Shell() {
  const { medicines, exchanges } = useDashboard();
  const { profile, signOut } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [medicineOpen, setMedicineOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [prefill, setPrefill] = useState<RequestPrefill | undefined>();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the profile menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const actions: DashboardActions = {
    openAddMedicine: () => setMedicineOpen(true),
    openRequest: (p) => {
      setPrefill(p);
      setRequestOpen(true);
    },
  };

  const nav: NavEntry[] = [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/dashboard/inventory", label: "Inventory", icon: Package },
    { to: "/dashboard/alerts", label: "Alerts", icon: Bell, badge: buildAlerts(medicines).length },
    {
      to: "/dashboard/exchange",
      label: "Exchange",
      icon: ArrowLeftRight,
      badge: exchanges.filter((e) => e.kind === "incoming" && e.status === "pending").length,
    },
  ];

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-primary-soft text-primary"
        : "text-muted hover:bg-surface-secondary hover:text-foreground"
    }`;

  return (
    <div className="app-shell lg:flex">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="px-5 pb-2 pt-6">
          <Brand />
        </div>

        {/* Signed-in pharmacy identity */}
        <div className="mx-4 mt-5 rounded-xl border border-border bg-surface p-3.5 shadow-xs">
          <div className="flex items-center gap-3">
            <PharmacyAvatar name={profile?.pharmacyName} className="h-10 w-10 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{profile?.pharmacyName}</p>
              <p className="truncate text-xs text-muted">{profile?.pharmacistName}</p>
            </div>
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-muted">
            <MapPin size={12} className="shrink-0 text-primary" />
            <span className="truncate">{profile?.location}</span>
          </p>
        </div>

        <p className="mt-7 px-6 text-[0.7rem] font-bold uppercase tracking-widest text-subtle">Workspace</p>
        <nav aria-label="Dashboard" className="mt-2 flex-1 space-y-1 px-3">
          {nav.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              <Icon size={18} className="shrink-0" />
              <span className="flex-1">{label}</span>
              {!!badge && (
                <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-[0.7rem] font-bold leading-5 text-primary-foreground">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-border p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
          >
            <Store size={18} /> Back to site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-page lg:px-8">
            <div className="lg:hidden">
              <Brand />
            </div>

            <div className="ml-auto flex items-center gap-2">
              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDarkMode ? "Switch to light theme" : "Switch to dark theme"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:text-foreground"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* Profile dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-border-strong"
                >
                  <PharmacyAvatar name={profile?.pharmacyName} className="h-8 w-8 text-xs" />
                  <span className="hidden max-w-44 text-left leading-tight sm:block">
                    <span className="block truncate text-sm font-semibold">{profile?.pharmacistName}</span>
                    <span className="block truncate text-xs text-muted">{profile?.pharmacyName}</span>
                  </span>
                  <ChevronDown
                    size={15}
                    className={`text-muted transition-transform ${menuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-40 mt-2 w-72 animate-scale-in overflow-hidden rounded-xl border border-border bg-surface-elevated shadow-dropdown"
                  >
                    <div className="border-b border-border p-4">
                      <div className="flex items-center gap-3">
                        <PharmacyAvatar name={profile?.pharmacyName} className="h-11 w-11" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">{profile?.pharmacistName}</p>
                          <p className="truncate text-xs text-muted">{profile?.pharmacyName}</p>
                        </div>
                      </div>
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                        <MapPin size={12} className="shrink-0 text-primary" />
                        <span className="truncate">{profile?.location}</span>
                      </p>
                      {profile?.phone && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
                          <User size={12} className="shrink-0 text-primary" />
                          <span className="truncate" dir="ltr">{profile.phone}</span>
                        </p>
                      )}
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
                      >
                        <Store size={16} /> Back to site
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft"
                      >
                        <LogOut size={16} /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section nav (mobile / tablet) */}
          <nav
            aria-label="Dashboard"
            className="flex gap-2 overflow-x-auto border-t border-border px-page py-2 lg:hidden"
          >
            {nav.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-secondary"
                  }`
                }
              >
                <Icon size={16} /> {label}
                {!!badge && (
                  <span className="rounded-full bg-primary px-1.5 text-[0.7rem] leading-5 text-primary-foreground">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-page py-8 lg:px-8">
          {/* Boundary sits inside the shell: sidebar/topbar stay mounted while a page chunk loads */}
          <Suspense fallback={<PageLoader className="min-h-[50vh]" />}>
            <Outlet context={actions} />
          </Suspense>
          <p className="pt-2 text-center text-xs text-subtle">
            Your inventory and exchanges are saved locally in this browser.
          </p>
        </main>
      </div>

      <Modal
        open={medicineOpen}
        onClose={() => setMedicineOpen(false)}
        title="Add medicine"
        description="Log a batch with its expiry date. Alerts are created automatically."
      >
        <MedicineForm onDone={() => setMedicineOpen(false)} />
      </Modal>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="New exchange request"
        description="Your request is sent to verified pharmacies nearby."
      >
        <RequestForm prefill={prefill} onDone={() => setRequestOpen(false)} />
      </Modal>
    </div>
  );
}

export default function DashboardLayout() {
  const { profile } = useAuth();
  return (
    // key remounts the provider per account so no state leaks between pharmacies
    <DashboardProvider key={profile?.email ?? "anonymous"}>
      <Shell />
    </DashboardProvider>
  );
}
