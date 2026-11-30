import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import Logo from "../Logo";
import { useAuth } from "../../context/AuthContext";

const baseLinks = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "How It Works", to: "/#how-it-works" },
  { label: "Live Network", to: "/#live-network" },
];

const legal = ["Privacy Policy", "Terms of Use"];

export default function Footer() {
  const { profile } = useAuth();
  const links = [
    ...baseLinks,
    profile ? { label: "Pharmacy Dashboard", to: "/dashboard" } : { label: "Portal Sign In", to: "/login" },
  ];
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-page py-12 md:grid-cols-[1.4fr_1fr_1.4fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo showBadge={false} className="p-1! shadow-none" imgClassName="h-8! w-8!" />
            <span className="font-display text-lg font-extrabold tracking-tight">
              Sanad <span className="text-primary">| سند</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted">
            A medicine inventory platform for rural pharmacies in Syria — starting with the
            Latakia countryside. Track stock, get expiry alerts, and exchange missing medicines
            with nearby pharmacies.
          </p>
          <span className="status-badge status-success mt-4">
            <ShieldCheck size={14} /> MVP · Latakia pilot
          </span>
        </div>

        <nav aria-label="Footer">
          <h3 className="text-sm font-bold">Navigation</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {links.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="transition-colors hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-bold">How Exchange Works</h3>
          <p className="mt-4 text-sm text-muted">
            A pharmacy that is out of a medicine sends an exchange request to nearby pharmacies.
            A pharmacy holding surplus stock close to expiry can accept it and hand it over
            before it is wasted.
          </p>
          <p className="mt-3 text-xs font-medium text-primary">
            Region: Latakia Governorate, Syria
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-page py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Sanad Rural Pharmacy Network. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {legal.map((l) => (
              <li key={l}>
                <a href="#" className="hover:text-primary">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
