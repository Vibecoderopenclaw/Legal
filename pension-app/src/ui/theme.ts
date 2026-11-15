import { useColorScheme } from 'react-native';

const light = {
  bg: '#F4F3EE',
  card: '#FFFFFF',
  ink: '#18222D',
  muted: '#566270',
  line: '#DEDCD3',
  field: '#F4F3EE',
  accent: '#0E5F58',
  onAccent: '#FFFFFF',
  onAccentMuted: '#CFE5E1',
  saving: '#0E5F58',
  retired: '#C2792B',
  warnBg: '#FBF0DC',
  warnInk: '#6B4406',
};

const dark: typeof light = {
  bg: '#10161C',
  card: '#1A222B',
  ink: '#EEF1F3',
  muted: '#A3AEB9',
  line: '#2C3742',
  field: '#10161C',
  accent: '#17766D',
  onAccent: '#FFFFFF',
  onAccentMuted: '#CFE5E1',
  saving: '#3FB3A6',
  retired: '#E0A050',
  warnBg: '#3A2C12',
  warnInk: '#F4D9A6',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

const gbpFormat = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });

export function gbp(value: number): string {
  return gbpFormat.format(Math.round(value));
}

/** Compact pounds for chart labels, e.g. £412k or £1.2m. */
export function gbpShort(value: number): string {
  if (value >= 1_000_000) return `£${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `£${Math.round(value / 1_000)}k`;
  return gbp(value);
}
