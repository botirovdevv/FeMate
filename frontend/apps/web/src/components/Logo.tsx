// "Tanga F 2.0" on the app's 120×120 grid (frontend/apps/mobile/src/components/Logo.tsx): an F whose short bar
// stops early, and a coin where the rest of it would be.
export function Logo({ size = 36, animated = false, className = '' }: { size?: number; animated?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="FeMate" className={`${animated ? 'logo-anim' : ''} ${className}`}>
      <rect width="120" height="120" rx="27" fill="#C6F432" />
      <g fill="#000">
        <rect className="stem" x="28" y="26" width="18" height="68" rx="9" />
        <rect className="bar top" x="28" y="26" width="62" height="18" rx="9" />
        <rect className="bar mid" x="28" y="52" width="28" height="18" rx="9" />
        <g className="coin">
          <circle cx="75" cy="61" r="11" />
          {size > 40 && <circle cx="75" cy="61" r="5.5" fill="none" stroke="#C6F432" strokeWidth="2.5" />}
        </g>
      </g>
    </svg>
  );
}
