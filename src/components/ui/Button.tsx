import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
  icon?: ReactNode;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'glass-dark-pill hover:opacity-95 active:scale-[0.985] disabled:opacity-45',
  secondary:
    'glass-card text-text-primary hover:bg-white/90 active:scale-[0.985] disabled:opacity-45',
  tertiary:
    'bg-black/[0.045] text-text-primary border border-black/[0.07] hover:bg-black/[0.075] active:scale-[0.985] disabled:opacity-45',
  destructive:
    'bg-[#1c1c1e] text-white border border-black/15 hover:bg-black active:scale-[0.985] disabled:opacity-45',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-black/[0.04] disabled:opacity-40',
};

export function Button({
  variant = 'primary',
  fullWidth = false,
  icon,
  loading = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold leading-6 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black cursor-pointer disabled:cursor-not-allowed ${
        fullWidth ? 'w-full' : ''
      } ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {loading ? (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        icon
      )}
      <span>{children}</span>
    </button>
  );
}
