import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";

function Dashboard() {
  return (
    <div className="surface-card p-6">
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
  );
}

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}

export default App;
