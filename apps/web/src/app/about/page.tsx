import { WEIGHTS } from '@kc/scoring';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent } from '@/lib/data';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'How matching works',
  description: 'The exact rules behind Kennel Compass matches, where the breed facts come from, and what the ratings mean.',
  alternates: { canonical: '/about' },
};

const ROWS: [string, number | string, string][] = [
  ['Daily exercise', WEIGHTS.exercise, 'How close the breed’s energy is to what your routine can give.'],
  ['Allergies', WEIGHTS.allergies, 'Only counted if someone has allergies. Heavy shedders are ranked last.'],
  ['Home and yard', WEIGHTS.space, 'Whether the breed copes with the space you have.'],
  ['Experience', WEIGHTS.experience, 'How forgiving the breed is for your level of dog experience.'],
  ['Children', `${WEIGHTS.kidsYoung} (under 6) or ${WEIGHTS.kidsOlder} (6+)`, 'Breeds rated 2 or less with children rank last if you have young kids.'],
  ['What you want most', WEIGHTS.priority, 'Trainability, watchdog or quietness, if you picked one.'],
  ['Other pets', WEIGHTS.otherPets, 'Breeds rated 1 with other pets rank last if you have a cat.'],
  ['Grooming', WEIGHTS.grooming, 'Whether its coat care fits the time you want to spend.'],
  ['Size', WEIGHTS.size, 'Only counted if you chose a size.'],
  ['Time alone', WEIGHTS.alone, 'How well the breed copes with your typical weekday.'],
];

export default async function AboutPage() {
  const { siteSettings, breeds } = await getContent();
  return (
    <div className="mx-auto max-w-3xl px-5 pb-10 pt-8">
      <h1 className="display-condensed text-4xl sm:text-5xl">How matching works</h1>
      <p className="mt-4 text-lg">
        Kennel Compass ranks {breeds.length} breeds against your answers with fixed rules. There is no AI in the
        ranking, and the same answers always give the same result.
      </p>

      <h2 className="display-condensed mt-10 text-3xl">The rules</h2>
      <p className="mt-3">
        Each answer is compared with a breed’s rating and turns into a fit between 0 and 1. Fits are combined into a
        weighted average and shown as a percentage. Questions that don’t apply to you, such as children when you have
        none, are left out. The weights:
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-4">What it checks</th>
              <th scope="col" className="py-2 pr-4">Weight</th>
              <th scope="col" className="py-2">How</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([what, w, how]) => (
              <tr key={what} className="border-b border-line align-top">
                <th scope="row" className="py-2 pr-4 font-bold">{what}</th>
                <td className="py-2 pr-4 tabular-nums">{w}</td>
                <td className="py-2">{how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4">
        When two breeds score the same, the one that clears your needs by more comes first. The scoring code and its
        tests are public in the project’s repository, including a test that every breed can come first for some set of
        answers.
      </p>

      <h2 className="display-condensed mt-10 text-3xl">Where the facts come from</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>Origin, weight and height: English Wikipedia (CC BY-SA 4.0), with Wikidata (CC0) filling gaps.</li>
        <li>
          Lifespan: median survival from McMillan et al. (2024), “Longevity of companion dog breeds: those at risk from
          early death”, <i>Scientific Reports</i> 14:531, a study of UK dogs (CC BY 4.0).{' '}
          <a href="https://doi.org/10.1038/s41598-023-50458-w" className="underline">Read the study</a>.
        </li>
        <li>Photos: Wikimedia Commons, with the photographer and licence credited under each photo.</li>
        <li>Each breed page lists exactly which source covers which fact.</li>
      </ul>

      <h2 className="display-condensed mt-10 text-3xl">What the ratings are</h2>
      <p className="mt-3">{siteSettings.ratingsNote}</p>
      <p className="mt-3 font-bold">{siteSettings.disclaimer}</p>

      <Link href="/quiz" className="btn btn-primary mt-8">
        Take the quiz
      </Link>
    </div>
  );
}
