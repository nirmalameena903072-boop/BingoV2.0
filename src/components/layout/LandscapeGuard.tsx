import type { ReactNode } from 'react';
import { RotateCw, Smartphone } from 'lucide-react';
import { useLandscape } from '@/hooks/useLandscape';

/**
 * LandscapeGuard
 * --------------
 * BINGO V 2.0 is a landscape-first tactical game. When the device is in
 * a narrow portrait orientation we render a clean rotate prompt instead
 * of the app — never a broken, squished layout.
 *
 * Desktop / wide viewports always pass through.
 */
export function LandscapeGuard({ children }: { children: ReactNode }) {
  const { isPortrait, isNarrow } = useLandscape();
  const blocked = isPortrait && isNarrow;

  if (!blocked) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-carbon px-8 text-center">
      {/* Corner brackets — structural HUD motif */}
      <div className="pointer-events-none absolute inset-5">
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-grid" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-grid" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-grid" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-grid" />
      </div>

      <div className="relative">
        <Smartphone
          className="h-16 w-16 text-crisp/70"
          strokeWidth={1.25}
          aria-hidden
        />
        <RotateCw
          className="absolute -right-8 -top-3 h-7 w-7 animate-spin text-accent-blue [animation-duration:2.4s]"
          strokeWidth={2}
          aria-hidden
        />
      </div>

      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-tactical text-accent-blue">
          Orientation Lock // 01
        </p>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide text-crisp">
          Rotate To Landscape
        </h1>
        <p className="mx-auto max-w-[28ch] font-mono text-xs leading-relaxed text-crisp/50">
          BINGO V 2.0 is built for horizontal combat. Turn your device to
          deploy.
        </p>
      </div>

      <div className="h-px w-24 bg-grid" />
      <p className="font-mono text-[9px] uppercase tracking-tactical text-crisp/30">
        Tactical Frame · 100dvh
      </p>
    </div>
  );
}