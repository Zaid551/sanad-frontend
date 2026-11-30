import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CircleCheck,
  CirclePlay,
  Clock,
  MapPin,
  Network,
  Package,
  ScanLine,
  TriangleAlert,
  Truck,
  Activity,
} from "lucide-react";
import SectionHeading from "../components/ui/SectionHeading";
import { useReveal } from "../hooks/useReveal";

type Tone = "success" | "warning" | "danger" | "info";

const toneClass: Record<Tone, string> = {
  success: "status-success",
  warning: "status-warning",
  danger: "status-danger",
  info: "status-info",
};

const heroStats = [
  { value: "60 / 30d", label: "Expiry alert windows" },
  { value: "1 tap", label: "Exchange request" },
  { value: "Nearby", label: "Pharmacy matching" },
];

const painPoints = [
  {
    icon: ScanLine,
    title: "Paper-based inventory",
    text: "Ledgers and notebooks hide what is on the shelf and when it expires.",
  },
  {
    icon: Network,
    title: "No link between pharmacies",
    text: "A village pharmacy cannot see what its neighbour has in stock.",
  },
  {
    icon: TriangleAlert,
    title: "Shortages and expired stock",
    text: "Essential medicines run out in one place while they expire unused in another.",
  },
];

const steps: {
  icon: typeof ScanLine;
  title: string;
  text: string;
  link: string;
  preview: ReactNode;
}[] = [
  {
    icon: ScanLine,
    title: "Rapid Batch & Expiry Entry",
    text: "Add a medicine with its quantity, batch and expiry date. Days left are calculated automatically, so nothing sits forgotten on the back shelf.",
    link: "Add medicine",
    preview: (
      <div className="rounded-lg bg-surface-secondary p-3">
        <div className="flex justify-between text-xs">
          <span className="font-semibold">Insulin Glargine 100U</span>
          <span className="text-muted">Lot #99834</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-border">
          <div className="h-full w-4/5 rounded-full bg-primary" />
        </div>
        <p className="mt-1.5 text-right text-[0.7rem] text-muted">182 days left</p>
      </div>
    ),
  },
  {
    icon: Bell,
    title: "Expiry & Low-Stock Alerts",
    text: "Amber and red badges warn you 60 and 30 days before a batch expires, and when a medicine drops below your minimum quantity.",
    link: "Get alerted in time",
    preview: (
      <div className="flex flex-wrap gap-2 rounded-lg bg-surface-secondary p-3">
        <span className="status-badge status-warning">60d Amber Threshold</span>
        <span className="status-badge status-danger">30d Critical</span>
      </div>
    ),
  },
  {
    icon: Truck,
    title: "Nearby Pharmacy Exchange Request",
    text: "Missing a medicine? Send an exchange request to nearby pharmacies. Have surplus close to expiry? Offer it before it is wasted.",
    link: "Request or offer stock",
    preview: (
      <div className="flex items-center justify-between rounded-lg bg-surface-secondary p-3 text-xs">
        <span className="flex items-center gap-1.5 text-muted">
          <MapPin size={14} /> Pharmacies nearby (sample)
        </span>
        <span className="status-badge status-info">7 Ready</span>
      </div>
    ),
  },
];

type BoardRow = {
  medicine: string;
  meta: string;
  from: string;
  to: string;
  distance: string;
  quantity: string;
  batch: { label: string; tone: Tone };
  state: { label: string; tone: Tone };
  urgent?: boolean;
};

const board: BoardRow[] = [
  {
    medicine: "Salbutamol Inhaler 100mcg",
    meta: "Batch #SAL-772",
    from: "Jableh Pharmacy",
    to: "Qardaha Pharmacy",
    distance: "Latakia countryside",
    quantity: "12 Units",
    batch: { label: "48d Remaining", tone: "warning" },
    state: { label: "Exchanged", tone: "success" },
  },
  {
    medicine: "Metformin 500mg",
    meta: "Batch #GLU-901",
    from: "Al-Haffah Pharmacy",
    to: "Slunfeh Pharmacy",
    distance: "Latakia countryside",
    quantity: "40 Boxes",
    batch: { label: "90d Shelf Window", tone: "info" },
    state: { label: "Completed", tone: "info" },
  },
  {
    medicine: "Ceftriaxone 1g Vials",
    meta: "Out of stock",
    from: "Open request",
    to: "Kessab Pharmacy",
    distance: "Needs a nearby pharmacy",
    quantity: "8 Vials Needed",
    batch: { label: "Zero Units in Stock", tone: "danger" },
    state: { label: "Fulfill Request", tone: "warning" },
    urgent: true,
  },
];

