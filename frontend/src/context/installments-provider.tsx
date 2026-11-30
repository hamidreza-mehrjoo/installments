import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { getInstallments } from "../api/installments";
import { useAuth } from "./use-auth";
import { findOverdueInstallments } from "../utils/installment-status";
import type { InstallmentRecord } from "../types/installment";
import {
  InstallmentsContext,
  type InstallmentsContextType,
} from "./installments-context";

interface InstallmentsProviderProps {
  children: ReactNode;
}

/**
 * Loads the authenticated user's installments and derives the
 * overdue-and-unpaid list used by the header notification bell.
 * Must be rendered inside AuthProvider.
 */
export function InstallmentsProvider({ children }: InstallmentsProviderProps) {
  const { user } = useAuth();

  // Records are stored together with the id of the user they belong to, so an
  // account switch can never briefly expose another account's data.
  const [state, setState] = useState<{
    userId: number | null;
    records: InstallmentRecord[];
  }>({ userId: null, records: [] });

  useEffect(() => {
    if (!user) return;

    const currentUser = user;
    let cancelled = false;

    const fetchRecords = async () => {
      try {
        const data = await getInstallments();
        if (!cancelled) {
          setState({
            userId: currentUser.id,
            records: Array.isArray(data) ? data : [],
          });
        }
      } catch {
        // The bell is a passive indicator; pages handle and surface API errors.
      }
    };

    void fetchRecords();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const overdueInstallments = useMemo(
    () =>
      user && state.userId === user.id
        ? findOverdueInstallments(state.records)
        : [],
    [user, state],
  );

  // True while the authenticated user's installments have not arrived yet.
  const loading = user !== null && state.userId !== user.id;

  const refreshInstallments = useCallback(async () => {
    if (!user) return;

    try {
      const data = await getInstallments();
      setState({ userId: user.id, records: Array.isArray(data) ? data : [] });
    } catch {
      // Keep the previous data on failure.
    }
  }, [user]);

  const value = useMemo<InstallmentsContextType>(
    () => ({ overdueInstallments, loading, refreshInstallments }),
    [overdueInstallments, loading, refreshInstallments],
  );

  return (
    <InstallmentsContext.Provider value={value}>
      {children}
    </InstallmentsContext.Provider>
  );
}
