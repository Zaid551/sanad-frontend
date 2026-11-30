import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type {
  ExchangeEntry,
  ExchangeStatus,
  Medicine,
  NetworkEntry,
  NetworkStatus,
  Unit,
  Urgency,
} from "../../types";
import { createNetworkSeed, createSeedMedicines } from "../../data/dashboardSeed";
import { addDays, daysUntil } from "../../utils/expiry";
import { useAuth } from "../../context/AuthContext";

export type NewMedicine = Omit<Medicine, "id" | "listed">;
export type NewRequest = { medicine: string; quantity: number; unit: Unit; urgency: Urgency; note?: string };

interface DashboardContextValue {
  medicines: Medicine[];
  exchanges: ExchangeEntry[];
  addMedicine: (m: NewMedicine) => void;
  removeMedicine: (id: string) => void;
  offerMedicine: (id: string) => void;
  withdrawOffer: (entryId: string) => void;
  createRequest: (r: NewRequest) => void;
  respondIncoming: (entryId: string, decision: "accepted" | "declined") => void;
  claimOffer: (entryId: string) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const uid = () => crypto.randomUUID();
const norm = (s: string) => s.trim().toLowerCase();
const sameMedicine = (a: string, b: string) => norm(a).includes(norm(b)) || norm(b).includes(norm(a));

/* ---------- per-pharmacy inventory storage ---------- */

/** localStorage key scoped to one pharmacy account. */
const storageKey = (email: string) => `sanad-dashboard:${email.trim().toLowerCase()}`;

function loadMedicines(key: string): Medicine[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { medicines?: unknown };
    return Array.isArray(parsed.medicines) ? (parsed.medicines as Medicine[]) : null;
  } catch {
    return null;
  }
}

/** Legacy Phase-2 shape also stored `exchanges`; read them once for migration. */
function loadLegacyExchanges(key: string): ExchangeEntry[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { exchanges?: unknown };
    return Array.isArray(parsed.exchanges) ? (parsed.exchanges as ExchangeEntry[]) : [];
  } catch {
    return [];
  }
}

/* ---------- shared exchange board storage ---------- */

const NETWORK_KEY = "sanad-network";

function loadNetwork(): NetworkEntry[] | null {
  try {
    const raw = localStorage.getItem(NETWORK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NetworkEntry[]) : null;
  } catch {
    return null;
  }
}

