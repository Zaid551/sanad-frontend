import type { Medicine } from "../types";

const DAY_MS = 86_400_000;

export const EXPIRY_CRITICAL_DAYS = 30;
export const EXPIRY_WARNING_DAYS = 60;

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** ISO date `days` from today (negative = in the past). */
export function addDays(days: number): string {
  const now = new Date();
  return toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

/** Whole days from today until the ISO date (negative if already passed). */
export function daysUntil(iso: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parseLocalDate(iso).getTime() - today.getTime()) / DAY_MS);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parseLocalDate(iso));
}

export type Tone = "success" | "warning" | "danger" | "info";

export function isLowStock(m: Medicine): boolean {
  return m.quantity <= m.minThreshold;
}

export function isExpiringSoon(m: Medicine): boolean {
  const d = daysUntil(m.expiry);
  return d >= 0 && d <= EXPIRY_WARNING_DAYS;
}

export function isExpired(m: Medicine): boolean {
  return daysUntil(m.expiry) < 0;
}

/** The single most important status to show in a table row. */
export function medicineStatus(m: Medicine): { label: string; tone: Tone } {
  const days = daysUntil(m.expiry);
  if (days < 0) return { label: "Expired", tone: "danger" };
  if (m.quantity === 0) return { label: "Out of stock", tone: "danger" };
  if (days <= EXPIRY_CRITICAL_DAYS) return { label: `Expires in ${days}d`, tone: "danger" };
  if (isLowStock(m)) return { label: "Low stock", tone: "warning" };
  if (days <= EXPIRY_WARNING_DAYS) return { label: "Expiring soon", tone: "warning" };
  return { label: "Available", tone: "success" };
}

export function daysLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}d ago`;
  if (days === 0) return "today";
  return `${days}d left`;
}

export const toneClass: Record<Tone, string> = {
  success: "status-success",
  warning: "status-warning",
  danger: "status-danger",
  info: "status-info",
};
