const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date | string | null | undefined,
  returnDate: Date | string | null | undefined,
  ratePerDay = 1,
): number {
  if (!dueDate || !returnDate) {
    return 0;
  }

  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  const returned = returnDate instanceof Date ? returnDate : new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    return 0;
  }

  const safeRate = Math.max(0, Number(ratePerDay) || 0);
  const diffMs = returned.getTime() - due.getTime();

  if (diffMs <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(diffMs / MS_PER_DAY);
  return Number((overdueDays * safeRate).toFixed(2));
}
