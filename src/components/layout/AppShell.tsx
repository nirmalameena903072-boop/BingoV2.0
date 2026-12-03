import type { ReactNode } from 'react';

/**
 * AppShell
 * --------
 * The root tactical frame. Exactly 100dvh, zero page scroll, no bounce.
 * All screen content is composed inside this fixed viewport container.
 *
 * Safe-area insets are honored for notched landscape devices.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative h-[100dvh] w-screen overflow-hidden bg-carbon text-crisp"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      {/* Faint structural grid backdrop — flat, no gradients. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(35,42,53,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(35,42,53,0.55) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="relative z-10 flex h-full w-full flex-col">{children}</div>
    </div>
  );
}