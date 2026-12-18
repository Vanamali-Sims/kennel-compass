import type {
  Answers,
  BreedScore,
  Dimension,
  DimensionResult,
  Rating,
  ScorableBreed,
  SizeCategory,
} from './types';

/**
 * Weights for each dimension. Higher = counts more toward the final score.
 * Documented in docs/adr/0002-deterministic-scoring.md. Change them only with a test.
 */
export const WEIGHTS = {
  exercise: 3,
  space: 2,
  experience: 2,
  allergies: 3,
  kidsYoung: 2,
  kidsOlder: 1,
  otherPets: 1.5,
  grooming: 1.5,
  size: 1.5,
  alone: 1.5,
  priority: 2,
} as const;

/** Energy level (1-5) that matches how much daily exercise the person can give. */
export const ENERGY_TARGET: Record<Answers['activity'], number> = {
  under30: 1.5,
  from30to60: 2.5,
  from60to120: 4,
  over120: 5,
};

/** Minimum apartment rating needed for the home and yard. */
const SPACE_NEED: Record<Answers['home'], number> = { apartment: 4, courtyard: 3, smallYard: 2, bigYard: 1 };

const BEGINNER_NEED: Record<Answers['experience'], number> = { firstDog: 4, some: 3, experienced: 1 };
const GROOMING_MAX: Record<Answers['grooming'], number> = { minimal: 2, weekly: 3, daily: 5 };
const ALONE_NEED: Record<Answers['alone'], number> = { under4: 1, from4to8: 3, over8: 4 };

const SIZE_GROUPS: Record<Exclude<Answers['size'], 'any'>, SizeCategory[]> = {
  small: ['toy', 'small'],
  medium: ['medium'],
  large: ['large', 'giant'],
};
const SIZE_ORDER: SizeCategory[] = ['toy', 'small', 'medium', 'large', 'giant'];

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** 1 when the rating meets the need; falls by 0.25 for each point short. */
const meets = (rating: Rating, need: number) => (rating >= need ? 1 : clamp01(1 - (need - rating) / 4));

/** 1 when the rating is at or under the ceiling; falls by 0.25 for each point over. */
const under = (rating: Rating, ceiling: number) => (rating <= ceiling ? 1 : clamp01(1 - (rating - ceiling) / 4));

const ACTIVITY_TEXT: Record<Answers['activity'], string> = {
  under30: 'under 30 minutes of exercise a day',
  from30to60: '30 to 60 minutes of exercise a day',
  from60to120: '1 to 2 hours of exercise a day',
  over120: 'more than 2 hours of exercise a day',
};
const HOME_TEXT: Record<Answers['home'], string> = {
  apartment: 'an apartment with no yard',
  courtyard: 'a home with a courtyard',
  smallYard: 'a house with a small yard',
  bigYard: 'a house with a big yard',
};

/** Which trait each priority reads, and how to describe it. */
const PRIORITY: Record<Exclude<Answers['priority'], 'noPreference'>, { trait: 'trainability' | 'watchdog' | 'quietness'; good: string; weak: string }> = {
  trainingPartner: {
    trait: 'trainability',
    good: 'It loves to learn, so it makes a great training partner.',
    weak: 'It is less keen on structured training than you might like.',
  },
  guardian: {
    trait: 'watchdog',
    good: 'It is alert and will let you know when someone is at the door.',
    weak: 'It is not much of a watchdog.',
  },
  quiet: {
    trait: 'quietness',
    good: 'It is usually calm and quiet around the house.',
    weak: 'It can be noisy, with barking or howling.',
  },
};

function exercise(b: ScorableBreed, a: Answers): DimensionResult {
  const target = ENERGY_TARGET[a.activity];
  const e = b.traits.energy;
  const fit = clamp01(1 - Math.abs(e - target) / 4);
  let reason: string;
  if (fit >= 0.85) reason = `Its energy level suits ${ACTIVITY_TEXT[a.activity]}.`;
  else if (e > target) reason = `It needs more exercise than ${ACTIVITY_TEXT[a.activity]}.`;
  else reason = `It is calmer than your routine; it may not keep up on long outings.`;
  return { dimension: 'exercise', fit, weight: WEIGHTS.exercise, reason };
}

