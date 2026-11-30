import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import PageLoader from "../components/ui/PageLoader";
import PageTransition from "../components/ui/PageTransition";

/** Scrolls to #hash targets (How It Works, Live Network) or back to top on page change. */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return null;
}

export default function MainLayout() {
  return (
    <div className="app-shell flex min-h-screen flex-col">
      <ScrollManager />
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoader className="min-h-[60vh]" />}>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
