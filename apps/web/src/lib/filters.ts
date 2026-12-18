import type { SizeCategory } from '@kc/scoring';
import type { Breed } from './types';

export interface Filters {
  q: string;
  letter: string;
  size: SizeCategory[];
  energy: '' | 'low' | 'medium' | 'high';
  shedding: '' | 'low';
  grooming: '' | 'low';
  kids: boolean;
  apartment: boolean;
  beginner: boolean;
}

const SIZES: SizeCategory[] = ['toy', 'small', 'medium', 'large', 'giant'];

export function parseFilters(p: URLSearchParams): Filters {
  const energy = p.get('energy');
  const letter = (p.get('letter') ?? '').toUpperCase();
  return {
    q: (p.get('q') ?? '').trim().slice(0, 60),
    letter: /^[A-Z]$/.test(letter) ? letter : '',
    size: p.getAll('size').filter((s): s is SizeCategory => SIZES.includes(s as SizeCategory)),
    energy: energy === 'low' || energy === 'medium' || energy === 'high' ? energy : '',
    shedding: p.get('shedding') === 'low' ? 'low' : '',
    grooming: p.get('grooming') === 'low' ? 'low' : '',
    kids: p.get('kids') === '1',
    apartment: p.get('apartment') === '1',
    beginner: p.get('beginner') === '1',
  };
}

export function filtersToQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.letter) p.set('letter', f.letter);
  for (const s of f.size) p.append('size', s);
  if (f.energy) p.set('energy', f.energy);
  if (f.shedding) p.set('shedding', f.shedding);
  if (f.grooming) p.set('grooming', f.grooming);
  if (f.kids) p.set('kids', '1');
  if (f.apartment) p.set('apartment', '1');
  if (f.beginner) p.set('beginner', '1');
  return p.toString();
}

export function applyFilters(breeds: Breed[], f: Filters): Breed[] {
  const q = f.q.toLowerCase();
  return breeds.filter((b) => {
    const t = b.traits;
    if (q && !`${b.name} ${b.origin}`.toLowerCase().includes(q)) return false;
    if (f.letter && !b.name.toUpperCase().startsWith(f.letter)) return false;
    if (f.size.length && !f.size.includes(b.size)) return false;
    if (f.energy === 'low' && t.energy > 2) return false;
    if (f.energy === 'medium' && t.energy !== 3) return false;
    if (f.energy === 'high' && t.energy < 4) return false;
    if (f.shedding === 'low' && t.shedding > 2) return false;
    if (f.grooming === 'low' && t.grooming > 2) return false;
    if (f.kids && t.kidFriendly < 4) return false;
    if (f.apartment && t.apartment < 4) return false;
    if (f.beginner && t.beginnerFriendly < 4) return false;
    return true;
  });
}

export const EMPTY_FILTERS: Filters = parseFilters(new URLSearchParams());
