import { toJalaali, toGregorian, jalaaliMonthLength } from "jalaali-js";
import type {
  BankFacility,
  InstallmentRecord,
  InstallmentPayment,
  OverdueInstallmentItem,
} from "../types/installment";

/* ── Formatters (mirror home.tsx / installment-list.tsx conventions) ── */

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " ریال";
}

export function formatJalaliDate(dateStr: string): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr + (dateStr.includes("T") ? "" : "T00:00:00"));
    if (isNaN(d.getTime())) return dateStr;
    const j = toJalaali(d);
    return `${j.jy}/${String(j.jm).padStart(2, "0")}/${String(j.jd).padStart(2, "0")}`;
  } catch {
    return dateStr;
  }
}

/* ── Payment schedule helpers (mirror installment-detail.tsx) ──────── */

/** Convert Gregorian YYYY-MM-DD to Jalali {jy,jm,jd} */
export function isoToJalali(
  iso: string,
): { jy: number; jm: number; jd: number } | null {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return null;
  return toJalaali(d);
}

/** Add N months to a Jalali date, clamping day to max valid day */
export function addJalaliMonths(
  jy: number,
  jm: number,
  jd: number,
  months: number,
): { jy: number; jm: number; jd: number } {
  const totalMonths = jy * 12 + (jm - 1) + months;
  const newJy = Math.floor(totalMonths / 12);
  const newJm = (totalMonths % 12) + 1;
  const maxDay = jalaaliMonthLength(newJy, newJm);
  const newJd = jd > maxDay ? maxDay : jd;
  return { jy: newJy, jm: newJm, jd: newJd };
}

/** Jalali {jy,jm,jd} to Gregorian YYYY-MM-DD */
export function jalaliToISO(due: {
  jy: number;
  jm: number;
  jd: number;
}): string {
  const g = toGregorian(due.jy, due.jm, due.jd);
  return `${String(g.gy).padStart(4, "0")}-${String(g.gm).padStart(2, "0")}-${String(g.gd).padStart(2, "0")}`;
}

/** Today as local midnight, for due-date comparisons */
export function startOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Find every overdue and unpaid installment across the user's records.
 *
 * An installment is overdue when its due date (start_date + N Jalali
 * months) has arrived or passed and no payment record exists for it.
 */
export function findOverdueInstallments(
  records: InstallmentRecord[],
): OverdueInstallmentItem[] {
  const today = startOfToday();
  const overdue: OverdueInstallmentItem[] = [];

  records
    .filter((r) => r.category === "bank_facility" && r.data)
    .forEach((record) => {
      const data = record.data as BankFacility;
      const jalaliStart = isoToJalali(data.start_date ?? "");
      const total = Math.max(0, data.total_installments ?? 0);
      if (!jalaliStart || total <= 0) return;

      const paymentMap = new Map<number, InstallmentPayment>();
      (record.payments ?? []).forEach((p) =>
        paymentMap.set(p.installment_number, p),
      );

      for (let i = 0; i < total; i++) {
        const installmentNumber = i + 1;
        if (paymentMap.has(installmentNumber)) continue; // already paid

        const due = addJalaliMonths(
          jalaliStart.jy,
          jalaliStart.jm,
          jalaliStart.jd,
          i,
        );
        const dueIso = jalaliToISO(due);
        const dueDate = new Date(dueIso + "T00:00:00");
        if (isNaN(dueDate.getTime())) continue;

        if (today >= dueDate) {
          overdue.push({
            installmentId: record.id,
            installmentNumber,
            title: data.title || record.title,
            bankName: data.bank_name ?? "",
            amount: data.installment_amount ?? 0,
            dueDateGregorian: dueIso,
            dueDateJalali: `${due.jy}/${String(due.jm).padStart(2, "0")}/${String(due.jd).padStart(2, "0")}`,
          });
        }
      }
    });

  // Earliest due first
  return overdue.sort(
    (a, b) => a.dueDateGregorian.localeCompare(b.dueDateGregorian) || a.installmentId - b.installmentId || a.installmentNumber - b.installmentNumber,
  );
}
