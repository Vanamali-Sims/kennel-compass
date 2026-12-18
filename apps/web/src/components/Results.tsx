'use client';

import { encodeAnswers, parseAnswers, rankBreeds, type Answers, type ScorableBreed } from '@kc/scoring';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useTransition } from 'react';
import type { QuizQuestion } from '@/lib/questions';
import type { BreedImage } from '@/lib/types';
import { BreedPhoto } from './BreedPhoto';
import { CompassMark } from './Logo';

export type ResultBreed = ScorableBreed & { summary: string; watchOut: string; image: BreedImage | null };

export function Results({ breeds, questions }: { breeds: ResultBreed[]; questions: QuizQuestion[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const answers = useMemo(() => parseAnswers(new URLSearchParams(params.toString())), [params]);
  const ranked = useMemo(() => (answers ? rankBreeds(breeds, answers) : []), [answers, breeds]);

  if (!answers) {
    return (
      <div className="max-w-xl">
        <h1 className="display-condensed text-4xl">No answers to match yet</h1>
        <p className="mt-4 text-lg">This link is missing some quiz answers. Take the quiz to see your matches.</p>
        <Link href="/quiz" className="btn btn-primary mt-6">
          Start the quiz
        </Link>
      </div>
    );
  }

  const top = ranked.slice(0, 3);
  const runnersUp = ranked.slice(3, 8);
  const bySlug = new Map(breeds.map((b) => [b.slug, b]));

  function change(key: keyof Answers, value: string) {
    const next = { ...answers!, [key]: value } as Answers;
    startTransition(() => router.replace(`${pathname}?${encodeAnswers(next)}`, { scroll: false }));
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <div>
        <div className="flex items-center gap-4">
          <CompassMark size={52} angle={0} />
          <h1 className="display-condensed text-4xl sm:text-5xl">Your best matches</h1>
        </div>
        <p className="mt-3 max-w-[60ch] text-slate">
          Ranked from your answers using published rules. Change any answer and the list updates straight away.
        </p>

        <ol className="mt-8 space-y-8" aria-live="polite">
          {top.map((r, i) => {
            const b = bySlug.get(r.slug)!;
            const dealbreaker = r.dealbreakers.length > 0;
            return (
              <li key={r.slug} className="grid gap-5 border-t-2 border-ink pt-6 sm:grid-cols-[14rem_1fr]">
                <BreedPhoto image={b.image} sizes="(min-width: 640px) 14rem, 100vw" priority={i === 0} />
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="display-condensed text-3xl">
                      <span className="sr-only">Match {i + 1}: </span>
                      <Link href={`/breeds/${r.slug}`} className="text-ink hover:underline">
                        {r.name}
                      </Link>
                    </h2>
                    <p className="rounded-full bg-wattle-soft px-3 py-1 font-bold tabular-nums">{r.score}% match</p>
                  </div>
                  <p className="mt-2">{b.summary}</p>
                  {r.why.length > 0 && (
                    <>
                      <h3 className="mt-4 font-bold">Why it fits you</h3>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {r.why.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <h3 className="mt-4 font-bold">Watch out for</h3>
                  <p className={dealbreaker ? 'font-bold text-blossom' : ''}>{r.concern ?? b.watchOut}</p>
                  <Link href={`/breeds/${r.slug}`} className="mt-4 inline-block font-bold text-gum underline">
                    Read the {r.name} guide
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>

        {top.every((r) => r.dealbreakers.length > 0) && (
          <p className="mt-6 rounded-lg border-2 border-blossom p-4">
            None of the breeds in this guide is a clean fit for every answer. The ones above are the closest, with the
            mismatch shown under each.
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/compare?breeds=${top.map((t) => t.slug).join(',')}`} className="btn btn-primary">
            Compare these three
          </Link>
          <Link href="/quiz" className="btn btn-quiet">
            Start again
          </Link>
        </div>

        {runnersUp.length > 0 && (
          <section aria-labelledby="next" className="mt-12">
            <h2 id="next" className="display-condensed text-2xl">
              Also worth a look
            </h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {runnersUp.map((r) => (
                <li key={r.slug} className="flex items-center justify-between gap-3 py-3">
                  <Link href={`/breeds/${r.slug}`} className="font-bold text-ink hover:underline">
                    {r.name}
                  </Link>
                  <span className="text-slate tabular-nums">{r.score}% match</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside aria-labelledby="your-answers" className="h-fit rounded-xl bg-paper-deep p-5 lg:sticky lg:top-4">
        <h2 id="your-answers" className="display-condensed text-2xl">
          Your answers
        </h2>
        <div className="mt-4 space-y-4">
          {questions.map((q) => (
            <div key={q.key}>
              <label htmlFor={`answer-${q.key}`} className="block text-sm font-bold">
                {q.prompt}
              </label>
              <select
                id={`answer-${q.key}`}
                value={answers[q.key]}
                onChange={(e) => change(q.key, e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-line bg-white px-3 py-2"
              >
                {q.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
