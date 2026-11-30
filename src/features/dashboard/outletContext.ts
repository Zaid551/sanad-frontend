import { useOutletContext } from "react-router-dom";
import type { RequestPrefill } from "../exchange/RequestForm";

/** Actions the dashboard layout hands down to every dashboard page. */
export type DashboardActions = {
  openAddMedicine: () => void;
  openRequest: (prefill?: RequestPrefill) => void;
};

export const useDashboardActions = () => useOutletContext<DashboardActions>();
