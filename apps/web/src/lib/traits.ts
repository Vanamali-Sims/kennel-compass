import type { SizeCategory, Traits } from '@kc/scoring';

export const TRAIT_LABELS: Record<keyof Traits, { label: string; low: string; high: string }> = {
  energy: { label: 'Energy', low: 'Laid back', high: 'Tireless' },
  shedding: { label: 'Shedding', low: 'Barely sheds', high: 'Sheds a lot' },
  grooming: { label: 'Grooming', low: 'Wash and go', high: 'Daily care' },
  kidFriendly: { label: 'With children', low: 'Needs care', high: 'Great with kids' },
  apartment: { label: 'Apartment living', low: 'Needs space', high: 'Suits small homes' },
  beginnerFriendly: { label: 'For first-time owners', low: 'Needs experience', high: 'Forgiving' },
  aloneTolerance: { label: 'Time alone', low: 'Hates being alone', high: 'Copes well' },
  otherPets: { label: 'With other pets', low: 'Prefers to be the only pet', high: 'Gets on with all' },
  trainability: { label: 'Trainability', low: 'Independent', high: 'Loves to learn' },
  watchdog: { label: 'Watchdog', low: 'Greets everyone', high: 'Very alert' },
  quietness: { label: 'Quietness', low: 'Vocal', high: 'Quiet' },
};

export const TRAIT_ORDER = Object.keys(TRAIT_LABELS) as (keyof Traits)[];

export const SIZE_LABELS: Record<SizeCategory, string> = {
  toy: 'Toy',
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
};

const n = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 1 });
export const range = (lo: number, hi: number, unit: string) =>
  lo === hi ? `${n.format(lo)}\u00a0${unit}` : `${n.format(lo)}–${n.format(hi)}\u00a0${unit}`;
export const fmt = (x: number) => n.format(x);
