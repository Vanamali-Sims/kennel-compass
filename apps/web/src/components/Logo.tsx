/** Compass rose with a wattle-yellow needle. Decorative; the wordmark carries the name. */
export function CompassMark({ size = 32, angle = 35 }: { size?: number; angle?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <g transform={`rotate(${angle} 16 16)`}>
        <path d="M16 4.5 L19.2 16 L16 14.4 L12.8 16 Z" fill="#E9B824" stroke="#1D2B27" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M16 27.5 L12.8 16 L16 17.6 L19.2 16 Z" fill="currentColor" />
      </g>
      <circle cx="16" cy="16" r="1.6" fill="#1D2B27" />
    </svg>
  );
}
