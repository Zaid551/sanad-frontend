import PageHeader from "../../components/ui/PageHeader";
import ExchangeTab from "../../features/exchange/ExchangeTab";
import { useDashboardActions } from "../../features/dashboard/outletContext";

export default function ExchangePage() {
  const { openRequest } = useDashboardActions();
  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader title="Exchange" description="Requests and surplus stock between nearby pharmacies." />
      <ExchangeTab onNewRequest={() => openRequest()} />
    </div>
  );
}
