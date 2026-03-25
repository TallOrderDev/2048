const STANDARD_LABELS: Record<string, string> = {
  '3x3': '3×3',
  '4x4': '4×4 Classic',
  '5x5': '5×5',
  '6x6': '6×6',
};

export const CUSTOM_FILTER_KEY = '3x5';

export function boardSizeLabel(cols: number, rows: number): string {
  const key = `${cols}x${rows}`;
  return STANDARD_LABELS[key] ?? `Custom (${cols}×${rows})`;
}

// Maps a score's board size to the filter pill key it belongs to
export function scoreFilterKey(cols: number, rows: number): string {
  const key = `${cols}x${rows}`;
  return key in STANDARD_LABELS ? key : CUSTOM_FILTER_KEY;
}

export function sizeKeyLabel(key: string): string {
  if (key === CUSTOM_FILTER_KEY) return 'Custom';
  return key.replace('x', '×');
}
