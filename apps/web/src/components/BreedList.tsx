import Link from 'next/link';
import type { Breed } from '@/lib/types';
import { SIZE_LABELS, range } from '@/lib/traits';
import { BreedPhoto } from './BreedPhoto';

export function BreedList({ breeds }: { breeds: Breed[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {breeds.map((b) => (
        <li key={b.slug} className="border-t-2 border-ink pt-4">
          <Link href={`/breeds/${b.slug}`} className="group block text-ink no-underline">
            <BreedPhoto image={b.image} sizes="(min-width: 1024px) 20rem, (min-width: 640px) 45vw, 100vw" />
            <h2 className="display-condensed mt-3 text-2xl group-hover:underline">{b.name}</h2>
          </Link>
          <p className="mt-1 text-sm text-slate">
            {SIZE_LABELS[b.size]}, {range(b.weightKgMin, b.weightKgMax, 'kg')}, from {b.origin}
          </p>
          <p className="mt-2 line-clamp-3">{b.summary}</p>
        </li>
      ))}
    </ul>
  );
}
