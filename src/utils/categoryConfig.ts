/**
 * Dynamic category configuration system.
 * Colors and metadata are generated dynamically for any new category.
 * Known categories get curated colors; unknown ones get auto-generated colors.
 */

/** Curated color palette for known categories */
const CURATED_COLORS: Record<string, string> = {
  'Training':          '#6366f1', // Indigo
  'Power Failure':     '#f59e0b', // Amber
  'Maintenance':       '#10b981', // Emerald
  'Cleaning':          '#06b6d4', // Cyan
  'Setup':             '#8b5cf6', // Violet
  'Quality Check':     '#3b82f6', // Blue
  'Other':             '#94a3b8', // Slate
  'Breakdown':         '#ef4444', // Red
  'Idle':              '#a78bfa', // Light violet
  'Unknown Failure':   '#f43f5e', // Rose
  'Material Shortage': '#f97316', // Orange
  'Machine Jam':       '#e11d48', // Deep rose
};

/** Icons for known categories (lucide icon names) */
const CURATED_ICONS: Record<string, string> = {
  'Training':          'GraduationCap',
  'Power Failure':     'Zap',
  'Maintenance':       'Wrench',
  'Cleaning':          'Sparkles',
  'Setup':             'Settings',
  'Quality Check':     'ClipboardCheck',
  'Other':             'MoreHorizontal',
  'Breakdown':         'AlertTriangle',
  'Idle':              'Clock',
  'Unknown Failure':   'HelpCircle',
  'Material Shortage': 'Package',
  'Machine Jam':       'AlertOctagon',
};

/** Non-productive reasons per assignment definition */
const NON_PRODUCTIVE_REASONS = new Set(['Breakdown', 'Unknown Failure']);

/**
 * Generate a deterministic HSL color from a string.
 * Uses a simple hash to spread colors across the hue wheel.
 */
function generateColorFromText(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 65%, 55%)`;
}

/** Runtime cache for dynamically discovered categories */
const dynamicColorCache: Record<string, string> = {};

/**
 * Get color for a category. Uses curated colors for known categories,
 * generates deterministic colors for new/unknown categories.
 */
export function getCategoryColor(reason: string): string {
  if (CURATED_COLORS[reason]) {
    return CURATED_COLORS[reason];
  }
  if (!dynamicColorCache[reason]) {
    dynamicColorCache[reason] = generateColorFromText(reason);
  }
  return dynamicColorCache[reason];
}

/**
 * Get icon name for a category.
 */
export function getCategoryIcon(reason: string): string {
  return CURATED_ICONS[reason] || 'Activity';
}

/**
 * Check if a reason is non-productive per the assignment formula.
 */
export function isNonProductive(reason: string): boolean {
  return NON_PRODUCTIVE_REASONS.has(reason);
}

/**
 * Get all unique reasons from a dataset, sorted alphabetically.
 */
export function getUniqueReasons(reasons: string[]): string[] {
  return [...new Set(reasons)].sort();
}

/**
 * Build a complete color map for all reasons in the dataset.
 */
export function buildColorMap(reasons: string[]): Record<string, string> {
  const unique = getUniqueReasons(reasons);
  const map: Record<string, string> = {};
  for (const reason of unique) {
    map[reason] = getCategoryColor(reason);
  }
  return map;
}

/**
 * Quality status colors for the data quality panel
 */
export const QUALITY_STATUS_COLORS: Record<string, string> = {
  'Valid':                '#10b981',
  'Missing Timestamp':   '#f59e0b',
  'Invalid Timestamp':   '#ef4444',
  'Negative Duration':   '#f43f5e',
  'Duration Mismatch':   '#f97316',
  'Suspicious Duration': '#a855f7',
};
