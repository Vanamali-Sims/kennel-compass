'use client';

import { encodeAnswers, type Answers } from '@kc/scoring';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { QuizQuestion } from '@/lib/questions';

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const q = questions[step]!;
  const total = questions.length;
  const selected = answers[q.key];
  const isLast = step === total - 1;

  // Move focus to the new question so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  function next(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) {
      setError(true);
      return;
    }
    setError(false);
    if (isLast) {
      router.push(`/results?${encodeAnswers(answers as unknown as Answers)}`);
    } else {
      setStep(step + 1);
    }
  }

  return (
    <form onSubmit={next} noValidate>
      <div className="mb-6">
        <p className="text-sm font-bold text-slate" id="progress-label">
          Question {step + 1} of {total}
        </p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-paper-deep"
          role="progressbar"
          aria-labelledby="progress-label"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={step + 1}
        >
          <div className="h-full rounded-full bg-wattle transition-[width] duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
      </div>

      <fieldset aria-describedby={q.helpText ? `help-${q.key}` : undefined}>
        <legend className="w-full">
          <h1 ref={headingRef} tabIndex={-1} className="display-condensed text-3xl focus:outline-none sm:text-4xl">
            {q.prompt}
          </h1>
        </legend>
        {q.helpText && (
          <p id={`help-${q.key}`} className="mt-2 text-slate">
            {q.helpText}
          </p>
        )}

        <div className="mt-6 grid gap-3">
          {q.options.map((o) => {
            const id = `${q.key}-${o.value}`;
            const checked = selected === o.value;
            return (
              <label
                key={o.value}
                htmlFor={id}
                className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 px-4 py-4 transition-colors ${
                  checked ? 'border-gum bg-white' : 'border-line bg-paper hover:border-slate'
                }`}
              >
                <input
                  id={id}
                  type="radio"
                  name={q.key}
                  value={o.value}
                  checked={checked}
                  onChange={() => {
                    setAnswers((a) => ({ ...a, [q.key]: o.value }));
                    setError(false);
                  }}
                  className="size-5 shrink-0 accent-[#2e5b4f]"
                />
                <span>
                  <span className="block font-bold">{o.label}</span>
                  {o.helpText && <span className="block text-sm text-slate">{o.helpText}</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <p aria-live="polite" className="mt-4 min-h-6 font-bold text-blossom">
        {error ? 'Choose an answer to continue.' : ''}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
          className="btn btn-quiet disabled:invisible"
        >
          Back
        </button>
        <button type="submit" className="btn btn-primary">
          {isLast ? 'See my matches' : 'Next question'}
        </button>
      </div>
    </form>
  );
}
