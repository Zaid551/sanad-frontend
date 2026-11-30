import type { Medicine } from "../types";
import {
  EXPIRY_CRITICAL_DAYS,
  EXPIRY_WARNING_DAYS,
  daysUntil,
  isLowStock,
} from "./expiry";

export type AlertSeverity = "critical" | "warning";

export interface Alert {
  id: string;
  type: "expiry" | "stock";
  severity: AlertSeverity;
  title: string;
  detail: string;
  medicine: Medicine;
}

/** Derives expiry and low-stock alerts from the current inventory. */
export function buildAlerts(medicines: Medicine[]): Alert[] {
  const alerts: Alert[] = [];

  for (const m of medicines) {
    const days = daysUntil(m.expiry);

    if (days < 0) {
      alerts.push({
        id: `${m.id}-expiry`,
        type: "expiry",
        severity: "critical",
        title: "Expired — remove from shelf",
        detail: `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago. ${m.quantity} ${m.unit} must not be dispensed.`,
        medicine: m,
      });
    } else if (days <= EXPIRY_CRITICAL_DAYS) {
      alerts.push({
        id: `${m.id}-expiry`,
        type: "expiry",
        severity: "critical",
        title: `Expires in ${days} day${days === 1 ? "" : "s"}`,
        detail: `${m.quantity} ${m.unit} left in batch ${m.batch}. Offer it to a nearby pharmacy before it is wasted.`,
        medicine: m,
      });
    } else if (days <= EXPIRY_WARNING_DAYS) {
      alerts.push({
        id: `${m.id}-expiry`,
        type: "expiry",
        severity: "warning",
        title: `Expires in ${days} days`,
        detail: `${m.quantity} ${m.unit} in batch ${m.batch}. Plan to use it or offer it on the exchange.`,
        medicine: m,
      });
    }

    if (m.quantity === 0) {
      alerts.push({
        id: `${m.id}-stock`,
        type: "stock",
        severity: "critical",
        title: "Out of stock",
        detail: `No ${m.name} left (minimum ${m.minThreshold}). Request it from nearby pharmacies.`,
        medicine: m,
      });
    } else if (isLowStock(m)) {
      alerts.push({
        id: `${m.id}-stock`,
        type: "stock",
        severity: "warning",
        title: "Low stock",
        detail: `Only ${m.quantity} ${m.unit} left (minimum ${m.minThreshold}).`,
        medicine: m,
      });
    }
  }

  const rank: Record<AlertSeverity, number> = { critical: 0, warning: 1 };
  return alerts.sort(
    (a, b) =>
      rank[a.severity] - rank[b.severity] ||
      daysUntil(a.medicine.expiry) - daysUntil(b.medicine.expiry),
  );
}
