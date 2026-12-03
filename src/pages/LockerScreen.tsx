import { Lock, Shirt } from 'lucide-react';
import { Panel, SectionLabel, Badge } from '@/components/ui/primitives';
import { useAuth } from '@/context/AuthContext';

/** Placeholder — cosmetics module plugs in here. */
export function LockerScreen() {
  const { profile } = useAuth();

  const slots = [
    { label: 'Board Theme', value: profile?.equipped.theme },
    { label: 'Cut Animation', value: profile?.equipped.cutAnim },
    { label: 'Avatar Frame', value: profile?.equipped.frame },
    { label: 'Match Intro', value: profile?.equipped.intro },
  ];

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <SectionLabel index="L">Locker // Cosmetics</SectionLabel>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {slots.map((slot) => (
          <Panel key={slot.label} className="p-3">
            <div className="flex items-center justify-between">
              <Shirt className="h-4 w-4 text-crisp/30" strokeWidth={1.75} />
              <Badge tone="neutral">Equipped</Badge>
            </div>
            <div className="mt-3 font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
              {slot.label}
            </div>
            <div className="mt-1 truncate font-display text-sm font-bold uppercase tracking-wide text-crisp">
              {slot.value ?? '—'}
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="flex flex-1 flex-col items-center justify-center gap-3 border-dashed p-8 text-center">
        <Lock className="h-7 w-7 text-crisp/20" strokeWidth={1.5} />
        <div>
          <p className="font-display text-lg font-bold uppercase tracking-wide text-crisp/60">
            Cosmetics Module
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-tactical text-crisp/30">
            Inventory grid · Preview stage · Equip logic — coming next
          </p>
        </div>
        <div className="font-mono text-[9px] tabular-nums text-crisp/25">
          {profile?.unlockedCosmetics.length ?? 0} items unlocked
        </div>
      </Panel>
    </div>
  );
}

export default LockerScreen;