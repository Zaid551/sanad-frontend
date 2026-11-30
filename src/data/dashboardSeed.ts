import type { Medicine, NetworkEntry } from "../types";
import { addDays } from "../utils/expiry";

/** Sample inventory for the MVP demo (Latakia countryside). Replaced by the API later. */
export function createSeedMedicines(): Medicine[] {
  const med = (
    id: string,
    name: string,
    batch: string,
    quantity: number,
    unit: Medicine["unit"],
    expiryInDays: number,
    minThreshold: number,
  ): Medicine => ({
    id,
    name,
    batch,
    quantity,
    unit,
    expiry: addDays(expiryInDays),
    minThreshold,
    listed: false,
  });

  return [
    med("m1", "Amoxicillin 500mg Caps", "BX-9921", 42, "Boxes", 240, 10),
    med("m2", "Metformin 850mg Tabs", "MT-4019", 18, "Boxes", 48, 8),
    med("m3", "Insulin Glargine 100U/ml", "IN-1102", 2, "Pens", 120, 6),
    med("m4", "Salbutamol Inhaler 100mcg", "SB-7731", 3, "Units", 150, 5),
    med("m5", "Azithromycin 250mg", "AZ-5501", 30, "Boxes", 300, 5),
    med("m6", "Ciprofloxacin 500mg", "CP-2089", 12, "Boxes", 19, 5),
    med("m7", "Paracetamol Infusion 10mg/ml", "PR-0041", 6, "Vials", -20, 4),
  ];
}

/**
 * Simulated neighbouring pharmacies on the shared exchange board.
 * Real registered accounts join the same board via their own requests/offers.
 */
export function createNetworkSeed(): NetworkEntry[] {
  const entry = (
    id: string,
    kind: NetworkEntry["kind"],
    from: string,
    fromName: string,
    fromArea: string,
    medicine: string,
    quantity: number,
    unit: NetworkEntry["unit"],
    urgency: NetworkEntry["urgency"],
    extra?: Partial<NetworkEntry>,
  ): NetworkEntry => ({
    id,
    from,
    fromName,
    fromArea,
    kind,
    medicine,
    quantity,
    unit,
    urgency,
    status: "open",
    createdAt: Date.now(),
    ...extra,
  });

  return [
    entry("net-e1", "request", "seed-alnoor", "Al-Noor Pharmacy", "Qardaha",
      "Amoxicillin 500mg", 6, "Boxes", "urgent", { note: "Urgent pediatric cases." }),
    entry("net-e2", "request", "seed-alamal", "Al-Amal Pharmacy", "Al-Haffah",
      "Azithromycin 250mg", 4, "Boxes", "normal"),
    entry("net-e4", "offer", "seed-alrahma", "Al-Rahma Pharmacy", "Slunfeh",
      "Metformin 500mg", 10, "Boxes", "normal", { expiry: addDays(70) }),
    entry("net-e5", "offer", "seed-alshifa", "Al-Shifa Pharmacy", "Jableh",
      "Ibuprofen 400mg", 20, "Boxes", "normal", { expiry: addDays(55) }),
  ];
}
