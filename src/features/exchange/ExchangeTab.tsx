import type { ReactNode } from "react";
import { Check, Inbox, MapPin, Send, Store, Undo2, X } from "lucide-react";
import { availableStock, useDashboard } from "../dashboard/DashboardContext";
import { btnSm, btnSmPrimary } from "../../components/ui/buttons";
import { daysUntil, formatDate, toneClass, type Tone } from "../../utils/expiry";
import type { ExchangeEntry, ExchangeStatus } from "../../types";

const statusTone: Record<ExchangeStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "warning" },
  accepted: { label: "Accepted", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  open: { label: "Open", tone: "info" },
  claimed: { label: "Claimed", tone: "success" },
};

function Column({ title, icon, count, children }: { title: string; icon: ReactNode; count: number; children: ReactNode }) {
  return (
    <section className="surface-card flex flex-col">
      <header className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="flex items-center gap-2.5 text-base font-bold">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            title === "Incoming requests"
              ? "bg-info-soft text-info"
              : title === "Your requests & offers"
                ? "bg-primary-soft text-primary"
                : "bg-warning-soft text-warning"
          }`}>
            {icon}
          </span>
          {title}
        </h3>
        <span className="rounded-full bg-surface-secondary px-2 text-xs font-bold leading-5 text-muted">{count}</span>
      </header>
      <ul className="flex-1 space-y-3 p-4">{children}</ul>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <li className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">{text}</li>;
}

function Card({ entry, children }: { entry: ExchangeEntry; children?: ReactNode }) {
  const status = statusTone[entry.status];
  return (
    <li className="rounded-xl border border-border bg-surface-secondary/50 p-4 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold leading-snug">{entry.medicine}</p>
          <p className="text-sm text-muted">
            {entry.quantity} {entry.unit}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className={`status-badge ${toneClass[status.tone]}`}>{status.label}</span>
          {entry.urgency === "urgent" && <span className="status-badge status-danger">Urgent</span>}
        </div>
      </div>

      {entry.senderName && (
        <p className="mt-1 text-xs font-medium text-foreground">
          From {entry.senderName}
          {entry.senderArea && <span className="text-muted"> · {entry.senderArea}</span>}
        </p>
      )}
      {(entry.area || entry.pharmacy) && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <MapPin size={13} className="shrink-0" />
          {entry.pharmacy}
          {entry.area && ` · ${entry.area}`}
        </p>
      )}
      {entry.expiry && (
        <p className="mt-1 text-xs text-muted">
          Expires {formatDate(entry.expiry)} ({daysUntil(entry.expiry)}d left)
        </p>
      )}
      {entry.note && <p className="mt-2 text-xs italic text-muted">“{entry.note}”</p>}
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </li>
  );
}

export default function ExchangeTab({ onNewRequest }: { onNewRequest: () => void }) {
  const { medicines, exchanges, respondIncoming, claimOffer, withdrawOffer } = useDashboard();

  const incoming = exchanges.filter((e) => e.kind === "incoming");
  const mine = exchanges.filter((e) => e.kind === "outgoing" || e.kind === "own-offer");
  const nearby = exchanges.filter((e) => e.kind === "nearby-offer");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Ask nearby pharmacies for a missing medicine, answer their requests, or claim surplus stock.
        </p>
        <button type="button" onClick={onNewRequest} className="btn-primary h-10 shrink-0 text-sm">
          <Send size={16} /> New exchange request
        </button>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Column title="Incoming requests" icon={<Inbox size={18} />} count={incoming.length}>
          {incoming.length === 0 && <Empty text="No pharmacy is asking for stock right now." />}
          {incoming.map((e) => {
            const have = availableStock(medicines, e.medicine);
            const enough = have >= e.quantity;
            return (
              <Card key={e.id} entry={e}>
                {e.status === "pending" && (
                  <>
                    <button
                      type="button"
                      disabled={!enough}
                      onClick={() => respondIncoming(e.id, "accepted")}
                      className={`${btnSmPrimary} disabled:opacity-40`}
                    >
                      <Check size={14} /> Approve transfer
                    </button>
                    <button type="button" onClick={() => respondIncoming(e.id, "declined")} className={btnSm}>
                      <X size={14} /> Decline
                    </button>
                    <p className={`w-full text-xs ${enough ? "text-muted" : "font-medium text-danger"}`}>
                      {enough
                        ? `In your stock: ${have} (oldest batch is sent first)`
                        : `Not enough stock — you have ${have}.`}
                    </p>
                  </>
                )}
              </Card>
            );
          })}
        </Column>

        <Column title="Your requests & offers" icon={<Send size={18} />} count={mine.length}>
          {mine.length === 0 && <Empty text="Nothing yet. Send a request or offer stock from Inventory." />}
          {mine.map((e) => (
            <Card key={e.id} entry={e}>
              {e.kind === "own-offer" ? (
                e.status === "open" ? (
                  <button type="button" onClick={() => withdrawOffer(e.id)} className={btnSm}>
                    <Undo2 size={14} /> Withdraw offer
                  </button>
                ) : (
                  <p className="text-xs text-muted">
                    {e.status === "claimed" ? "Claimed by a nearby pharmacy." : "Offer closed."}
                  </p>
                )
              ) : (
                <p className="text-xs text-muted">
                  {e.status === "pending" ? "Waiting for a pharmacy to respond." : "A nearby pharmacy responded."}
                </p>
              )}
              <p className="w-full text-[0.7rem] font-semibold uppercase tracking-wider text-subtle">
                {e.kind === "own-offer" ? "Surplus offer" : "Your request"}
              </p>
            </Card>
          ))}
        </Column>

        <Column title="Nearby surplus" icon={<Store size={18} />} count={nearby.length}>
          {nearby.length === 0 && <Empty text="No surplus offers nearby right now." />}
          {nearby.map((e) => (
            <Card key={e.id} entry={e}>
              {e.status === "open" ? (
                <button type="button" onClick={() => claimOffer(e.id)} className={btnSmPrimary}>
                  <Check size={14} /> Claim for my stock
                </button>
              ) : (
                <span className="flex items-center gap-1 text-xs text-muted">
                  Added to your inventory
                </span>
              )}
            </Card>
          ))}
        </Column>
      </div>
    </div>
  );
}
