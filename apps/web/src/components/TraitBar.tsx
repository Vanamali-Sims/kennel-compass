import type { Traits } from '@kc/scoring';
import { TRAIT_LABELS } from '@/lib/traits';

/** Five segments, filled to the rating. Text gives the value to screen readers and colour-blind readers. */
export function TraitBar({ trait, value, need }: { trait: keyof Traits; value: number; need?: number }) {
  const t = TRAIT_LABELS[trait];
  return (
    <div className="grid grid-cols-[minmax(8rem,11rem)_1fr] items-center gap-3 py-1.5">
      <dt className="text-sm font-bold">{t.label}</dt>
      <dd className="flex items-center gap-3">
        <span className="flex gap-1" role="img" aria-label={`${value} out of 5: ${value <= 2 ? t.low : value >= 4 ? t.high : 'moderate'}`}>
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`relative block h-3 w-6 rounded-sm sm:w-8 ${i <= value ? 'bg-gum' : 'bg-paper-deep ring-1 ring-line ring-inset'}`}
            >
              {need === i && <span className="absolute -top-1.5 left-1/2 h-6 w-0.5 -translate-x-1/2 bg-wattle" aria-hidden="true" />}
            </span>
          ))}
        </span>
        <span className="text-sm text-slate tabular-nums">{value}/5</span>
      </dd>
    </div>
  );
}
