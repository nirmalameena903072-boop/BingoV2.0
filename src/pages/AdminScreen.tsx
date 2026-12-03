import { ShieldAlert, KeyRound, Users, Ban } from 'lucide-react';
import { Panel, SectionLabel, Badge, Button } from '@/components/ui/primitives';
import { useAuth } from '@/context/AuthContext';

/**
 * AdminScreen (protected)
 * -----------------------
 * Only reachable when the signed-in uid exists in `config/admins`.
 * The nav tab is hidden otherwise, and App re-checks the gate.
 */
export function AdminScreen() {
  const { user, isAdmin } = useAuth();

  if (!isAdmin) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Panel className="max-w-sm p-6 text-center">
          <ShieldAlert
            className="mx-auto h-8 w-8 text-accent-red"
            strokeWidth={1.5}
          />
          <p className="mt-3 font-display text-lg font-bold uppercase tracking-wide text-crisp">
            Access Denied
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-tactical text-crisp/40">
            Clearance not found in config/admins
          </p>
        </Panel>
      </div>
    );
  }

  const tools = [
    {
      icon: KeyRound,
      label: 'Redeem Codes',
      note: 'Mint · Revoke · Audit',
    },
    {
      icon: Users,
      label: 'Player Lookup',
      note: 'Profile · Inventory · RP',
    },
    {
      icon: Ban,
      label: 'Moderation',
      note: 'Ban · Mute · Flag',
    },
  ];

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <div className="flex items-center justify-between">
        <SectionLabel index="X">Admin // Command Console</SectionLabel>
        <Badge tone="red">Clearance Granted</Badge>
      </div>

      <Panel className="p-3">
        <div className="font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
          Operator UID
        </div>
        <div className="mt-1 truncate font-mono text-xs tabular-nums text-accent-blue">
          {user?.uid}
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Panel key={tool.label} className="p-3">
              <Icon className="h-4 w-4 text-crisp/40" strokeWidth={1.75} />
              <div className="mt-3 font-display text-sm font-bold uppercase tracking-wide text-crisp">
                {tool.label}
              </div>
              <div className="mt-1 font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
                {tool.note}
              </div>
              <Button
                variant="secondary"
                fullWidth
                disabled
                className="mt-3 py-1.5 text-[10px]"
              >
                Locked
              </Button>
            </Panel>
          );
        })}
      </div>

      <Panel className="flex flex-1 flex-col items-center justify-center gap-2 border-dashed p-8 text-center">
        <p className="font-display text-base font-bold uppercase tracking-wide text-crisp/50">
          Admin Module
        </p>
        <p className="font-mono text-[9px] uppercase tracking-tactical text-crisp/30">
          Firestore-backed tooling plugs in here
        </p>
      </Panel>
    </div>
  );
}

export default AdminScreen;