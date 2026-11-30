import { useMemo } from "react";
import { BellRing, Hourglass, PackageMinus, Repeat, Send, ShieldCheck } from "lucide-react";
import { useDashboard } from "../dashboard/DashboardContext";
import EmptyState from "../../components/ui/EmptyState";
import { btnSm, btnSmPrimary } from "../../components/ui/buttons";
import { buildAlerts, type AlertSeverity } from "../../utils/alerts";
import { daysUntil } from "../../utils/expiry";
import type { Unit } from "../../types";

type Props = {
  onRequest: (prefill: { medicine: string; unit: Unit }) => void;
};

const severityStyle: Record<AlertSeverity, { box: string; icon: string; badge: string; label: string }> = {
  critical: {
    box: "border-danger/30 bg-danger-soft/40",
    icon: "bg-danger-soft text-danger",
    badge: "status-danger",
    label: "Critical",
  },
  warning: {
    box: "border-border bg-surface",
    icon: "bg-warning-soft text-warning",
    badge: "status-warning",
    label: "Warning",
  },
};

export default function AlertsTab({ onRequest }: Props) {
  const { medicines, offerMedicine } = useDashboard();
  const alerts = useMemo(() => buildAlerts(medicines), [medicines]);
  const critical = alerts.filter((a) => a.severity === "critical").length;

  if (alerts.length === 0) {
    return (
      <div className="surface-card">
        <EmptyState
          icon={<ShieldCheck size={22} />}
          title="All clear"
          text="No batches are close to expiry and no medicine is below its minimum stock."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        <span className="font-semibold text-danger">{critical} critical</span> ·{" "}
        <span className="font-semibold text-warning">{alerts.length - critical} warnings</span> — alerts fire at
        60 and 30 days before expiry and when stock reaches your minimum.
      </p>

      <ul className="grid gap-3 lg:grid-cols-2">
        {alerts.map((a) => {
          const s = severityStyle[a.severity];
          const Icon = a.type === "expiry" ? Hourglass : PackageMinus;
          const expired = daysUntil(a.medicine.expiry) < 0;
          return (
            <li
              key={a.id}
              className={`flex gap-4 rounded-card border border-l-4 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                a.severity === "critical" ? "border-l-danger" : "border-l-accent"
              } ${s.box}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.icon}`}>
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold">{a.medicine.name}</p>
                  <span className={`status-badge ${s.badge}`}>{s.label}</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold">{a.title}</p>
                <p className="mt-1 text-sm text-muted">{a.detail}</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {a.type === "expiry" && !expired && (
                    <button
                      type="button"
                      onClick={() => offerMedicine(a.medicine.id)}
                      disabled={a.medicine.listed || a.medicine.quantity === 0}
                      className={`${btnSmPrimary} disabled:opacity-50`}
                    >
                      <Repeat size={14} /> {a.medicine.listed ? "Offered on exchange" : "Offer on exchange"}
                    </button>
                  )}
                  {a.type === "stock" && (
                    <button
                      type="button"
                      onClick={() => onRequest({ medicine: a.medicine.name, unit: a.medicine.unit })}
                      className={btnSmPrimary}
                    >
                      <Send size={14} /> Request from nearby pharmacies
                    </button>
                  )}
                  {a.type === "expiry" && expired && (
                    <span className={`${btnSm} pointer-events-none`}>
                      <BellRing size={14} /> Remove it from Inventory
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
