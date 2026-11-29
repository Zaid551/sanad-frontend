import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, Pill } from "lucide-react";

const quickLinks = [
  { to: "/", label: "Dashboard" },
  { to: "/inventory", label: "Inventory" },
  { to: "/alerts", label: "Expiry Alerts" },
  { to: "/exchange", label: "Medicine Exchange" },
];

const contactItems = [
  { icon: Mail, label: "support@sanad.app", href: "mailto:support@sanad.app" },
  { icon: Phone, label: "+963 11 000 0000", href: "tel:+963110000000" },
  { icon: MapPin, label: "Serving rural pharmacies" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-surface transition-theme">
      <div className="mx-auto grid max-w-7xl gap-10 px-page py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 lg:col-span-2">
          <Link to="/" className="flex w-fit items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Pill size={20} />
            </span>
            <span className="font-display text-lg font-extrabold">Sanad</span>
          </Link>
          <p className="max-w-sm text-sm text-muted">
            Inventory management, expiry alerts and medicine exchange for rural
            pharmacies — so no medicine goes to waste and no patient goes without.
          </p>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-foreground">
            Quick Links
          </h2>
          <ul className="space-y-2">
            {quickLinks.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className="text-sm text-muted transition-theme hover:text-primary">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-foreground">
            Contact
          </h2>
          <ul className="space-y-2">
            {contactItems.map(({ icon: Icon, label, href }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-muted">
                <Icon size={16} className="shrink-0 text-primary" />
                {href ? (
                  <a href={href} className="transition-theme hover:text-primary">
                    {label}
                  </a>
                ) : (
                  label
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-page py-4 text-xs text-subtle sm:flex-row">
          <p>© {year} Sanad. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="transition-theme hover:text-foreground">Privacy Policy</a>
            <a href="#" className="transition-theme hover:text-foreground">Terms of Use</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
