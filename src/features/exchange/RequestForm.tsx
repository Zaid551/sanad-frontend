import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { requestSchema, type RequestValues } from "../../schemas/medicineSchemas";
import { UNITS, type Unit } from "../../types";
import FormField from "../../components/ui/FormField";
import { useDashboard } from "../dashboard/DashboardContext";

export type RequestPrefill = { medicine?: string; unit?: Unit };

export default function RequestForm({ prefill, onDone }: { prefill?: RequestPrefill; onDone: () => void }) {
  const { medicines, createRequest } = useDashboard();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    mode: "onTouched",
    defaultValues: {
      medicine: prefill?.medicine ?? "",
      quantity: "",
      unit: prefill?.unit ?? "Boxes",
      urgency: "normal",
      note: "",
    },
  });

  const onSubmit = (v: RequestValues) => {
    createRequest({
      medicine: v.medicine,
      quantity: Number(v.quantity),
      unit: v.unit,
      urgency: v.urgency,
      note: v.note || undefined,
    });
    onDone();
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <FormField label="Medicine needed" htmlFor="req-medicine" required error={errors.medicine?.message} className="sm:col-span-2">
        <input
          id="req-medicine"
          list="req-medicine-list"
          className="form-control"
          placeholder="e.g. Ceftriaxone 1g"
          aria-invalid={errors.medicine ? true : undefined}
          aria-describedby={errors.medicine ? "req-medicine-error" : undefined}
          {...register("medicine")}
        />
        <datalist id="req-medicine-list">
          {medicines.map((m) => (
            <option key={m.id} value={m.name} />
          ))}
        </datalist>
      </FormField>

      <FormField label="Quantity" htmlFor="req-qty" required error={errors.quantity?.message}>
        <div className="flex gap-2">
          <input
            id="req-qty"
            type="number"
            inputMode="numeric"
            min={1}
            className="form-control"
            placeholder="10"
            aria-invalid={errors.quantity ? true : undefined}
            aria-describedby={errors.quantity ? "req-qty-error" : undefined}
            {...register("quantity")}
          />
          <select aria-label="Unit" className="form-control w-32" {...register("unit")}>
            {UNITS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>
      </FormField>

      <FormField label="Urgency" htmlFor="req-urgency" error={errors.urgency?.message}>
        <select id="req-urgency" className="form-control" {...register("urgency")}>
          <option value="normal">Normal</option>
          <option value="urgent">Urgent — patients are waiting</option>
        </select>
      </FormField>

      <FormField label="Note (optional)" htmlFor="req-note" error={errors.note?.message} className="sm:col-span-2">
        <textarea
          id="req-note"
          rows={3}
          className="form-control resize-none"
          placeholder="e.g. Needed for pediatric patients today"
          {...register("note")}
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
        <button type="button" onClick={onDone} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          Send request
        </button>
      </div>
    </form>
  );
}
