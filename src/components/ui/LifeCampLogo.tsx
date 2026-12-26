interface LifeCampLogoProps {
  /** Pixel width and height of the square mark (default 28). */
  size?: number;
  /** 'dark' renders black squircle with white mark; 'light' inverts for dark surfaces. */
  tone?: 'dark' | 'light';
  /** Enables the approved Stepping Ascent (گام‌به‌گام) calm motion. */
  animated?: boolean;
  /** Shows the Persian wordmark «لایف کمپ» beside the mark in RTL layout. */
  withWordmark?: boolean;
  /** Optional subtitle below the wordmark (e.g. product promise). */
  subtitle?: string;
  className?: string;
}

export function LifeCampLogo({
  size = 28,
  tone = 'dark',
  animated = true,
  withWordmark = false,
  subtitle,
  className = '',
}: LifeCampLogoProps) {
  const isDark = tone === 'dark';
  const bg = isDark ? '#0B0B0C' : '#FFFFFF';
  const fg = isDark ? '#FFFFFF' : '#0B0B0C';
  const baseOpacity = isDark ? 0.4 : 0.32;

  const mark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={withWordmark ? undefined : 'img'}
      aria-hidden={withWordmark ? true : undefined}
      aria-label={withWordmark ? undefined : 'لایف کمپ'}
      className={`shrink-0 ${animated ? 'lc-logo-step' : ''}`}
    >
      <rect width="64" height="64" rx="18" fill={bg} />
      <circle className="lc-step-3" cx="21" cy="20" r="5" fill={fg} />
      <rect className="lc-step-2" x="16" y="30" width="26" height="7" rx="3.5" fill={fg} />
      <rect
        className="lc-step-1"
        x="34"
        y="41"
        width="14"
        height="7"
        rx="3.5"
        fill={fg}
        fillOpacity={baseOpacity}
      />
    </svg>
  );

  if (!withWordmark) {
    return mark;
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {mark}
      <span className="flex flex-col text-start leading-tight">
        <span
          className={`text-[14px] font-bold tracking-tight ${
            isDark ? 'text-text-primary' : 'text-white'
          }`}
        >
          لایف کمپ
        </span>
        {subtitle && (
          <span
            className={`text-[11px] font-medium ${
              isDark ? 'text-text-secondary' : 'text-white/70'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
