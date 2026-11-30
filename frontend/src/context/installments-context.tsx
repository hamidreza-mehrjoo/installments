import { createContext } from "react";
import type { OverdueInstallmentItem } from "../types/installment";

export interface InstallmentsContextType {
  /** Overdue and unpaid installments, derived from real API data */
  overdueInstallments: OverdueInstallmentItem[];
  loading: boolean;
  /** Re-fetch installments (e.g. after a payment is registered) */
  refreshInstallments: () => Promise<void>;
}

export const InstallmentsContext = createContext<
  InstallmentsContextType | undefined
>(undefined);
