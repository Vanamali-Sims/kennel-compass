'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { applyFilters, filtersToQuery, parseFilters, type Filters } from '@/lib/filters';
import { SIZE_LABELS } from '@/lib/traits';
import type { Breed } from '@/lib/types';
import { BreedList } from './BreedList';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function Directory({ breeds }: { breeds: Breed[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const filters = useMemo(() => parseFilters(new URLSearchParams(params.toString())), [params]);
  const shown = useMemo(() => applyFilters(breeds, filters), [breeds, filters]);
  // Local copy so typing stays smooth while the URL catches up; resyncs when filters are cleared.
  const [query, setQuery] = useState(filters.q);
  useEffect(() => setQuery(filters.q), [filters.q]);
  const letters = useMemo(() => new Set(breeds.map((b) => b.name[0]!.toUpperCase())), [breeds]);

  function update(patch: Partial<Filters>) {
    const q = filtersToQuery({ ...filters, ...patch });
    startTransition(() => router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false }));
  }

  const active = filtersToQuery(filters) !== '';

  return (
    <>
      <form action="/breeds" method="get" role="search" aria-label="Filter breeds" onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-5">
        <div>
          <label htmlFor="q" className="block font-bold">
            Search by name or origin
          </label>
          <input
            id="q"
            name="q"
            type="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              update({ q: e.target.value });
            }}
            placeholder="e.g. Kelpie or Germany…"
            className="mt-1 w-full max-w-md rounded-lg border-2 border-line bg-white px-3 py-2"
          />
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <fieldset>
            <legend className="font-bold">Size</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {(Object.keys(SIZE_LABELS) as (keyof typeof SIZE_LABELS)[]).map((s) => (
                <label key={s} className="flex items-center gap-2 rounded-full border-2 border-line px-3 py-1.5 has-[:checked]:border-gum has-[:checked]:bg-white">
                  <input
                    type="checkbox"
                    name="size"
                    value={s}
                    checked={filters.size.includes(s)}
                    onChange={(e) => update({ size: e.target.checked ? [...filters.size, s] : filters.size.filter((x) => x !== s) })}
                    className="accent-[#2e5b4f]"
                  />
                  {SIZE_LABELS[s]}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="energy" className="block font-bold">
              Energy
            </label>
            <select
              id="energy"
              name="energy"
              value={filters.energy}
              onChange={(e) => update({ energy: e.target.value as Filters['energy'] })}
              className="mt-1 rounded-lg border-2 border-line bg-white px-3 py-2"
            >
              <option value="">Any</option>
              <option value="low">Laid back</option>
              <option value="medium">Moderate</option>
              <option value="high">High energy</option>
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="font-bold">Must be</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {(
              [
                ['shedding', 'Low shedding'],
                ['grooming', 'Low grooming'],
                ['kids', 'Great with young kids'],
                ['apartment', 'Apartment-friendly'],
                ['beginner', 'Good for first-time owners'],
              ] as const
            ).map(([key, label]) => {
              const on = key === 'shedding' || key === 'grooming' ? filters[key] === 'low' : filters[key];
              return (
                <label key={key} className="flex items-center gap-2 rounded-full border-2 border-line px-3 py-1.5 has-[:checked]:border-gum has-[:checked]:bg-white">
                  <input
                    type="checkbox"
                    name={key}
                    value={key === 'shedding' || key === 'grooming' ? 'low' : '1'}
                    checked={on}
                    onChange={(e) =>
                      update(
                        key === 'shedding' || key === 'grooming'
                          ? { [key]: e.target.checked ? 'low' : '' }
                          : { [key]: e.target.checked },
                      )
                    }
                    className="accent-[#2e5b4f]"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <noscript>
          <button type="submit" className="btn btn-primary">
            Apply filters
          </button>
        </noscript>
      </form>

      <nav aria-label="Breeds by first letter" className="mt-6">
        <ul className="flex flex-wrap gap-1">
          <li>
            <button
              type="button"
              onClick={() => update({ letter: '' })}
              aria-pressed={filters.letter === ''}
              className="min-w-9 rounded px-2 py-1 font-bold aria-pressed:bg-ink aria-pressed:text-paper"
            >
              All
            </button>
          </li>
          {LETTERS.map((l) => (
            <li key={l}>
              <button
                type="button"
                disabled={!letters.has(l)}
                onClick={() => update({ letter: l })}
                aria-pressed={filters.letter === l}
                className="min-w-9 rounded px-2 py-1 font-bold disabled:font-normal disabled:text-line aria-pressed:bg-ink aria-pressed:text-paper"
              >
                {l}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-bold">
          {shown.length === breeds.length ? `All ${breeds.length} breeds` : `${shown.length} of ${breeds.length} breeds match`}
        </p>
        {active && (
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="font-bold text-gum underline">
            Clear filters
          </button>
        )}
      </div>

      <div className="mt-6">
        {shown.length > 0 ? (
          <BreedList breeds={shown} />
        ) : (
          <div className="rounded-xl bg-paper-deep p-6">
            <p className="font-bold">No breeds match all of these filters.</p>
            <p className="mt-1">Remove a filter or two, or let the quiz weigh the trade-offs for you.</p>
          </div>
        )}
      </div>
    </>
  );
}
