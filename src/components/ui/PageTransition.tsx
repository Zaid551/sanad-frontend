import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";

/**
 * Replays a subtle fade-up whenever the route changes.
 * Only safe where the parent has no space-y/children-dependent layout —
 * i.e. MainLayout. Do NOT wrap the dashboard Outlet (it breaks space-y-6).
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="animate-fade-up">
      {children}
    </div>
  );
}
