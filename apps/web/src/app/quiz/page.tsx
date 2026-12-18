import type { Metadata } from 'next';
import { Quiz } from '@/components/Quiz';
import { getContent } from '@/lib/data';
import { mergeQuestions } from '@/lib/questions';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Breed matching quiz',
  description: 'Ten questions about your home, routine and family. Get three dog breeds that suit you, with reasons.',
  alternates: { canonical: '/quiz' },
};

export default async function QuizPage() {
  const { quizQuestions } = await getContent();
  return (
    <div className="mx-auto max-w-2xl px-5 pb-10 pt-8">
      <Quiz questions={mergeQuestions(quizQuestions)} />
    </div>
  );
}
