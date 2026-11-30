import { Link } from "react-router-dom";
import type { CSSProperties } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Hourglass,
  Inbox,
  MapPin,
  Package,
  PackageMinus,
  Plus,
  Repeat,
  Send,
  ShieldCheck,
  Store,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useDashboard } from "../../features/dashboard/DashboardContext";
import { useDashboardActions } from "../../features/dashboard/outletContext";
import { buildAlerts } from "../../utils/alerts";
import { daysLabel, daysUntil, formatDate, isExpiringSoon, isLowStock, toneClass, type Tone } from "../../utils/expiry";
import { expiryOutlook, type OutlookBucket } from "../../utils/outlook";
import { useReveal } from "../../hooks/useReveal";
import type { ExchangeEntry, ExchangeStatus } from "../../types";

type CardTone = "primary" | "warning" | "danger" | "info";

const toneBox: Record<CardTone, string> = {
  primary: "bg-primary-soft text-primary",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
};

function StatCard({
  to,
  icon: Icon,
  label,
  value,
  hint,
  tone,
  style,
}: {
  to: string;
  icon: LucideIcon;
  label: string;
  value: number;
  hint: string;
  tone: CardTone;
  style?: CSSProperties;
}) {
  return (
    <Link
      to={to}
      style={style}
      className="surface-card animate-fade-up group block p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneBox[tone]}`}>
          <Icon size={20} />
        </span>
        <ArrowUpRight size={16} className="text-subtle opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <p className="mt-4 text-sm font-semibold text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold leading-none">{value}</p>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </Link>
  );
}

const barColor: Record<OutlookBucket["tone"], string> = {
  danger: "bg-danger",
  warning: "bg-accent",
  primary: "bg-primary/70",
};

const exchangeStatus: Record<ExchangeStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "warning" },
  accepted: { label: "Accepted", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  open: { label: "Open", tone: "info" },
  claimed: { label: "Claimed", tone: "success" },
};

const kindMeta: Record<ExchangeEntry["kind"], { label: string; icon: LucideIcon; tone: CardTone }> = {
  incoming: { label: "Incoming request", icon: Inbox, tone: "info" },
  outgoing: { label: "Your request", icon: Send, tone: "primary" },
  "own-offer": { label: "Your surplus offer", icon: Repeat, tone: "primary" },
  "nearby-offer": { label: "Nearby surplus", icon: Store, tone: "warning" },
};

function exchangeSubtitle(e: ExchangeEntry): string {
  switch (e.kind) {
    case "incoming":
      return `From ${e.pharmacy}${e.area ? ` · ${e.area}` : ""}`;
    case "outgoing":
      return "Broadcast to nearby pharmacies";
    case "own-offer":
      return "Visible to nearby pharmacies";
    case "nearby-offer":
      return `${e.pharmacy}${e.area ? ` · ${e.area}` : ""}`;
  }
}

