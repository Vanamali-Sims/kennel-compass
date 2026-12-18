import Link from 'next/link';
import { CompassMark } from './Logo';

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-ink no-underline">
          <CompassMark size={28} />
          <span className="font-display display-condensed whitespace-nowrap text-lg leading-none sm:text-xl">Kennel Compass</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 text-base sm:gap-3">
            <li>
              <Link href="/breeds" className="whitespace-nowrap rounded px-2 py-2 font-bold text-ink hover:underline">
                Breeds
              </Link>
            </li>
            <li>
              <Link href="/quiz" className="btn btn-primary min-h-11 whitespace-nowrap px-4 py-2">
                <span className="sm:hidden">Quiz</span>
                <span className="hidden sm:inline">Take the quiz</span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