function space(b: ScorableBreed, a: Answers): DimensionResult {
  const fit = meets(b.traits.apartment, SPACE_NEED[a.home]);
  const reason =
    fit >= 0.85 ? `It copes well in ${HOME_TEXT[a.home]}.` : `It does best with more room than ${HOME_TEXT[a.home]}.`;
  return { dimension: 'space', fit, weight: WEIGHTS.space, reason };
}

function experience(b: ScorableBreed, a: Answers): DimensionResult {
  const fit = meets(b.traits.beginnerFriendly, BEGINNER_NEED[a.experience]);
  let reason: string;
  if (a.experience === 'experienced') reason = 'Your experience covers its training needs.';
  else if (fit >= 0.85)
    reason = a.experience === 'firstDog' ? 'It is a forgiving breed for a first dog.' : 'It is straightforward to train.';
  else reason = 'It can be a handful to train without prior dog experience.';
  return { dimension: 'experience', fit, weight: WEIGHTS.experience, reason };
}

function allergies(b: ScorableBreed, a: Answers): DimensionResult {
  if (a.allergies === 'no') {
    return { dimension: 'allergies', fit: 1, weight: 0, reason: 'Shedding was not a concern for you.' };
  }
  const s = b.traits.shedding;
  const fit = s <= 1 ? 1 : s === 2 ? 0.5 : 0;
  const reason =
    fit === 1
      ? 'It sheds very little, which can help with allergies (no dog is allergy-free).'
      : 'It sheds enough to be a problem with allergies.';
  return { dimension: 'allergies', fit, weight: WEIGHTS.allergies, reason };
}

function kids(b: ScorableBreed, a: Answers): DimensionResult {
  if (a.kids === 'none') {
    return { dimension: 'kids', fit: 1, weight: 0, reason: 'No children at home.' };
  }
  const need = a.kids === 'young' ? 4 : 3;
  const fit = meets(b.traits.kidFriendly, need);
  const who = a.kids === 'young' ? 'young children' : 'older children';
  const reason = fit >= 0.85 ? `It is usually good with ${who}.` : `It needs careful supervision around ${who}.`;
  return {
    dimension: 'kids',
    fit,
    weight: a.kids === 'young' ? WEIGHTS.kidsYoung : WEIGHTS.kidsOlder,
    reason,
  };
}

function otherPets(b: ScorableBreed, a: Answers): DimensionResult {
  if (a.otherPets === 'none') {
    return { dimension: 'otherPets', fit: 1, weight: 0, reason: 'No other pets at home.' };
  }
  const need = a.otherPets === 'cats' ? 4 : 3;
  const fit = meets(b.traits.otherPets, need);
  const who = a.otherPets === 'cats' ? 'cats' : 'other dogs';
  const reason = fit >= 0.85 ? `It tends to get along with ${who}.` : `It may not settle easily with ${who}.`;
  return { dimension: 'otherPets', fit, weight: WEIGHTS.otherPets, reason };
}

function grooming(b: ScorableBreed, a: Answers): DimensionResult {
  const fit = under(b.traits.grooming, GROOMING_MAX[a.grooming]);
  const reason =
    fit >= 0.85
      ? a.grooming === 'daily'
        ? 'You are happy to keep up with its coat care.'
        : 'Its coat care fits the time you want to spend.'
      : 'Its coat needs more brushing or clipping than you would like.';
  return { dimension: 'grooming', fit, weight: WEIGHTS.grooming, reason };
}

function size(b: ScorableBreed, a: Answers): DimensionResult {
  if (a.size === 'any') {
    return { dimension: 'size', fit: 1, weight: 0, reason: 'Any size suits you.' };
  }
  const group = SIZE_GROUPS[a.size];
  let fit: number;
  if (group.includes(b.size)) fit = 1;
  else {
    const i = SIZE_ORDER.indexOf(b.size);
    const nearest = Math.min(...group.map((g) => Math.abs(SIZE_ORDER.indexOf(g) - i)));
    fit = nearest === 1 ? 0.5 : 0;
  }
  const reason = fit === 1 ? `It is the ${a.size} size you asked for.` : `It is not the ${a.size} size you asked for.`;
  return { dimension: 'size', fit, weight: WEIGHTS.size, reason };
}

function alone(b: ScorableBreed, a: Answers): DimensionResult {
  const fit = meets(b.traits.aloneTolerance, ALONE_NEED[a.alone]);
  const reason =
    a.alone === 'under4'
      ? 'Someone is home most of the day, which suits it.'
      : fit >= 0.85
        ? 'It copes reasonably with time on its own.'
        : 'It struggles when left alone for long stretches.';
  return { dimension: 'alone', fit, weight: WEIGHTS.alone, reason };
}

