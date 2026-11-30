/** Compact buttons for table rows and cards (complements .btn-primary / .btn-secondary). */
const base =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors disabled:pointer-events-none";

export const btnSm = `${base} border border-border bg-surface hover:bg-surface-secondary`;
export const btnSmPrimary = `${base} bg-primary text-primary-foreground hover:bg-primary-hover`;
export const btnSmDanger = `${base} border border-transparent text-danger hover:bg-danger-soft`;
