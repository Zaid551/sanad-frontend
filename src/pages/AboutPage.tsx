import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BadgeCheck,
  EyeOff,
  Network,
  PackagePlus,
  Pill,
  Repeat,
  ShieldCheck,
  Siren,
  TrendingDown,
  TriangleAlert,
  Truck,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import SectionHeading from "../components/ui/SectionHeading";
import { useReveal } from "../hooks/useReveal";

type Point = { icon: LucideIcon; title: string; text: string };

const pills = [
  { icon: Network, label: "Connected Pharmacies" },
  { icon: Bell, label: "Expiry Alerts" },
  { icon: Repeat, label: "Exchange Requests" },
];

const isolated: Point[] = [
  {
    icon: Pill,
    title: "Paper ledgers & shelf blind spots",
    text: "Forgotten boxes expire unnoticed while stock levels live in notebooks.",
  },
  {
    icon: TrendingDown,
    title: "Expired medicines",
    text: "Medicines go out of date in one pharmacy while others are running short.",
  },
  {
    icon: Truck,
    title: "Patients travel for basics",
    text: "Families go to the next town for a medicine that may be sitting in a nearby pharmacy.",
  },
  {
    icon: EyeOff,
    title: "No visibility between pharmacies",
    text: "Neighbouring villages cannot see each other's stock, so shortages repeat in parallel.",
  },
];

const connected: Point[] = [
  {
    icon: PackagePlus,
    title: "Digital inventory",
    text: "Each medicine is logged with quantity, batch and expiry date, with days left calculated automatically.",
  },
  {
    icon: Bell,
    title: "Alerts before expiry",
    text: "Warnings at 60 and 30 days, plus a low-stock alert, so action comes early.",
  },
  {
    icon: Repeat,
    title: "Exchange requests",
    text: "Ask nearby pharmacies for a missing medicine, or offer surplus stock before it expires.",
  },
  {
    icon: Siren,
    title: "Urgent requests stand out",
    text: "Requests for out-of-stock medicines are highlighted so neighbours see them first.",
  },
];

const mvp = [
  {
    icon: PackagePlus,
    title: "1. Add a medicine",
    text: "Name, quantity, batch number and expiry date in a simple form.",
    tag: "In the MVP",
  },
  {
    icon: Bell,
    title: "2. Get alerted",
    text: "Amber and red badges for batches nearing expiry and medicines running low.",
    tag: "In the MVP",
  },
  {
    icon: Repeat,
    title: "3. Request an exchange",
    text: "Send or answer a request between nearby pharmacies to cover shortages.",
    tag: "In the MVP",
  },
  {
    icon: ShieldCheck,
    title: "Planned next",
    text: "Pharmacist verification, batch traceability and delivery support once the core flow is proven.",
    tag: "Later phases",
  },
];

