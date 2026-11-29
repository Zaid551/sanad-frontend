import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function MainLayout() {
  return (
    <div className="app-shell flex flex-col">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-page py-section">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
