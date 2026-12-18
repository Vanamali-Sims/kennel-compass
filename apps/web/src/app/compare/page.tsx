import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Compare } from '@/components/Compare';
import { getBreeds } from '@/lib/data';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Compare breeds',
  description: 'Put two or three dog breeds side by side: size, lifespan and every trait rating.',
  alternates: { canonical: '/compare' },
};

export default async function ComparePage() {
  const breeds = await getBreeds();
  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-8">
      <h1 className="display-condensed text-4xl sm:text-5xl">Compare breeds</h1>
      <Suspense fallback={<p className="mt-6">Loading the comparison…</p>}>
        <Compare breeds={breeds} />
      </Suspense>
    </div>
  );
}
