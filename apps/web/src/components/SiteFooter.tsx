import Link from 'next/link';
import type { SiteSettings } from '@/lib/types';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-20 border-t border-line bg-paper-deep">
      <div className="mx-auto grid max-w-5xl gap-6 px-5 py-10 text-sm text-slate sm:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="font-bold text-ink">{settings.disclaimer}</p>
          <p>{settings.ratingsNote}</p>
        </div>
        <ul className="space-y-2">
          <li>
            <Link href="/about" className="text-ink underline">
              How matching works and where the data comes from
            </Link>
          </li>
          <li>
            <Link href="/breeds" className="text-ink underline">
              All breeds
            </Link>
          </li>
          <li>Photos: Wikimedia Commons, credited on each breed page.</li>
        </ul>
      </div>
    </footer>
  );
}
