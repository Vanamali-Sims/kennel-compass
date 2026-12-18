import { ImageResponse } from 'next/og';
import { getBreed, getBreeds } from '@/lib/data';
import { SIZE_LABELS, range } from '@/lib/traits';

export const alt = 'Breed summary card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getBreeds()).map((b) => ({ slug: b.slug }));
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = await getBreed(slug);
  const name = b?.name ?? 'Kennel Compass';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#f4f6f2', color: '#1d2b27', padding: '64px 72px', borderBottom: '24px solid #e9b824' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 44, height: 44, borderRadius: 999, border: '5px solid #1d2b27', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 10, height: 26, background: '#e9b824', transform: 'rotate(35deg)' }} />
          </div>
          <span>Kennel Compass</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: name.length > 22 ? 84 : 112, fontWeight: 800, lineHeight: 1, letterSpacing: -2 }}>{name}</div>
          {b && (
            <div style={{ marginTop: 28, fontSize: 36, color: '#5a6a65' }}>
              {`${SIZE_LABELS[b.size]}, ${range(b.weightKgMin, b.weightKgMax, 'kg')}, from ${b.origin}`}
            </div>
          )}
        </div>
        <div style={{ fontSize: 30, color: '#2e5b4f', fontWeight: 700 }}>Is it the right dog for you? Take the 2-minute quiz.</div>
      </div>
    ),
    size,
  );
}
