/** Suspense fallback — keeps the app shell visible while a lazy chunk loads. */
export default function PageLoader({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`} role="status" aria-label="Loading">
      <div className="flex flex-col items-center gap-3 text-muted">
        <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
        <span className="text-[0.7rem] font-bold uppercase tracking-widest">Loading</span>
      </div>
    </div>
  );
}
