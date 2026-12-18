import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BreedList } from '@/components/BreedList';
import { Directory } from '@/components/Directory';
import { getBreeds } from '@/lib/data';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Dog breed directory',
  description:
    'Browse 28 dog breeds by size, energy, shedding, grooming and how they do with kids and apartments. Facts from open sources, credited on every page.',
  alternates: { canonical: '/breeds' },
};

export default async function BreedsPage() {
  const breeds = await getBreeds();
  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-8">
      <h1 className="display-condensed text-4xl sm:text-5xl">Breed directory</h1>
      <p className="mt-3 max-w-[60ch] text-slate">
        Filter by what matters to you. Every filter is saved in the address, so you can share or bookmark the list.
      </p>
      {/* Without JavaScript, or before it loads, the full list is server-rendered here. */}
      <Suspense fallback={<div className="mt-10"><BreedList breeds={breeds} /></div>}>
        <Directory breeds={breeds} />
      </Suspense>
    </div>
  );
}
