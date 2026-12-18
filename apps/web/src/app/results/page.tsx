import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Results, type ResultBreed } from '@/components/Results';
import { getContent } from '@/lib/data';
import { mergeQuestions } from '@/lib/questions';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Your breed matches',
  robots: { index: false, follow: true },
};

export default async function ResultsPage() {
  const { breeds, quizQuestions } = await getContent();
  // Only what the results page needs, to keep the client bundle small.
  const slim: ResultBreed[] = breeds.map((b) => ({
    slug: b.slug,
    name: b.name,
    size: b.size,
    traits: b.traits,
    summary: b.summary,
    watchOut: b.watchOut,
    image: b.image,
  }));
  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-8">
      <Suspense fallback={<p className="text-lg">Working out your matches…</p>}>
        <Results breeds={slim} questions={mergeQuestions(quizQuestions)} />
      </Suspense>
    </div>
  );
}
