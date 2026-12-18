import Link from 'next/link';
import { CompassMark } from './Logo';

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 text-ink no-underline">
          <CompassMark size={30} />
          <span className="font-display display-condensed text-xl leading-none">Kennel Compass</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 text-base sm:gap-3">
            <li>
              <Link href="/breeds" className="rounded px-2 py-2 font-bold text-ink hover:underline">
                Breeds
              </Link>
            </li>
            <li>
              <Link href="/quiz" className="btn btn-primary min-h-0 px-4 py-2">
                Take the quiz
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
