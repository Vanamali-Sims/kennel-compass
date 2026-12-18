import type { Metadata, Viewport } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getContent } from '@/lib/data';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: find a dog breed that fits your life`, template: `%s | ${SITE_NAME}` },
  description:
    'Answer ten quick questions about your home, routine and family, and get three dog breeds that suit you, with the reasons spelled out.',
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_AU' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#f4f6f2' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { siteSettings } = await getContent();
  return (
    <html lang="en-AU">
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <SiteFooter settings={siteSettings} />
      </body>
    </html>
  );
}
