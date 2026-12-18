import { DEFAULT_QUESTIONS, QUESTION_KEYS, type QuestionKey } from '@kc/scoring';
import type { QuizQuestionContent } from './types';

export interface QuizQuestion {
  key: QuestionKey;
  prompt: string;
  helpText: string | null;
  options: { value: string; label: string; helpText: string | null }[];
}

/**
 * Combine CMS wording with the fixed keys and values the scorer understands.
 * Unknown keys or values from the CMS are ignored; anything the CMS leaves out falls back
 * to the default, so every answer the scorer needs can always be given.
 */
export function mergeQuestions(cms: QuizQuestionContent[]): QuizQuestion[] {
  const known = new Set<string>(QUESTION_KEYS);
  const fromCms = [...cms].filter((q) => known.has(q.key)).sort((a, b) => a.order - b.order);
  const order = [...new Set([...fromCms.map((q) => q.key as QuestionKey), ...QUESTION_KEYS])];

  return order.map((key) => {
    const def = DEFAULT_QUESTIONS.find((q) => q.key === key)!;
    const c = fromCms.find((q) => q.key === key);
    const allowed = new Set(def.options.map((o) => String(o.value)));
    const cmsOptions = (c?.options ?? []).filter((o) => allowed.has(o.value));
    const seen = new Set(cmsOptions.map((o) => o.value));
    const options = [
      ...cmsOptions.map((o) => ({ value: o.value, label: o.label, helpText: o.helpText ?? null })),
      ...def.options
        .filter((o) => !seen.has(String(o.value)))
        .map((o) => ({ value: String(o.value), label: o.label, helpText: o.helpText ?? null })),
    ];
    return { key, prompt: c?.prompt ?? def.prompt, helpText: c?.helpText ?? def.helpText ?? null, options };
  });
}
