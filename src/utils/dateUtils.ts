/**
 * Utility functions for date calculations and cash flow metrics relative to a reference/simulation date.
 */

/**
 * Calculates calendar days difference from `refDateStr` (YYYY-MM-DD) to `targetDateStr` (YYYY-MM-DD).
 * Positive value = target is in the future (days remaining).
 * Zero = due today.
 * Negative value = target is in the past (days overdue / past deadline).
 */
export function calculateDaysRemaining(refDateStr: string, targetDateStr: string): number {
  if (!refDateStr || !targetDateStr) return 0;
  
  // Parse YYYY-MM-DD cleanly using UTC dates to avoid timezone skew
  const [refYear, refMonth, refDay] = refDateStr.split('-').map(Number);
  const [targetYear, targetMonth, targetDay] = targetDateStr.split('-').map(Number);

  if (isNaN(refYear) || isNaN(targetYear)) return 0;

  const refDate = Date.UTC(refYear, refMonth - 1, refDay);
  const targetDate = Date.UTC(targetYear, targetMonth - 1, targetDay);

  const diffMs = targetDate - refDate;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Returns formatted local date YYYY-MM-DD
 */
export function formatToISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats YYYY-MM-DD to friendly human readable string (e.g. "Aug 15, 2026")
 */
export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Formats currency (e.g., $4,500.00)
 */
export function formatCurrency(amount: number, _currency?: string): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
  return `$${formatted}`;
}

/**
 * Helper to check if invoice is high priority based on simulation date:
 * Flagged if unpaid/scheduled and days due left < 5 (including 0, 1, 2, 3, 4, or overdue < 0).
 */
export function isInvoiceHighPriority(daysRemaining: number, status: string): boolean {
  if (status === 'Paid') return false;
  return daysRemaining < 5;
}
