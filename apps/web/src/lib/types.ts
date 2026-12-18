import type { SizeCategory, Traits } from '@kc/scoring';

export interface BreedImage {
  url: string;
  width: number;
  height: number;
  alt: string;
  author: string;
  licence: string;
  licenceUrl: string | null;
  sourcePage: string;
}

export interface BreedSource {
  label: string;
  url: string;
  licence: string;
  covers: string;
}

export interface Faq {
  question: string;
  answer: string;
  order: number;
}

export interface Breed {
  name: string;
  slug: string;
  summary: string;
  origin: string;
  size: SizeCategory;
  weightKgMin: number;
  weightKgMax: number;
  heightCmMin: number;
  heightCmMax: number;
  lifespanMin: number | null;
  lifespanMax: number | null;
  lifespanNote: string | null;
  traits: Traits;
  careNotes: string;
  watchOut: string;
  image: BreedImage | null;
  sources: BreedSource[];
  faqs: Faq[];
  similarBreeds: string[];
}

export interface QuizQuestionContent {
  key: string;
  prompt: string;
  helpText: string | null;
  order: number;
  options: { label: string; value: string; helpText: string | null }[];
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  disclaimer: string;
  ratingsNote: string;
}

export interface Content {
  source: 'cms' | 'snapshot';
  siteSettings: SiteSettings;
  quizQuestions: QuizQuestionContent[];
  breeds: Breed[];
}