function priority(b: ScorableBreed, a: Answers): DimensionResult {
  if (a.priority === 'noPreference') {
    return { dimension: 'priority', fit: 1, weight: 0, reason: 'No particular trait was a priority.' };
  }
  const p = PRIORITY[a.priority];
  // Continuous rather than a threshold, so a 5 beats a 4 here.
  const fit = (b.traits[p.trait] - 1) / 4;
  return { dimension: 'priority', fit, weight: WEIGHTS.priority, reason: fit >= 0.75 ? p.good : p.weak };
}

/** Hard mismatches. A breed with any of these ranks after every breed without one. */
function dealbreakers(b: ScorableBreed, a: Answers): Dimension[] {
  const out: Dimension[] = [];
  if (a.allergies === 'yes' && b.traits.shedding >= 3) out.push('allergies');
  if (a.kids === 'young' && b.traits.kidFriendly <= 2) out.push('kids');
  if (a.otherPets === 'cats' && b.traits.otherPets <= 1) out.push('otherPets');
  return out;
}

export function scoreBreed(b: ScorableBreed, a: Answers): BreedScore {
  const dims = [exercise, space, experience, allergies, kids, otherPets, grooming, size, alone, priority].map((f) =>
    f(b, a),
  );
  const active = dims.filter((d) => d.weight > 0);
  const total = active.reduce((s, d) => s + d.weight, 0);
  const raw = active.reduce((s, d) => s + d.weight * d.fit, 0) / total;

  const why = active
    .filter((d) => d.fit >= 0.85)
    .sort((x, y) => y.weight - x.weight || y.fit - x.fit)
    .slice(0, 3)
    .map((d) => d.reason);

  const weakest = [...active].sort((x, y) => x.fit - y.fit || y.weight - x.weight)[0];
  const concern = weakest && weakest.fit < 0.75 ? weakest.reason : null;

  return {
    slug: b.slug,
    name: b.name,
    score: Math.round(raw * 100),
    dealbreakers: dealbreakers(b, a),
    dimensions: dims,
    why,
    concern,
  };
}

/**
 * How far a breed clears the minimums the person set, weighted like the score.
 * Used only to break ties: two breeds that both "meet" a need are not equal if one clears it easily.
 */
export function surplus(b: ScorableBreed, a: Answers): number {
  const t = b.traits;
  let s = 0;
  s += WEIGHTS.space * (t.apartment - SPACE_NEED[a.home]);
  s += WEIGHTS.experience * (t.beginnerFriendly - BEGINNER_NEED[a.experience]);
  s += WEIGHTS.alone * (t.aloneTolerance - ALONE_NEED[a.alone]);
  s += WEIGHTS.grooming * (GROOMING_MAX[a.grooming] - t.grooming);
  if (a.kids !== 'none') s += (a.kids === 'young' ? WEIGHTS.kidsYoung : WEIGHTS.kidsOlder) * (t.kidFriendly - 3);
  if (a.otherPets !== 'none') s += WEIGHTS.otherPets * (t.otherPets - 3);
  if (a.allergies === 'yes') s += WEIGHTS.allergies * (1 - t.shedding);
  return s;
}

const EPSILON = 1e-9;

/**
 * Rank every breed for a set of answers.
 * Order: breeds without dealbreakers first, then by unrounded score (high to low),
 * then by surplus (how comfortably it clears your minimums), then by name.
 */
export function rankBreeds<T extends ScorableBreed>(breeds: readonly T[], a: Answers): BreedScore[] {
  const scored = breeds.map((b) => {
    const s = scoreBreed(b, a);
    const active = s.dimensions.filter((d) => d.weight > 0);
    const exact = active.reduce((t, d) => t + d.weight * d.fit, 0) / active.reduce((t, d) => t + d.weight, 0);
    return { s, exact, extra: surplus(b, a) };
  });
  scored.sort((x, y) => {
    const bad = Number(x.s.dealbreakers.length > 0) - Number(y.s.dealbreakers.length > 0);
    if (bad !== 0) return bad;
    if (Math.abs(y.exact - x.exact) > EPSILON) return y.exact - x.exact;
    if (y.extra !== x.extra) return y.extra - x.extra;
    return x.s.name.localeCompare(y.s.name);
  });
  return scored.map((x) => x.s);
}
