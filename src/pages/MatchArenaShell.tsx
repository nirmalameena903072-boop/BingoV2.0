import {
  ArrowLeft,
  Crosshair,
  LayoutGrid,
  Radio,
  Shield,
  Timer,
  Users,
} from 'lucide-react';
import { Button, Panel, SectionLabel } from '@/components/ui/primitives';
import { soundEngine } from '@/audio/soundEngine';

/**
 * MatchArenaShell
 * ---------------
 * Empty structural skeleton for the match screen — a 2-column tactical
 * layout (55% arena / 45% HUD) so the game engine can be plugged in later
 * without touching layout code.
 *
 * NO gameplay logic lives here yet.
 */
export function MatchArenaShell({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex h-full w-full flex-col">
      {/* Arena top bar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-grid bg-slate px-3">
        <Button
          variant="ghost"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="px-2 py-1.5"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to Lobby
        </Button>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-tactical text-accent-green">
            <Radio className="h-3 w-3" strokeWidth={2} />
            Arena Link
          </span>
          <span className="h-3 w-px bg-grid" />
          <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/35">
            Skeleton Build
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px] tabular-nums text-crisp/50">
          <Timer className="h-3.5 w-3.5" strokeWidth={2} />
          00:00
        </div>
      </div>

      {/* 2-column body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 p-2 lg:grid-cols-[55fr_45fr]">
        {/* LEFT — Arena container (55%) */}
        <Panel className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-grid px-3 py-2">
            <SectionLabel index="A">Arena // 5×5 Grid</SectionLabel>
            <Crosshair
              className="h-3.5 w-3.5 text-crisp/30"
              strokeWidth={2}
            />
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center p-4">
            {/* Placeholder 5x5 board */}
            <div className="grid aspect-square w-full max-w-[min(100%,52vh)] grid-cols-5 grid-rows-5 gap-1.5">
              {Array.from({ length: 25 }).map((_, i) => {
                const row = Math.floor(i / 5);
                const col = i % 5;
                const isCenter = row === 2 && col === 2;
                return (
                  <div
                    key={i}
                    className={[
                      'flex items-center justify-center rounded-sharp border',
                      'font-mono text-[10px] tabular-nums',
                      'transition-all duration-snap ease-mech',
                      isCenter
                        ? 'border-accent-blue/50 bg-accent-blue/10 text-accent-blue'
                        : 'border-grid bg-carbon text-crisp/20 hover:border-crisp/25 hover:bg-slate-hover',
                    ].join(' ')}
                  >
                    {isCenter ? (
                      <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      `${row + 1}.${col + 1}`
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-grid px-3 py-2">
            <span className="font-mono text-[8px] uppercase tracking-tactical text-crisp/30">
              Board Module // Placeholder
            </span>
            <span className="font-mono text-[8px] uppercase tracking-tactical text-crisp/30">
              25 Cells
            </span>
          </div>
        </Panel>

        {/* RIGHT — Tactical HUD (45%) */}
        <Panel className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-grid px-3 py-2">
            <SectionLabel index="B">Tactical HUD</SectionLabel>
            <Shield className="h-3.5 w-3.5 text-crisp/30" strokeWidth={2} />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
            {/* Scoreboard placeholder */}
            <div className="space-y-1.5">
              <span className="font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
                Combatants
              </span>
              {['YOU', 'OPPONENT'].map((label, idx) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-sharp border border-grid bg-carbon px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        idx === 0 ? 'bg-accent-green' : 'bg-accent-red'
                      }`}
                    />
                    <span className="font-display text-xs font-bold uppercase tracking-wide text-crisp/80">
                      {label}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-crisp/40">
                    0
                  </span>
                </div>
              ))}
            </div>

            {/* Turn feed placeholder */}
            <div className="flex min-h-0 flex-1 flex-col rounded-sharp border border-dashed border-grid bg-carbon/50 p-3">
              <div className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-crisp/30" strokeWidth={2} />
                <span className="font-mono text-[8px] uppercase tracking-tactical text-crisp/30">
                  Event Feed // Awaiting Engine
                </span>
              </div>
              <div className="flex flex-1 items-center justify-center">
                <p className="text-center font-mono text-[9px] uppercase leading-relaxed tracking-tactical text-crisp/20">
                  Match telemetry
                  <br />
                  will render here
                </p>
              </div>
            </div>

            {/* Action bar placeholder */}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" disabled className="py-2 text-xs">
                Ability 01
              </Button>
              <Button variant="danger" disabled className="py-2 text-xs">
                Forfeit
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export default MatchArenaShell;