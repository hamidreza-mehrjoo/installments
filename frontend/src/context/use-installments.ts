import { useContext } from "react";
import { InstallmentsContext } from "./installments-context";

export function useInstallments() {
  const context = useContext(InstallmentsContext);

  if (!context) {
    throw new Error(
      "useInstallments must be used inside InstallmentsProvider",
    );
  }

  return context;
}
