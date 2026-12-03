import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { soundEngine } from '@/audio/soundEngine';

/* ------------------------------------------------------------------ */
/* Shared class fragments — the anti-AI design system in one place.    */
/* ------------------------------------------------------------------ */

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent-blue';

export const TRANSITION =
  'transition-all duration-snap ease-mech will-change-transform';

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-blue text-carbon border-accent-blue hover:brightness-110 active:brightness-95',
  secondary:
    'bg-slate text-crisp border-grid hover:bg-slate-hover hover:border-crisp/25',
  ghost:
    'bg-transparent text-crisp/70 border-transparent hover:text-crisp hover:bg-slate',
  danger:
    'bg-transparent text-accent-red border-accent-red/40 hover:bg-accent-red/10 hover:border-accent-red',
};

export function Button({
  variant = 'secondary',
  fullWidth = false,
  className = '',
  children,
  onClick,
  onMouseEnter,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(event) => {
        if (disabled) return;
        soundEngine.playClick();
        onClick?.(event);
      }}
      onMouseEnter={(event) => {
        if (!disabled) soundEngine.playHover();
        onMouseEnter?.(event);
      }}
      className={[
        'inline-flex items-center justify-center gap-2 border px-4 py-2.5',
        'font-display text-sm font-bold uppercase tracking-tactical',
        'rounded-sharp select-none',
        TRANSITION,
        'active:translate-y-[1px]',
        FOCUS_RING,
        'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:translate-y-0',
        fullWidth ? 'w-full' : '',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Panel                                                               */
/* ------------------------------------------------------------------ */

export function Panel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-sharp border border-grid bg-slate ${className}`}
    >
      {children}
    </div>
  );
}

/** Section label used above panels / control groups. */
export function SectionLabel({
  index,
  children,
}: {
  index?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {index ? (
        <span className="font-mono text-[9px] tabular-nums text-accent-blue">
          {index}
        </span>
      ) : null}
      <span className="font-mono text-[10px] uppercase tracking-tactical text-crisp/45">
        {children}
      </span>
      <span className="h-px flex-1 bg-grid" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chip / Badge                                                        */
/* ------------------------------------------------------------------ */

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'blue' | 'green' | 'red';
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: 'border-grid text-crisp/60 bg-carbon',
    blue: 'border-accent-blue/40 text-accent-blue bg-accent-blue/5',
    green: 'border-accent-green/40 text-accent-green bg-accent-green/5',
    red: 'border-accent-red/40 text-accent-red bg-accent-red/5',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sharp border px-2 py-0.5 font-mono text-[10px] uppercase tracking-tactical ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}