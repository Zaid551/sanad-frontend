import PageHeader from "../../components/ui/PageHeader";
import AlertsTab from "../../features/alerts/AlertsTab";
import { useDashboardActions } from "../../features/dashboard/outletContext";

export default function AlertsPage() {
  const { openRequest } = useDashboardActions();
  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader title="Alerts" description="Batches close to expiry and medicines running low." />
      <AlertsTab onRequest={openRequest} />
    </div>
  );
}
