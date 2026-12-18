import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_QUESTIONS,
  QUESTION_KEYS,
  encodeAnswers,
  parseAnswers,
  rankBreeds,
  scoreBreed,
  type Answers,
  type ScorableBreed,
} from '../src';

const seedPath = fileURLToPath(new URL('../../../apps/cms/data/seed.json', import.meta.url));
const seed = JSON.parse(readFileSync(seedPath, 'utf8')) as {
  breeds: ScorableBreed[];
  quizQuestions: { key: string; options: { value: string }[] }[];
};
const breeds = seed.breeds;
const bySlug = (s: string) => {
  const b = breeds.find((x) => x.slug === s);
  if (!b) throw new Error(`missing breed ${s}`);
  return b;
};

const base: Answers = {
  home: 'smallYard',
  activity: 'from30to60',
  experience: 'some',
  allergies: 'no',
  kids: 'none',
  otherPets: 'none',
  grooming: 'weekly',
  size: 'any',
  alone: 'from4to8',
  priority: 'noPreference',
};

/** Every combination of answers, in question order. */
function* allAnswers(): Generator<Answers> {
  const lists = DEFAULT_QUESTIONS.map((q) => q.options.map((o) => o.value as string));
  const idx = lists.map(() => 0);
  while (true) {
    const a: Record<string, string> = {};
    QUESTION_KEYS.forEach((k, i) => (a[k] = lists[i]![idx[i]!]!));
    yield a as unknown as Answers;
    let i = lists.length - 1;
    while (i >= 0 && ++idx[i]! === lists[i]!.length) idx[i--] = 0;
    if (i < 0) return;
  }
}

describe('scoreBreed', () => {
  it('returns a whole-number score between 0 and 100', () => {
    for (const b of breeds) {
      const s = scoreBreed(b, base);
      expect(Number.isInteger(s.score)).toBe(true);
      expect(s.score).toBeGreaterThanOrEqual(0);
      expect(s.score).toBeLessThanOrEqual(100);
    }
  });

  it('is deterministic: same answers, same result', () => {
    expect(rankBreeds(breeds, base)).toEqual(rankBreeds(breeds, base));
  });

  it('skips questions that do not apply (weight 0)', () => {
    const s = scoreBreed(bySlug('labrador-retriever'), base);
    const skipped = s.dimensions.filter((d) => d.weight === 0).map((d) => d.dimension);
    expect(skipped.sort()).toEqual(['allergies', 'kids', 'otherPets', 'priority', 'size']);
  });

  it('gives at most three reasons and only from strong fits', () => {
    for (const b of breeds) {
      const s = scoreBreed(b, base);
      expect(s.why.length).toBeLessThanOrEqual(3);
      const strong = s.dimensions.filter((d) => d.weight > 0 && d.fit >= 0.85).map((d) => d.reason);
      for (const r of s.why) expect(strong).toContain(r);
    }
  });

  it('only raises a concern when some fit is below 0.75', () => {
    for (const b of breeds) {
      const s = scoreBreed(b, base);
      const weak = s.dimensions.some((d) => d.weight > 0 && d.fit < 0.75);
      expect(s.concern !== null).toBe(weak);
    }
  });
});

describe('dealbreakers', () => {
  it('flags heavy shedders when someone has allergies', () => {
    const s = scoreBreed(bySlug('german-shepherd'), { ...base, allergies: 'yes' });
    expect(s.dealbreakers).toContain('allergies');
  });

  it('never ranks a dealbreaker breed above one without', () => {
    const a: Answers = { ...base, allergies: 'yes', kids: 'young', otherPets: 'cats' };
    const ranked = rankBreeds(breeds, a);
    const firstBad = ranked.findIndex((r) => r.dealbreakers.length > 0);
    const lastGood = ranked.map((r) => r.dealbreakers.length === 0).lastIndexOf(true);
    if (firstBad !== -1) expect(lastGood).toBeLessThan(firstBad);
  });

  it('puts only low-shedding breeds on top for allergy homes', () => {
    const top3 = rankBreeds(breeds, { ...base, allergies: 'yes' }).slice(0, 3);
    for (const r of top3) expect(bySlug(r.slug).traits.shedding).toBeLessThanOrEqual(1);
  });
});

describe('sanity checks on real answers', () => {
  it('an active, experienced owner with a big yard gets a working breed first', () => {
    const top = rankBreeds(breeds, {
      ...base,
      activity: 'over120',
      experience: 'experienced',
      home: 'bigYard',
      alone: 'under4',
    })[0]!;
    expect(bySlug(top.slug).traits.energy).toBe(5);
  });

  it('a first-time owner in an apartment with little time gets an apartment-friendly breed first', () => {
    const top = rankBreeds(breeds, {
      ...base,
      home: 'apartment',
      activity: 'under30',
      experience: 'firstDog',
    })[0]!;
    expect(bySlug(top.slug).traits.apartment).toBeGreaterThanOrEqual(4);
    expect(bySlug(top.slug).traits.energy).toBeLessThanOrEqual(2);
  });
});

describe('priority question', () => {
  it('a training-partner priority lifts a high-trainability breed to the top', () => {
    const top = rankBreeds(breeds, { ...base, priority: 'trainingPartner', activity: 'over120', experience: 'experienced' })[0]!;
    expect((bySlug(top.slug).traits as unknown as Record<string, number>).trainability).toBe(5);
  });
});

describe('reachability', () => {
  it('every breed is ranked first by at least one set of answers', () => {
    const firsts = new Set<string>();
    for (const a of allAnswers()) firsts.add(rankBreeds(breeds, a)[0]!.slug);
    const unreachable = breeds.map((b) => b.slug).filter((s) => !firsts.has(s));
    expect(unreachable).toEqual([]);
  }, 120_000);
});

describe('answers in the URL', () => {
  it('round-trips through the query string', () => {
    expect(parseAnswers(new URLSearchParams(encodeAnswers(base)))).toEqual(base);
  });

  it('rejects missing or unknown values', () => {
    const p = new URLSearchParams(encodeAnswers(base));
    p.set('home', 'castle');
    expect(parseAnswers(p)).toBeNull();
    p.delete('home');
    expect(parseAnswers(p)).toBeNull();
  });
});

describe('seeded quiz questions match the scorer', () => {
  it('has the same keys and option values as DEFAULT_QUESTIONS', () => {
    const fromSeed = seed.quizQuestions.map((q) => [q.key, q.options.map((o) => o.value)]);
    const fromCode = DEFAULT_QUESTIONS.map((q) => [q.key, q.options.map((o) => o.value)]);
    expect(fromSeed).toEqual(fromCode);
  });
});
