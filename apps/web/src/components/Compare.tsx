'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { SIZE_LABELS, TRAIT_LABELS, TRAIT_ORDER, range } from '@/lib/traits';
import type { Breed } from '@/lib/types';
import { BreedPhoto } from './BreedPhoto';

const MAX = 3;

export function Compare({ breeds }: { breeds: Breed[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const bySlug = useMemo(() => new Map(breeds.map((b) => [b.slug, b])), [breeds]);

  const chosen = (params.get('breeds') ?? '')
    .split(',')
    .filter((s, i, a) => bySlug.has(s) && a.indexOf(s) === i)
    .slice(0, MAX)
    .map((s) => bySlug.get(s)!);

  const set = (slugs: string[]) =>
    router.replace(slugs.length ? `${pathname}?breeds=${slugs.join(',')}` : pathname, { scroll: false });

  const rows: [string, (b: Breed) => React.ReactNode][] = [
    ['Size', (b) => SIZE_LABELS[b.size]],
    ['Weight', (b) => range(b.weightKgMin, b.weightKgMax, 'kg')],
    ['Height', (b) => range(b.heightCmMin, b.heightCmMax, 'cm')],
    ['Lifespan', (b) => (b.lifespanMin !== null && b.lifespanMax !== null ? range(b.lifespanMin, b.lifespanMax, 'years') : 'Not recorded')],
    ...TRAIT_ORDER.map((t) => [TRAIT_LABELS[t].label, (b: Breed) => `${b.traits[t]}/5`] as [string, (b: Breed) => React.ReactNode]),
    ['Watch out for', (b) => b.watchOut],
  ];

  return (
    <div className="mt-6">
      {chosen.length < MAX && (
        <div>
          <label htmlFor="add" className="block font-bold">
            {chosen.length === 0 ? 'Choose a breed to start' : 'Add another breed'}
          </label>
          <select
            id="add"
            value=""
            onChange={(e) => e.target.value && set([...chosen.map((b) => b.slug), e.target.value])}
            className="mt-1 w-full max-w-sm rounded-lg border-2 border-line bg-white px-3 py-2"
          >
            <option value="">Select a breed…</option>
            {breeds
              .filter((b) => !chosen.includes(b))
              .map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
          </select>
        </div>
      )}

      {chosen.length > 0 && (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">Comparison of {chosen.map((b) => b.name).join(', ')}</caption>
            <thead>
              <tr>
                <td className="w-40" />
                {chosen.map((b) => (
                  <th key={b.slug} scope="col" className="px-3 pb-4 align-bottom">
                    <BreedPhoto image={b.image} sizes="14rem" />
                    <Link href={`/breeds/${b.slug}`} className="display-condensed mt-2 block text-2xl text-ink hover:underline">
                      {b.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => set(chosen.filter((x) => x !== b).map((x) => x.slug))}
                      className="mt-1 text-sm font-normal text-gum underline"
                    >
                      Remove {b.name}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, cell]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-2.5 pr-3 align-top text-sm font-bold">
                    {label}
                  </th>
                  {chosen.map((b) => (
                    <td key={b.slug} className="px-3 py-2.5 align-top tabular-nums">
                      {cell(b)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
