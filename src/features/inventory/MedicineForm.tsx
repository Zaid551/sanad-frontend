import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { medicineSchema, type MedicineValues } from "../../schemas/medicineSchemas";
import { UNITS } from "../../types";
import FormField from "../../components/ui/FormField";
import { useDashboard } from "../dashboard/DashboardContext";

export default function MedicineForm({ onDone }: { onDone: () => void }) {
  const { addMedicine } = useDashboard();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MedicineValues>({
    resolver: zodResolver(medicineSchema),
    mode: "onTouched",
    defaultValues: { name: "", batch: "", quantity: "", unit: "Boxes", expiry: "", minThreshold: "5" },
  });

  const onSubmit = (v: MedicineValues) => {
    addMedicine({
      name: v.name,
      batch: v.batch,
      quantity: Number(v.quantity),
      unit: v.unit,
      expiry: v.expiry,
      minThreshold: Number(v.minThreshold),
    });
    onDone();
  };

  const invalid = (key: keyof MedicineValues) => (errors[key] ? true : undefined);
  const described = (key: keyof MedicineValues, id: string) => (errors[key] ? `${id}-error` : undefined);

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <FormField label="Medicine name & dosage" htmlFor="med-name" required error={errors.name?.message} className="sm:col-span-2">
        <input
          id="med-name"
          className="form-control"
          placeholder="e.g. Amoxicillin 500mg Caps"
          aria-invalid={invalid("name")}
          aria-describedby={described("name", "med-name")}
          {...register("name")}
        />
      </FormField>

      <FormField label="Batch / Lot ID" htmlFor="med-batch" required error={errors.batch?.message}>
        <input
          id="med-batch"
          className="form-control"
          placeholder="BX-2026-81"
          aria-invalid={invalid("batch")}
          aria-describedby={described("batch", "med-batch")}
          {...register("batch")}
        />
      </FormField>

      <FormField label="Expiry date" htmlFor="med-expiry" required error={errors.expiry?.message}>
        <input
          id="med-expiry"
          type="date"
          className="form-control"
          aria-invalid={invalid("expiry")}
          aria-describedby={described("expiry", "med-expiry")}
          {...register("expiry")}
        />
      </FormField>

      <FormField label="Quantity" htmlFor="med-qty" required error={errors.quantity?.message}>
        <div className="flex gap-2">
          <input
            id="med-qty"
            type="number"
            inputMode="numeric"
            min={1}
            className="form-control"
            placeholder="25"
            aria-invalid={invalid("quantity")}
            aria-describedby={described("quantity", "med-qty")}
            {...register("quantity")}
          />
          <select aria-label="Unit" className="form-control w-32" {...register("unit")}>
            {UNITS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>
      </FormField>

      <FormField label="Alert when stock is at or below" htmlFor="med-min" required error={errors.minThreshold?.message}>
        <input
          id="med-min"
          type="number"
          inputMode="numeric"
          min={0}
          className="form-control"
          aria-invalid={invalid("minThreshold")}
          aria-describedby={described("minThreshold", "med-min")}
          {...register("minThreshold")}
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
        <button type="button" onClick={onDone} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          Save medicine
        </button>
      </div>
    </form>
  );
}
