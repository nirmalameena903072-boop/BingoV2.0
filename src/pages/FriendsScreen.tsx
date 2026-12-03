import { UserPlus, Users } from 'lucide-react';
import { Panel, SectionLabel, Button } from '@/components/ui/primitives';
import { useAuth } from '@/context/AuthContext';

/** Placeholder — social graph module plugs in here. */
export function FriendsScreen() {
  const { profile } = useAuth();
  const friends = profile?.friends ?? [];

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <SectionLabel index="F">Friends // Squad Uplink</SectionLabel>

      <Panel className="flex items-center gap-2 p-2">
        <div className="flex h-9 flex-1 items-center gap-2 rounded-sharp border border-grid bg-carbon px-3">
          <UserPlus className="h-3.5 w-3.5 text-crisp/35" strokeWidth={2} />
          <span className="font-mono text-[10px] uppercase tracking-tactical text-crisp/30">
            Search by username#tag
          </span>
        </div>
        <Button variant="secondary" disabled className="h-9 py-0 text-xs">
          Add
        </Button>
      </Panel>

      <Panel className="flex flex-1 flex-col items-center justify-center gap-3 border-dashed p-8 text-center">
        <Users className="h-7 w-7 text-crisp/20" strokeWidth={1.5} />
        <div>
          <p className="font-display text-lg font-bold uppercase tracking-wide text-crisp/60">
            Friends Module
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-tactical text-crisp/30">
            Requests · Presence · Party invites — coming next
          </p>
        </div>
        <div className="font-mono text-[9px] tabular-nums text-crisp/25">
          {friends.length} connections
        </div>
      </Panel>
    </div>
  );
}

export default FriendsScreen;