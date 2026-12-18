import Link from 'next/link';
import { BreedPhoto } from '@/components/BreedPhoto';
import { CompassMark } from '@/components/Logo';
import { getBreeds } from '@/lib/data';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const SHORTCUTS = [
  { href: '/breeds?apartment=1', label: 'Suits apartment living' },
  { href: '/breeds?shedding=low', label: 'Low shedding' },
  { href: '/breeds?kids=1', label: 'Great with young kids' },
  { href: '/breeds?energy=high', label: 'For active owners' },
  { href: '/breeds?beginner=1', label: 'Good first dogs' },
];

export default async function HomePage() {
  const breeds = await getBreeds();
  const hero = ['australian-kelpie', 'cavalier-king-charles-spaniel', 'greyhound']
    .map((s) => breeds.find((b) => b.slug === s))
    .filter((b) => b !== undefined);

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/breeds?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />

      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-12 pt-10 md:grid-cols-[1.15fr_1fr] md:pt-16">
        <div>
          <h1 className="display-condensed text-[3.4rem] leading-[0.95] sm:text-[4.6rem]">Which dog fits your life?</h1>
          <p className="mt-6 max-w-[34ch] text-lg">
            Ten quick questions about your home, your days and your family. You get three breeds that suit you, and
            the reasons for each.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/quiz" className="btn btn-primary">
              Start the quiz
            </Link>
            <Link href="/breeds" className="btn btn-quiet">
              Browse all {breeds.length} breeds
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate">About two minutes. Nothing to sign up for, nothing stored.</p>
        </div>

        <div className="relative grid grid-cols-6 grid-rows-[auto_auto] gap-3" aria-label="Three of the breeds in the guide">
          {hero[0] && (
            <BreedPhoto image={hero[0].image} sizes="(min-width: 768px) 30vw, 70vw" priority className="col-span-4 row-span-1" />
          )}
          {hero[1] && <BreedPhoto image={hero[1].image} sizes="(min-width: 768px) 18vw, 40vw" className="col-span-2 self-end" />}
          {hero[2] && <BreedPhoto image={hero[2].image} sizes="(min-width: 768px) 22vw, 50vw" className="col-span-3 col-start-3" />}
          <div className="absolute -left-3 bottom-6 hidden rounded-full bg-paper p-2 text-ink shadow-[0_0_0_2px_#1D2B27] md:block">
            <CompassMark size={56} angle={-20} />
          </div>
        </div>
      </section>

      <section aria-labelledby="how" className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-5xl px-5 py-12">
          <h2 id="how" className="display-condensed text-3xl">
            How it works
          </h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              ['Tell us about your life', 'Your home, how much exercise you can give, kids, other pets, allergies and time alone.'],
              ['See your three best matches', 'Each comes with what fits, and one honest thing to watch out for.'],
              ['Read up before you decide', 'Compare breeds side by side and check care needs, sizes and lifespans.'],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4">
                <span className="font-display display-condensed text-4xl leading-none text-gum" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-slate">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="shortcuts" className="mx-auto max-w-5xl px-5 py-12">
        <h2 id="shortcuts" className="display-condensed text-3xl">
          Or start from what matters to you
        </h2>
        <ul className="mt-6 flex flex-wrap gap-3">
          {SHORTCUTS.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="inline-block rounded-full border-2 border-gum px-4 py-2 font-bold text-gum hover:bg-gum hover:text-white"
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-5">
        <p className="max-w-[60ch] text-slate">
          Facts like weight, height and lifespan come from open sources, credited on every breed page. Trait ratings are
          our own judgement, and the matching rules are published in full.{' '}
          <Link href="/about" className="font-bold text-ink underline">
            See how matching works
          </Link>
        </p>
      </section>
    </>
  );
}
