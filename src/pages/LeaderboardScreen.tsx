import { Trophy } from 'lucide-react';
import { Panel, SectionLabel } from '@/components/ui/primitives';

/** Placeholder — rankings module plugs in here. */
export function LeaderboardScreen() {
  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <SectionLabel index="R">Rankings // Global Ladder</SectionLabel>

      <Panel className="overflow-hidden">
        <div className="grid grid-cols-[40px_1fr_80px_70px] gap-2 border-b border-grid bg-carbon px-3 py-2 font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
          <span>#</span>
          <span>Operator</span>
          <span className="text-right">Tier</span>
          <span className="text-right">RP</span>
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-[40px_1fr_80px_70px] items-center gap-2 border-b border-grid/60 px-3 py-2.5 last:border-b-0"
          >
            <span className="font-mono text-[10px] tabular-nums text-crisp/25">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="font-display text-sm font-bold uppercase tracking-wide text-crisp/20">
              — — —
            </span>
            <span className="text-right font-mono text-[9px] uppercase tracking-tactical text-crisp/20">
              Locked
            </span>
            <span className="text-right font-mono text-[10px] tabular-nums text-crisp/20">
              0
            </span>
          </div>
        ))}
      </Panel>

      <Panel className="flex flex-1 flex-col items-center justify-center gap-3 border-dashed p-8 text-center">
        <Trophy className="h-7 w-7 text-crisp/20" strokeWidth={1.5} />
        <div>
          <p className="font-display text-lg font-bold uppercase tracking-wide text-crisp/60">
            Leaderboard Module
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-tactical text-crisp/30">
            Season ladder · Friends filter · Tier brackets — coming next
          </p>
        </div>
      </Panel>
    </div>
  );
}

export default LeaderboardScreen;