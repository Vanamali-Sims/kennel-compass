import type { Answers, QuestionKey } from './types';

export interface QuestionOption<K extends QuestionKey = QuestionKey> {
  value: Answers[K];
  label: string;
  helpText?: string;
}

export interface Question<K extends QuestionKey = QuestionKey> {
  key: K;
  prompt: string;
  helpText?: string;
  options: QuestionOption<K>[];
}

/**
 * Default question wording. Strapi can override prompt, help text, option labels and order,
 * but the keys and option values below are fixed: the scorer only understands these.
 */
export const DEFAULT_QUESTIONS: { [K in QuestionKey]: Question<K> }[QuestionKey][] = [
  {
    key: 'home',
    prompt: 'Where would the dog live?',
    options: [
      { value: 'apartment', label: 'Apartment or unit, no yard' },
      { value: 'courtyard', label: 'Townhouse or unit with a courtyard' },
      { value: 'smallYard', label: 'House with a small yard' },
      { value: 'bigYard', label: 'House with a big, fenced yard' },
    ],
  },
  {
    key: 'activity',
    prompt: 'How much exercise can you give a dog each day?',
    helpText: 'Walks, runs and active play all count.',
    options: [
      { value: 'under30', label: 'Under 30 minutes' },
      { value: 'from30to60', label: '30 to 60 minutes' },
      { value: 'from60to120', label: '1 to 2 hours' },
      { value: 'over120', label: 'More than 2 hours' },
    ],
  },
  {
    key: 'experience',
    prompt: 'How much experience do you have with dogs?',
    options: [
      { value: 'firstDog', label: 'This would be my first dog' },
      { value: 'some', label: "I've had a dog before" },
      { value: 'experienced', label: "I've trained several dogs" },
    ],
  },
  {
    key: 'allergies',
    prompt: 'Does anyone at home have dog allergies?',
    helpText: 'No breed is allergy-free, but low-shedding coats can help.',
    options: [
      { value: 'no', label: 'No' },
      { value: 'yes', label: 'Yes' },
    ],
  },
  {
    key: 'kids',
    prompt: 'Are there children at home?',
    options: [
      { value: 'none', label: 'No children' },
      { value: 'older', label: 'Children aged 6 and over' },
      { value: 'young', label: 'Children under 6' },
    ],
  },
  {
    key: 'otherPets',
    prompt: 'Any other pets?',
    options: [
      { value: 'none', label: 'No other pets' },
      { value: 'dogs', label: 'Another dog' },
      { value: 'cats', label: 'A cat' },
    ],
  },
  {
    key: 'grooming',
    prompt: 'How much grooming are you happy to do?',
    options: [
      { value: 'minimal', label: 'As little as possible' },
      { value: 'weekly', label: 'A good brush once a week' },
      { value: 'daily', label: 'Daily brushing and regular clips are fine' },
    ],
  },
  {
    key: 'size',
    prompt: 'What size dog would you like?',
    options: [
      { value: 'small', label: 'Small' },
      { value: 'medium', label: 'Medium' },
      { value: 'large', label: 'Large' },
      { value: 'any', label: "I don't mind" },
    ],
  },
  {
    key: 'alone',
    prompt: 'On a typical weekday, how long would the dog be home alone?',
    options: [
      { value: 'under4', label: 'Under 4 hours' },
      { value: 'from4to8', label: '4 to 8 hours' },
      { value: 'over8', label: 'More than 8 hours' },
    ],
  },
  {
    key: 'priority',
    prompt: 'What would you most like from your dog?',
    options: [
      { value: 'trainingPartner', label: 'A training partner for sports, tricks and long outings' },
      { value: 'guardian', label: 'A watchful dog that lets me know when someone is around' },
      { value: 'quiet', label: 'A calm, quiet housemate' },
      { value: 'noPreference', label: 'No strong preference' },
    ],
  },
];

export const QUESTION_KEYS = DEFAULT_QUESTIONS.map((q) => q.key) as QuestionKey[];

const ALLOWED: Record<string, Set<string>> = Object.fromEntries(
  DEFAULT_QUESTIONS.map((q) => [q.key, new Set(q.options.map((o) => String(o.value)))]),
);

export function isValidAnswer(key: string, value: string): boolean {
  return ALLOWED[key]?.has(value) ?? false;
}

/** Read answers from a URL query string. Returns null unless every question has a valid answer. */
export function parseAnswers(params: URLSearchParams | Record<string, string | string[] | undefined>): Answers | null {
  const get = (k: string): string | undefined => {
    if (params instanceof URLSearchParams) return params.get(k) ?? undefined;
    const v = params[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const out: Record<string, string> = {};
  for (const k of QUESTION_KEYS) {
    const v = get(k);
    if (v === undefined || !isValidAnswer(k, v)) return null;
    out[k] = v;
  }
  return out as unknown as Answers;
}

/** Turn answers into a query string, in question order, so result URLs are stable and shareable. */
export function encodeAnswers(a: Answers): string {
  const p = new URLSearchParams();
  for (const k of QUESTION_KEYS) p.set(k, a[k]);
  return p.toString();
}
