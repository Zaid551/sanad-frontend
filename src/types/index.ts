export const UNITS = ["Boxes", "Units", "Vials", "Pens", "Bottles"] as const;
export type Unit = (typeof UNITS)[number];

export interface Medicine {
  id: string;
  name: string;
  batch: string;
  quantity: number;
  unit: Unit;
  /** ISO date: yyyy-mm-dd */
  expiry: string;
  /** Alert when quantity falls to or below this number */
  minThreshold: number;
  /** True while the pharmacy has offered this stock on the exchange */
  listed: boolean;
}

export type ExchangeKind = "incoming" | "outgoing" | "nearby-offer" | "own-offer";
export type ExchangeStatus = "pending" | "accepted" | "declined" | "open" | "claimed";
export type Urgency = "normal" | "urgent";

export interface ExchangeEntry {
  id: string;
  kind: ExchangeKind;
  medicine: string;
  quantity: number;
  unit: Unit;
  /** The other pharmacy (or "Nearby pharmacies" for broadcast requests) */
  pharmacy: string;
  area: string;
  urgency: Urgency;
  status: ExchangeStatus;
  note?: string;
  /** Expiry of offered stock (offers only) */
  expiry?: string;
  /** Source medicine for own offers */
  medicineId?: string;
  /** Pharmacy that sent this entry (own outgoing requests / own offers) */
  senderName?: string;
  senderArea?: string;
}

/** Entry on the shared exchange board (localStorage "sanad-network"). */
export type NetworkKind = "request" | "offer";
export type NetworkStatus = "open" | "accepted" | "declined" | "claimed";

export interface NetworkEntry {
  id: string;
  /** Account email (normalized) of the sender, or "seed-*"/"legacy-*" for simulated pharmacies */
  from: string;
  fromName: string;
  fromArea: string;
  kind: NetworkKind;
  medicine: string;
  quantity: number;
  unit: Unit;
  urgency: Urgency;
  status: NetworkStatus;
  /** Account that accepted/declined/claimed this entry (keeps it visible to them) */
  respondedBy?: string;
  note?: string;
  expiry?: string;
  /** Set on own offers so withdraw can unlist the medicine */
  medicineId?: string;
  createdAt: number;
}
