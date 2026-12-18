/** A trait rating: 1 = low, 5 = high. Editorial, not breed-club data. */
export type Rating = 1 | 2 | 3 | 4 | 5;

export type SizeCategory = 'toy' | 'small' | 'medium' | 'large' | 'giant';

export interface Traits {
  energy: Rating;
  shedding: Rating;
  grooming: Rating;
  kidFriendly: Rating;
  apartment: Rating;
  beginnerFriendly: Rating;
  aloneTolerance: Rating;
  otherPets: Rating;
  trainability: Rating;
  watchdog: Rating;
  quietness: Rating;
}

/** The slice of a breed the scorer needs. The web app passes the full breed. */
export interface ScorableBreed {
  slug: string;
  name: string;
  size: SizeCategory;
  traits: Traits;
}

export interface Answers {
  home: 'apartment' | 'courtyard' | 'smallYard' | 'bigYard';
  activity: 'under30' | 'from30to60' | 'from60to120' | 'over120';
  experience: 'firstDog' | 'some' | 'experienced';
  allergies: 'yes' | 'no';
  kids: 'none' | 'older' | 'young';
  otherPets: 'none' | 'dogs' | 'cats';
  grooming: 'minimal' | 'weekly' | 'daily';
  size: 'small' | 'medium' | 'large' | 'any';
  alone: 'under4' | 'from4to8' | 'over8';
  priority: 'trainingPartner' | 'guardian' | 'quiet' | 'noPreference';
}

export type QuestionKey = keyof Answers;

export type Dimension =
  | 'exercise'
  | 'space'
  | 'experience'
  | 'allergies'
  | 'kids'
  | 'otherPets'
  | 'grooming'
  | 'size'
  | 'alone'
  | 'priority';

export interface DimensionResult {
  dimension: Dimension;
  /** 0 to 1, where 1 is a perfect fit. */
  fit: number;
  /** How much this dimension counts for these answers. 0 means it was skipped. */
  weight: number;
  /** Plain-English reason, written for the person who took the quiz. */
  reason: string;
}

export interface BreedScore {
  slug: string;
  name: string;
  /** 0 to 100, rounded to a whole number. */
  score: number;
  /** A hard mismatch (e.g. heavy shedder with allergies). Ranked after every breed without one. */
  dealbreakers: Dimension[];
  dimensions: DimensionResult[];
  /** Up to three strongest reasons this breed fits. */
  why: string[];
  /** The weakest fit for these answers, if any dimension is below 0.75. */
  concern: string | null;
}
