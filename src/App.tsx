import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthPage";

function Dashboard() {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark");
    setIsDark(!isDark);
  };

  return (
    <div className="min-h-screen bg-background p-10 text-foreground transition-theme">
      <button
        onClick={toggleTheme}
        className="rounded-md bg-primary px-5 py-3 text-primary-foreground"
      >
        {isDark ? "Switch to Light ☀️" : "Switch to Dark 🌙"}
      </button>

      <div className="surface-card mt-8 p-6">
        <h1 className="font-display text-3xl font-bold text-primary">
          Sanad Dashboard
        </h1>

        <p className="mt-3 text-muted">
          Pharmacy Inventory Management System
        </p>

        <div className="mt-6 flex gap-3">
          <span className="status-badge status-success">Available</span>
          <span className="status-badge status-warning">Low Stock</span>
          <span className="status-badge status-danger">Expired</span>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/login" element={<AuthPage />} />
    </Routes>
  );
}

export default App;