import Image from 'next/image';
import type { BreedImage } from '@/lib/types';

export function BreedPhoto({
  image,
  sizes,
  priority = false,
  showCredit = false,
  className = '',
}: {
  image: BreedImage | null;
  sizes: string;
  priority?: boolean;
  showCredit?: boolean;
  className?: string;
}) {
  if (!image) {
    return <div className={`aspect-[4/3] bg-paper-deep ${className}`} aria-hidden="true" />;
  }
  return (
    <figure className={className}>
      <Image
        src={image.url}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        priority={priority}
        className="aspect-[4/3] w-full rounded-lg object-cover"
      />
      {showCredit && (
        <figcaption className="mt-2 text-sm text-slate">
          Photo: {image.author},{' '}
          {image.licenceUrl ? (
            <a href={image.licenceUrl} className="underline" rel="license noopener">
              {image.licence}
            </a>
          ) : (
            image.licence
          )}
          , via{' '}
          <a href={image.sourcePage} className="underline">
            Wikimedia Commons
          </a>
        </figcaption>
      )}
    </figure>
  );
}