function PointList({ items, tone }: { items: Point[]; tone: "danger" | "primary" }) {
  const iconTone = tone === "danger" ? "text-danger" : "text-primary";
  return (
    <ul className="mt-5 space-y-3">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-3 rounded-xl bg-surface-secondary p-4">
          <Icon size={18} className={`mt-0.5 shrink-0 ${iconTone}`} />
          <div>
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-0.5 text-xs text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  const comparison = useReveal<HTMLElement>();
  const mvpScope = useReveal<HTMLElement>();
  const cta = useReveal<HTMLElement>();
  const revealClass = (v: boolean) =>
    `transition-all duration-700 ease-out ${v ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`;

  return (
    <>
{/* Hero: Story & Mission */}
<section className="relative animate-fade-up overflow-hidden border-b border-border bg-background">
  <img
    src="/images/sanad-about-village.jpg"
    alt=""
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-55 dark:opacity-35"
  />
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-0 bg-linear-to-r from-background/95 via-background/60 to-background/35 dark:from-background/92 dark:via-background/78 dark:to-background/55"
  />

  <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-8 px-page py-10 lg:grid-cols-[1.6fr_1fr] lg:gap-10 lg:py-14">
    <div>
      <span className="status-badge status-success">
        <BadgeCheck size={14} aria-hidden="true" /> Our Story &amp; Mission
      </span>

      <h1 className="mt-4 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
        Every Village Pharmacy,
        <span className="block text-primary">Connected in Care</span>
      </h1>

      <p className="mt-4 max-w-2xl text-base font-medium text-foreground/85 dark:text-muted">
        <strong className="text-foreground">Sanad</strong> (Arabic for &ldquo;support&rdquo; | سند) is a
        medicine inventory platform for rural pharmacies. Pharmacies in villages and remote
        areas often face sudden shortages of essential medicines, or pile up medicines that
        expire — because stock is managed on paper and pharmacies are not linked to each
        other.
      </p>

      <ul className="mt-5 flex flex-wrap gap-3">
        {pills.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="surface-card flex items-center gap-2 bg-surface/95 px-4 py-2 text-xs font-medium shadow-xs backdrop-blur-xs dark:bg-surface/90"
          >
            <Icon size={14} className="shrink-0 text-primary" aria-hidden="true" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="surface-card bg-surface/95 p-6 shadow-sm backdrop-blur-xs dark:bg-surface/92">
      <p className="text-[0.7rem] font-semibold uppercase tracking-widest text-muted">
        Pilot Region
      </p>
      <p className="mt-2 font-display text-4xl font-extrabold text-primary">Latakia</p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/85 dark:text-muted">
        We start with the pharmacies of the Latakia countryside — for example Jableh,
        Qardaha, Al-Haffah, Slunfeh and Kessab — then grow to other regions of Syria.
      </p>
      <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs">
        <span className="text-muted">Focus</span>
        <span className="font-semibold text-primary">Rural pharmacies</span>
      </div>
    </div>
  </div>
</section>
      {/* Comparison */}
      <section ref={comparison.ref} className={`mx-auto w-full max-w-7xl px-page py-section ${revealClass(comparison.visible)}`}>
        <SectionHeading
          eyebrow="The problem and the fix"
          title="Isolated Pharmacies vs Connected Pharmacies"
          description="How a village pharmacy works today compared to working with Sanad."
        />

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="surface-card flex flex-col p-6">
            <div className="flex items-center justify-between">
              <span className="status-badge status-danger">
                <TriangleAlert size={12} /> Today
              </span>
              <span className="text-xs text-muted">Paper-based, disconnected</span>
            </div>
            <h3 className="mt-4 text-xl font-bold">The Isolated Pharmacy</h3>
            <PointList items={isolated} tone="danger" />
            <p className="mt-5 flex items-center gap-2 rounded-lg bg-danger-soft px-4 py-3 text-xs font-medium text-danger-foreground">
              <TrendingDown size={14} /> Outcome: shortages and waste
            </p>
          </article>

          <article className="surface-card flex flex-col border-primary/30 p-6">
            <div className="flex items-center justify-between">
              <span className="status-badge status-success">
                <Waypoints size={12} /> With Sanad
              </span>
              <span className="text-xs text-muted">Digital, connected</span>
            </div>
            <h3 className="mt-4 text-xl font-bold">The Connected Pharmacy</h3>
            <PointList items={connected} tone="primary" />
            <p className="mt-5 flex items-center gap-2 rounded-lg bg-primary-soft px-4 py-3 text-xs font-medium text-primary">
              <ShieldCheck size={14} /> Outcome: fewer stockouts, less waste
            </p>
          </article>
        </div>
      </section>

      {/* MVP scope */}
      <section ref={mvpScope.ref} className={`bg-surface py-section ${revealClass(mvpScope.visible)}`}>
        <div className="mx-auto w-full max-w-7xl px-page">
          <SectionHeading
            eyebrow="MVP scope"
            title="A Simple Version That Solves a Daily Problem"
            description="Three actions — add a medicine, get an alert, request an exchange — small enough to build in 24 hours and clear enough to use every day."
          />

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mvp.map(({ icon: Icon, title, text, tag }) => (
              <article key={title} className="surface-card flex flex-col p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 text-base font-bold">{title}</h3>
                <p className="mt-2 flex-1 text-xs text-muted">{text}</p>
                <span
                  className={`status-badge mt-4 text-[0.65rem] ${
                    tag === "In the MVP" ? "status-success" : "status-info"
                  }`}
                >
                  {tag}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section ref={cta.ref} className={`mx-auto w-full max-w-7xl px-page py-section ${revealClass(cta.visible)}`}>
        <div className="surface-card flex flex-col gap-6 bg-primary-soft p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Pharmacy onboarding
            </p>
            <h2 className="mt-2 text-2xl font-bold">Do You Run a Village Pharmacy?</h2>
            <p className="mt-2 text-sm text-muted">
              Register your pharmacy, add your first medicines, and start seeing expiry alerts and
              exchange requests from pharmacies near you.
            </p>
          </div>
          <Link to="/login" className="btn-primary h-11 self-start md:self-auto">
            Register Your Pharmacy <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