export default function OverviewPage() {
  const { medicines, exchanges } = useDashboard();
  const { profile } = useAuth();
  const { openAddMedicine, openRequest } = useDashboardActions();
  const charts = useReveal<HTMLDivElement>();
  const bottom = useReveal<HTMLDivElement>();
  const revealClass = (v: boolean) =>
    `transition-all duration-700 ease-out ${v ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`;

  const alerts = buildAlerts(medicines);
  const outlook = expiryOutlook(medicines);
  const maxBatches = Math.max(1, ...outlook.map((b) => b.batches));
  const pendingIncoming = exchanges.filter((e) => e.kind === "incoming" && e.status === "pending").length;
  const pendingOutgoing = exchanges.filter((e) => e.kind === "outgoing" && e.status === "pending").length;

  // Inventory status buckets (each batch counted once, most urgent first)
  const inv = { expired: 0, expiring: 0, low: 0, available: 0 };
  for (const m of medicines) {
    const d = daysUntil(m.expiry);
    if (d < 0) inv.expired += 1;
    else if (d <= 60) inv.expiring += 1;
    else if (isLowStock(m)) inv.low += 1;
    else inv.available += 1;
  }
  const invTotal = Math.max(1, medicines.length);
  const invRows: { label: string; count: number; bar: string; text: string }[] = [
    { label: "Expired", count: inv.expired, bar: "bg-danger", text: "text-danger" },
    { label: "Expiring ≤ 60d", count: inv.expiring, bar: "bg-accent", text: "text-warning" },
    { label: "Low stock", count: inv.low, bar: "bg-info", text: "text-info" },
    { label: "Available", count: inv.available, bar: "bg-primary", text: "text-primary" },
  ];

  const recent = exchanges.slice(0, 5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = profile?.pharmacistName?.trim().split(/\s+/)[0];

  return (
    <div className="animate-fade-up space-y-6">
      {/* Welcome */}
      <section className="surface-card relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary-soft blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">
              {greeting}
              {firstName ? `, ${firstName}` : ""}
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {profile?.pharmacyName ?? "Pharmacy Overview"}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
              <MapPin size={14} className="shrink-0 text-primary" />
              <span className="truncate">{profile?.location ?? "Sanad workspace"}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openAddMedicine} className="btn-primary">
              <Plus size={16} /> Add medicine
            </button>
            <button type="button" onClick={() => openRequest()} className="btn-secondary">
              <Send size={16} /> Request stock
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          style={{ animationDelay: "60ms" }}
          to="/dashboard/inventory"
          icon={Package}
          tone="primary"
          label="Medicines tracked"
          value={medicines.length}
          hint="Batches in your inventory"
        />
        <StatCard
          style={{ animationDelay: "120ms" }}
          to="/dashboard/alerts"
          icon={Hourglass}
          tone="warning"
          label="Expiring in 60 days"
          value={medicines.filter(isExpiringSoon).length}
          hint="Offer them before they expire"
        />
        <StatCard
          style={{ animationDelay: "180ms" }}
          to="/dashboard/alerts"
          icon={PackageMinus}
          tone="danger"
          label="Low or out of stock"
          value={medicines.filter(isLowStock).length}
          hint="Request from nearby pharmacies"
        />
        <StatCard
          style={{ animationDelay: "240ms" }}
          to="/dashboard/exchange"
          icon={ArrowLeftRight}
          tone="info"
          label="Open exchanges"
          value={pendingIncoming + pendingOutgoing}
          hint={`${pendingIncoming} incoming · ${pendingOutgoing} outgoing`}
        />
      </div>

      <div ref={charts.ref} className={`grid gap-4 lg:grid-cols-[1.6fr_1fr] ${revealClass(charts.visible)}`}>
        {/* Expiry outlook chart */}
        <section className="surface-card p-6">
          <h2 className="text-lg font-bold">Expiry outlook</h2>
          <p className="mt-1 text-sm text-muted">How many batches expire in each time window</p>

          <div className="mt-6 rounded-xl bg-surface-secondary/50 px-4 pb-4 pt-6">
            <div
              className="flex h-44 items-end gap-3 sm:gap-5"
              role="img"
              aria-label="Bar chart of batches by days until expiry"
            >
              {outlook.map((b) => (
                <div key={b.id} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-sm font-bold">{b.batches}</span>
                  <div
                    className={`w-full max-w-14 rounded-t-lg transition-all ${barColor[b.tone]}`}
                    style={{ height: `${Math.max(b.batches === 0 ? 0 : 8, (b.batches / maxBatches) * 78)}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex gap-3 sm:gap-5">
            {outlook.map((b) => (
              <p key={b.id} className="flex-1 text-center text-xs text-muted">
                {b.label}
              </p>
            ))}
          </div>
        </section>

        {/* Needs attention */}
        <section className="surface-card flex flex-col p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Needs attention</h2>
            <Link to="/dashboard/alerts" className="flex items-center gap-1 text-xs font-semibold text-primary">
              View all <ArrowRight size={12} />
            </Link>
          </div>

          {alerts.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center text-sm text-muted">
              <ShieldCheck size={26} className="mb-2 text-primary" />
              All clear — nothing needs action.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {alerts.slice(0, 4).map((a) => {
                const expired = daysUntil(a.medicine.expiry) < 0;
                return (
                  <li key={a.id} className="flex items-start gap-3">
                    <span
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${a.severity === "critical" ? "bg-danger" : "bg-accent"}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{a.medicine.name}</p>
                      <p className="truncate text-xs text-muted">{a.title}</p>
                    </div>
                    {!expired && a.type === "expiry" && (
                      <span className="shrink-0 rounded-full bg-surface-secondary px-2 py-0.5 text-[0.7rem] font-semibold text-muted">
                        {formatDate(a.medicine.expiry)} · {daysLabel(daysUntil(a.medicine.expiry))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div ref={bottom.ref} className={`grid gap-4 lg:grid-cols-[1fr_1.4fr] ${revealClass(bottom.visible)}`}>
        {/* Inventory status */}
        <section className="surface-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Inventory status</h2>
              <p className="mt-1 text-sm text-muted">{medicines.length} batches tracked</p>
            </div>
            <Link to="/dashboard/inventory" className="flex items-center gap-1 text-xs font-semibold text-primary">
              Manage <ArrowRight size={12} />
            </Link>
          </div>

          {/* Stacked proportion bar */}
          <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-surface-secondary">
            {invRows.map(
              (r) =>
                r.count > 0 && (
                  <div
                    key={r.label}
                    className={r.bar}
                    style={{ width: `${(r.count / invTotal) * 100}%` }}
                    title={`${r.label}: ${r.count}`}
                  />
                ),
            )}
          </div>

          <ul className="mt-5 space-y-3">
            {invRows.map((r) => (
              <li key={r.label} className="flex items-center gap-3 text-sm">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${r.bar}`} />
                <span className="flex-1 text-muted">{r.label}</span>
                <span className={`font-bold ${r.text}`}>{r.count}</span>
                <span className="w-10 text-right text-xs text-subtle">{Math.round((r.count / invTotal) * 100)}%</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Recent exchange activity */}
        <section className="surface-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Recent exchange activity</h2>
              <p className="mt-1 text-sm text-muted">Latest requests and surplus offers on the network</p>
            </div>
            <Link to="/dashboard/exchange" className="flex items-center gap-1 text-xs font-semibold text-primary">
              Open exchange <ArrowRight size={12} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center text-sm text-muted">
              <Store size={24} className="mb-2 text-subtle" />
              No exchange activity yet — send a request or offer surplus stock.
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recent.map((e) => {
                const meta = kindMeta[e.kind];
                const Icon = meta.icon;
                const status = exchangeStatus[e.status];
                return (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary/40 px-4 py-3"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toneBox[meta.tone]}`}>
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {e.medicine} · {e.quantity} {e.unit}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {meta.label} — {exchangeSubtitle(e)}
                      </p>
                    </div>
                    <span className={`status-badge shrink-0 ${toneClass[status.tone]}`}>{status.label}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
