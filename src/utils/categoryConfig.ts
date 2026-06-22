/**
 * Dynamic category configuration system.
 * Colors and metadata are generated dynamically for any new category.
 * Known categories get curated colors; unknown ones get auto-generated colors.
 */

/** Curated color palette for known categories */
const CURATED_COLORS: Record<string, string> = {
  'Breakdown':         '#c2410c',
  'Cleaning':          '#2563eb',
  'Idle':              '#65a30d',
  'Machine Jam':       '#d97706',
  'Maintenance':       '#db2777',
  'Material Shortage': '#6366f1',
  'Other':             '#0d9488',
  'Power Failure':     '#78716c',
  'Quality Check':     '#1e3a8a',
  'Setup':             '#9a3412',
  'Training':          '#3f6212',
  'Unknown Failure':   '#854d0e',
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
  'Malformed Date':      '#0ea5e9',
  'Duplicate Record':    '#ec4899',
};
