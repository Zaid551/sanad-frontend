import { Plus } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import InventoryTab from "../../features/inventory/InventoryTab";
import { useDashboardActions } from "../../features/dashboard/outletContext";

export default function InventoryPage() {
  const { openAddMedicine } = useDashboardActions();
  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Inventory"
        description="Every batch you track, with its stock level and expiry status."
        actions={
          <button type="button" onClick={openAddMedicine} className="btn-primary">
            <Plus size={16} /> Add medicine
          </button>
        }
      />
      <InventoryTab onAdd={openAddMedicine} />
    </div>
  );
}