function saveNetwork(list: NetworkEntry[]) {
  try {
    localStorage.setItem(NETWORK_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
}

/* ---------- network <-> view mapping ---------- */

const reqStatus = (s: NetworkStatus): ExchangeStatus => (s === "open" ? "pending" : s);

/** Convert a board entry into the ExchangeEntry shape the UI already understands. */
function toExchangeEntry(ne: NetworkEntry, me: string): ExchangeEntry | null {
  const base = {
    id: ne.id,
    medicine: ne.medicine,
    quantity: ne.quantity,
    unit: ne.unit,
    urgency: ne.urgency,
    note: ne.note,
    expiry: ne.expiry,
  };

  if (ne.from === me) {
    if (ne.kind === "request") {
      return {
        ...base,
        kind: "outgoing",
        pharmacy: "Nearby pharmacies",
        area: ne.fromArea,
        status: reqStatus(ne.status),
        senderName: ne.fromName,
        senderArea: ne.fromArea,
      };
    }
    return {
      ...base,
      kind: "own-offer",
      pharmacy: "Your pharmacy",
      area: ne.fromArea,
      status: ne.status === "open" ? "open" : ne.status,
      medicineId: ne.medicineId,
      senderName: ne.fromName,
      senderArea: ne.fromArea,
    };
  }

  if (ne.kind === "request") {
    if (ne.status === "open") {
      return { ...base, kind: "incoming", pharmacy: ne.fromName, area: ne.fromArea, status: "pending" };
    }
    if (ne.respondedBy === me && (ne.status === "accepted" || ne.status === "declined")) {
      return { ...base, kind: "incoming", pharmacy: ne.fromName, area: ne.fromArea, status: ne.status };
    }
    return null;
  }

  // offers from other pharmacies
  if (ne.status === "open") {
    return { ...base, kind: "nearby-offer", pharmacy: ne.fromName, area: ne.fromArea, status: "open" };
  }
  if (ne.status === "claimed" && ne.respondedBy === me) {
    return { ...base, kind: "nearby-offer", pharmacy: ne.fromName, area: ne.fromArea, status: "claimed" };
  }
  return null;
}

/** Convert a legacy per-pharmacy exchange into a board entry (one-time migration). */
function legacyToNetwork(e: ExchangeEntry, me: string, profile: { pharmacyName?: string; location?: string } | null): NetworkEntry {
  const isMine = e.kind === "outgoing" || e.kind === "own-offer";
  const kind: NetworkEntry["kind"] = e.kind === "outgoing" || e.kind === "incoming" ? "request" : "offer";
  const status: NetworkStatus =
    e.status === "pending" || e.status === "open" ? "open" : e.status === "claimed" ? "claimed" : e.status;
  const resolvedByMe = !isMine && (e.status === "accepted" || e.status === "declined" || e.status === "claimed");
  return {
    id: uid(),
    from: isMine ? me : `legacy-${norm(e.pharmacy)}`,
    fromName: isMine ? (e.senderName ?? profile?.pharmacyName ?? "Your pharmacy") : e.pharmacy,
    fromArea: isMine ? (e.senderArea ?? profile?.location ?? "") : e.area,
    kind,
    medicine: e.medicine,
    quantity: e.quantity,
    unit: e.unit,
    urgency: e.urgency,
    status,
    respondedBy: resolvedByMe ? me : undefined,
    note: e.note,
    expiry: e.expiry,
    medicineId: e.medicineId,
    createdAt: Date.now(),
  };
}

/** Total usable (non-expired) stock of a medicine, matched by name. */
export function availableStock(medicines: Medicine[], name: string): number {
  return medicines
    .filter((m) => sameMedicine(m.name, name) && daysUntil(m.expiry) >= 0)
    .reduce((sum, m) => sum + m.quantity, 0);
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const key = storageKey(profile?.email ?? "");
  const me = norm(profile?.email ?? "");

  const [medicines, setMedicines] = useState<Medicine[]>(() => loadMedicines(key) ?? createSeedMedicines());
  const [network, setNetwork] = useState<NetworkEntry[]>(() => {
    const base = loadNetwork() ?? createNetworkSeed();
    // One-time migration: fold legacy per-pharmacy exchanges into the shared board
    const legacy = loadLegacyExchanges(key);
    if (legacy.length === 0) return base;
    const merged = [...base];
    for (const e of legacy) {
      const ne = legacyToNetwork(e, me, profile);
      const dup = merged.some(
        (x) =>
          x.from === ne.from &&
          x.fromName === ne.fromName &&
          x.kind === ne.kind &&
          x.medicine === ne.medicine &&
          x.quantity === ne.quantity &&
          x.status === ne.status,
      );
      if (!dup) merged.push(ne);
    }
    return merged;
  });

  // Persist this pharmacy's inventory
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ medicines }));
    } catch {
      /* storage unavailable */
    }
  }, [key, medicines]);

  // Persist the shared exchange board
  useEffect(() => {
    saveNetwork(network);
  }, [network]);

  // What each page sees: the board mapped into the existing ExchangeEntry shape
  const exchanges = useMemo<ExchangeEntry[]>(
    () =>
      network.flatMap((ne) => {
        const view = toExchangeEntry(ne, me);
        return view ? [view] : [];
      }),
    [network, me],
  );

  const patchNetwork = (id: string, patch: Partial<NetworkEntry>) =>
    setNetwork((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const addMedicine: DashboardContextValue["addMedicine"] = (m) =>
    setMedicines((prev) => [{ ...m, id: uid(), listed: false }, ...prev]);

  const removeMedicine: DashboardContextValue["removeMedicine"] = (id) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    setNetwork((prev) => prev.filter((e) => e.medicineId !== id));
  };

  const offerMedicine: DashboardContextValue["offerMedicine"] = (id) => {
    const m = medicines.find((x) => x.id === id);
    if (!m || m.listed || m.quantity === 0 || !profile) return;
    setMedicines((prev) => prev.map((x) => (x.id === id ? { ...x, listed: true } : x)));
    setNetwork((prev) => [
      {
        id: uid(),
        from: me,
        fromName: profile.pharmacyName,
        fromArea: profile.location,
        kind: "offer",
        medicine: m.name,
        quantity: m.quantity,
        unit: m.unit,
        urgency: "normal",
        status: "open",
        expiry: m.expiry,
        medicineId: m.id,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const withdrawOffer: DashboardContextValue["withdrawOffer"] = (entryId) => {
    const entry = network.find((e) => e.id === entryId);
    if (!entry || entry.from !== me) return;
    setNetwork((prev) => prev.filter((e) => e.id !== entryId));
    if (entry?.medicineId) {
      setMedicines((prev) => prev.map((m) => (m.id === entry.medicineId ? { ...m, listed: false } : m)));
    }
  };

  const createRequest: DashboardContextValue["createRequest"] = (r) => {
    if (!profile) return;
    setNetwork((prev) => [
      {
        id: uid(),
        from: me,
        fromName: profile.pharmacyName,
        fromArea: profile.location,
        kind: "request",
        medicine: r.medicine,
        quantity: r.quantity,
        unit: r.unit,
        urgency: r.urgency,
        status: "open",
        note: r.note || undefined,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const respondIncoming: DashboardContextValue["respondIncoming"] = (entryId, decision) => {
    const entry = network.find((e) => e.id === entryId);
    if (!entry || entry.kind !== "request" || entry.from === me || entry.status !== "open") return;

    if (decision === "accepted") {
      // Hand over the batches closest to expiry first (FEFO).
      setMedicines((prev) => {
        const candidates = prev
          .filter((m) => sameMedicine(m.name, entry.medicine) && m.quantity > 0 && daysUntil(m.expiry) >= 0)
          .sort((a, b) => a.expiry.localeCompare(b.expiry));
        let remaining = entry.quantity;
        const taken = new Map<string, number>();
        for (const m of candidates) {
          if (remaining <= 0) break;
          const take = Math.min(m.quantity, remaining);
          taken.set(m.id, take);
          remaining -= take;
        }
        return prev.map((m) => (taken.has(m.id) ? { ...m, quantity: m.quantity - (taken.get(m.id) ?? 0) } : m));
      });
    }
    patchNetwork(entryId, { status: decision, respondedBy: me });
  };

  const claimOffer: DashboardContextValue["claimOffer"] = (entryId) => {
    const entry = network.find((e) => e.id === entryId);
    if (!entry || entry.kind !== "offer" || entry.from === me || entry.status !== "open") return;
    patchNetwork(entryId, { status: "claimed", respondedBy: me });
    setMedicines((prev) => [
      {
        id: uid(),
        name: entry.medicine,
        batch: `EXCH-${entry.id.slice(0, 4).toUpperCase()}`,
        quantity: entry.quantity,
        unit: entry.unit,
        expiry: entry.expiry ?? addDays(180),
        minThreshold: 5,
        listed: false,
      },
      ...prev,
    ]);
  };

  return (
    <DashboardContext.Provider
      value={{
        medicines,
        exchanges,
        addMedicine,
        removeMedicine,
        offerMedicine,
        withdrawOffer,
        createRequest,
        respondIncoming,
        claimOffer,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within a DashboardProvider");
  return ctx;
}
