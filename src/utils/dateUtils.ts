/**
 * Date utility functions to handle date parsing and formatting strictly in UTC,
 * preventing local timezone offset shifting.
 */

/**
 * Format a Date object in UTC to yyyy-MM-dd
 */
export function formatUTCDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Format a Date object in UTC to "MMM dd" (e.g. "Oct 08")
 */
export function formatUTCMonthDay(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = months[date.getUTCMonth()];
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${m} ${d}`;
}

/**
 * Format a Date object in UTC to "MMM dd, yyyy" (e.g. "Oct 08, 2025")
 */
export function formatUTCMonthDayYear(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = months[date.getUTCMonth()];
  const d = String(date.getUTCDate()).padStart(2, '0');
  const y = date.getUTCFullYear();
  return `${m} ${d}, ${y}`;
}

/**
 * Format a Date object in UTC to "MMMM dd, yyyy" (e.g. "October 08, 2025")
 */
export function formatUTCLongDate(date: Date): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const m = months[date.getUTCMonth()];
  const d = String(date.getUTCDate()).padStart(2, '0');
  const y = date.getUTCFullYear();
  return `${m} ${d}, ${y}`;
}

/**
 * Parse a yyyy-MM-dd string into a UTC midnight Date object
 */
export function parseUTCDate(dateStr: string): Date {
  const parts = dateStr.split('-');
  return new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
}