export default function HomePage() {
  const problem = useReveal<HTMLElement>();
  const howItWorks = useReveal<HTMLElement>();
  const liveNetwork = useReveal<HTMLElement>();
  const cta = useReveal<HTMLElement>();
  const revealClass = (v: boolean) =>
    `transition-all duration-700 ease-out ${v ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`;

  return (
    <>
{/* Hero: Main */}
<section className="animate-fade-up bg-linear-to-b from-primary-soft/60 to-background">
  <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-page py-8 lg:grid-cols-[1.05fr_1fr] lg:py-12">
    <div>
      <span className="status-badge status-success">
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
        MVP for village pharmacies in the Latakia countryside
      </span>

      <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-5xl">
        Zero Stockouts.
        <span className="block text-primary">Zero Medicine Waste.</span>
        Powered by Nearby Pharmacies.
      </h1>

      <p className="mt-3 max-w-xl text-base text-muted">
        Sanad (سند) helps village pharmacies track their medicine stock, get warned before
        expiry, and request missing medicines from nearby pharmacies — replacing paper
        ledgers and closing the gap between pharmacies.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link to="/login" className="btn-primary h-11">
          Get Started <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link to="/#how-it-works" className="btn-secondary h-11">
          <CirclePlay size={16} aria-hidden="true" /> How It Works
        </Link>
      </div>

      <dl className="mt-7 grid max-w-lg grid-cols-3 gap-3">
        {heroStats.map((s) => (
          <div key={s.label} className="surface-card px-4 py-3">
            <dd className="font-display text-xl font-bold text-primary">{s.value}</dd>
            <dt className="text-xs text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>
    </div>

    <div className="surface-card p-5 shadow-lg sm:p-6">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <Activity size={16} className="text-primary" aria-hidden="true" /> Exchange Request (sample)
        </span>
        <span className="status-badge status-success">In Progress</span>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-border">
        <img
          src="/images/sanad-rural-pharmacy.jpg"
          alt="Pharmacist organizing medicine boxes on shelves"
          className="h-28 w-full object-cover"
        />
      </div>

      <div className="mt-4 rounded-xl border border-border bg-surface-secondary p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold">
              Amoxicillin 500mg{" "}
              <span className="status-badge status-warning ms-1 align-middle">14 boxes</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              Batch #AMX-2024-99 · Jableh Pharmacy
            </p>
          </div>
          <span className="status-badge status-warning shrink-0">
            <Clock size={12} aria-hidden="true" /> 45d left
          </span>
        </div>

        <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-center gap-3 text-xs">
          <div>
            <p className="text-[0.65rem] uppercase tracking-wide text-subtle">Origin</p>
            <p className="font-semibold">Jableh Pharmacy</p>
          </div>
          <div className="text-center">
            <p className="mb-1 text-[0.65rem] text-muted">Transfer in progress</p>
            <div className="h-1.5 rounded-full bg-border">
              <div className="h-full w-3/5 rounded-full bg-secondary" />
            </div>
          </div>
          <div className="text-right">
            <p className="text-[0.65rem] uppercase tracking-wide text-subtle">Destination</p>
            <p className="font-semibold">Qardaha Pharmacy</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-success">
            <CircleCheck size={14} aria-hidden="true" /> Accepted &amp; Ready
          </span>
          <span className="text-subtle">Just now</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-primary-soft p-4">
          <p className="font-display text-xl font-bold text-primary">7</p>
          <p className="text-xs text-muted">Nearby Pharmacies</p>
        </div>
        <div className="rounded-xl bg-primary-soft p-4">
          <p className="font-display text-xl font-bold text-primary">3</p>
          <p className="text-xs text-muted">Batches Expiring Soon</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-linear-to-br from-primary to-primary-active p-4 text-primary-foreground">
        <MapPin size={22} className="shrink-0" aria-hidden="true" />
        <p className="text-xs font-medium">
          Sample data · Latakia countryside, Syria
        </p>
      </div>
    </div>
  </div>
</section>

      {/* ───────── Problem + compliance ───────── */}
      <section ref={problem.ref} className={`mx-auto w-full max-w-7xl px-page py-section ${revealClass(problem.visible)}`}>
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="surface-card flex gap-4 p-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <MapPin size={20} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-danger">
                The everyday problem
              </p>
              <p className="mt-1 text-lg font-bold">
                When a village pharmacy runs out of an essential medicine, patients travel to the
                next town — while a pharmacy nearby may hold the same medicine until it expires.
              </p>
              <p className="mt-2 text-sm text-muted">
                Sanad connects nearby pharmacies so missing and surplus stock can find each other
                before it is too late.
              </p>
            </div>
          </div>

          <ul className="grid gap-3">
            {painPoints.map(({ icon: Icon, title, text }) => (
              <li key={title} className="surface-card flex items-start gap-3 p-4">
                <Icon size={18} className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section ref={howItWorks.ref} id="how-it-works" className={`scroll-mt-24 bg-surface py-section ${revealClass(howItWorks.visible)}`}>
        <div className="mx-auto w-full max-w-7xl px-page">
          <SectionHeading
            align="center"
            eyebrow="Simple 3-step MVP"
            title="How Sanad Secures Community Stock"
            description="Built for busy village counters: add a medicine, get alerted, request an exchange."
          />

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text, link, preview }, i) => (
              <article key={title} className="surface-card flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft font-display font-bold text-primary">
                    {i + 1}
                  </span>
                  <Icon size={20} className="text-muted" />
                </div>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted">{text}</p>
                <div className="mt-5">{preview}</div>
                <p className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary">
                  {link} <ArrowRight size={12} />
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Live network board ───────── */}
      <section ref={liveNetwork.ref} id="live-network" className={`mx-auto w-full max-w-7xl scroll-mt-24 px-page py-section ${revealClass(liveNetwork.visible)}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Latakia · sample data"
            title="Recent Exchanges & Open Requests"
          />
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="hidden md:inline">Latakia Governorate, Syria</span>
            <Link to="/login" className="btn-secondary h-9 text-xs">
              Sign in to see your area <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="surface-card mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[0.7rem] uppercase tracking-wider text-subtle">
                <th className="px-5 py-3 font-semibold">Medicine & Strength</th>
                <th className="px-5 py-3 font-semibold">Route / Requesting Pharmacy</th>
                <th className="px-5 py-3 font-semibold">Quantity</th>
                <th className="px-5 py-3 font-semibold">Batch Status</th>
                <th className="px-5 py-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {board.map((r) => (
                <tr
                  key={r.medicine}
                  className={`border-b border-border last:border-0 ${r.urgent ? "bg-danger-soft/40" : ""}`}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          r.urgent ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary"
                        }`}
                      >
                        {r.urgent ? <TriangleAlert size={16} /> : <Package size={16} />}
                      </span>
                      <div>
                        <p className="font-semibold">{r.medicine}</p>
                        <p className={`text-xs ${r.urgent ? "font-medium text-danger" : "text-muted"}`}>
                          {r.meta}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium">
                      {r.from} <span className="text-subtle">→</span> {r.to}
                    </p>
                    <p className="text-xs text-muted">{r.distance}</p>
                  </td>
                  <td className="px-5 py-4 font-medium">{r.quantity}</td>
                  <td className="px-5 py-4">
                    <span className={`status-badge ${toneClass[r.batch.tone]}`}>{r.batch.label}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className={`status-badge ${toneClass[r.state.tone]}`}>{r.state.label}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section ref={cta.ref} className={`mx-auto w-full max-w-7xl px-page pb-section ${revealClass(cta.visible)}`}>
        <div className="rounded-3xl bg-linear-to-br from-primary to-primary-active p-8 text-primary-foreground shadow-lg sm:p-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            For rural pharmacies
          </span>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold text-primary-foreground sm:text-4xl">
            Bring Your Pharmacy Onto Sanad
          </h2>
          <p className="mt-3 max-w-2xl text-primary-foreground/85">
            Register your pharmacy, add your first medicines, and start receiving expiry alerts and exchange requests from pharmacies near you.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/login"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-foreground px-5 text-sm font-semibold text-primary transition hover:opacity-90"
            >
              Register Your Pharmacy <ArrowRight size={16} />
            </Link>
            <span className="flex items-center gap-1.5 text-xs font-medium">
              <CircleCheck size={14} /> Built for village pharmacies
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium">
              <CircleCheck size={14} /> Simple setup
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
