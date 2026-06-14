import { useState } from 'react';

interface Props {
  /** Real logo image URL (e.g. from DeFiLlama). When absent or failing to load,
   *  the colored initials badge is shown instead. */
  src?: string | null;
  /** Initials fallback, e.g. "BR". */
  initials: string;
  /** Background color for the fallback badge. */
  color: string;
  /** Alt text / issuer name. */
  name?: string;
  /** Pixel size of the square. Defaults to 32 (h-8 w-8). */
  size?: number;
  className?: string;
}

/** Square brand logo with a graceful fallback to colored initials. */
export default function IssuerLogo({
  src,
  initials,
  color,
  name,
  size = 32,
  className = '',
}: Props) {
  const [failed, setFailed] = useState(false);
  const dimension = { width: size, height: size };
  const radius = size >= 48 ? 'rounded-xl' : 'rounded-lg';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name ? `${name} logo` : 'logo'}
        loading="lazy"
        onError={() => setFailed(true)}
        style={dimension}
        className={`shrink-0 ${radius} bg-white object-contain shadow-card ring-1 ring-bg-border/60 ${className}`}
      />
    );
  }

  return (
    <div
      style={{ background: color, ...dimension }}
      className={`flex shrink-0 items-center justify-center ${radius} font-bold text-white shadow-card ${className}`}
    >
      <span style={{ fontSize: Math.max(9, size * 0.32) }}>{initials}</span>
    </div>
  );
}

