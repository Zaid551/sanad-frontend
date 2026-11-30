import type { Medicine } from "../types";
import { daysUntil } from "./expiry";

export type OutlookBucket = {
  id: string;
  label: string;
  tone: "danger" | "warning" | "primary";
  batches: number;
};

/** Counts batches by how soon they expire (used by the Overview chart). */
export function expiryOutlook(medicines: Medicine[]): OutlookBucket[] {
  const buckets: OutlookBucket[] = [
    { id: "expired", label: "Expired", tone: "danger", batches: 0 },
    { id: "30", label: "≤ 30 days", tone: "danger", batches: 0 },
    { id: "60", label: "31–60 days", tone: "warning", batches: 0 },
    { id: "90", label: "61–90 days", tone: "primary", batches: 0 },
    { id: "90+", label: "90+ days", tone: "primary", batches: 0 },
  ];
  for (const m of medicines) {
    const d = daysUntil(m.expiry);
    const i = d < 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : d <= 90 ? 3 : 4;
    buckets[i].batches += 1;
  }
  return buckets;
}
