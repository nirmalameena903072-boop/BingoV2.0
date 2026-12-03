import { useState, type ReactNode } from 'react';
import {
  Gamepad2,
  Shirt,
  Trophy,
  Users,
  ShieldAlert,
  Volume2,
  VolumeX,
  LogOut,
  Coins,
  Gem,
  Crosshair,
  Swords,
  Bot,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { soundEngine } from '@/audio/soundEngine';
import {
  Badge,
  Button,
  Panel,
  SectionLabel,
} from '@/components/ui/primitives';
import {
  BOT_DIFFICULTIES,
  GAME_MODES,
  type BotDifficulty,
  type GameMode,
  type QueueType,
} from '@/types/game';
import { LockerScreen } from '@/pages/LockerScreen';
import { LeaderboardScreen } from '@/pages/LeaderboardScreen';
import { AdminScreen } from '@/pages/AdminScreen';
import { FriendsScreen } from '@/pages/FriendsScreen';
import { MatchArenaShell } from '@/pages/MatchArenaShell';

/* ------------------------------------------------------------------ */
/* Nav model                                                           */
/* ------------------------------------------------------------------ */

type NavTab = 'play' | 'locker' | 'rankings' | 'friends' | 'admin';

interface NavItem {
  id: NavTab;
  label: string;
  icon: typeof Gamepad2;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'play', label: 'Play', icon: Gamepad2 },
  { id: 'locker', label: 'Locker', icon: Shirt },
  { id: 'rankings', label: 'Rankings', icon: Trophy },
  { id: 'friends', label: 'Friends', icon: Users },
  { id: 'admin', label: 'Admin', icon: ShieldAlert, adminOnly: true },
];

const MODE_META: Record<
  GameMode,
  { label: string; players: string; icon: typeof Swords }
> = {
  solo: { label: 'Solo', players: '1V1', icon: Crosshair },
  duo: { label: 'Duo', players: '2V2', icon: Users },
  triple: { label: 'Triple', players: '3V3', icon: Swords },
  squad: { label: 'Squad', players: '4V4', icon: ShieldAlert },
};

const QUEUE_OPTIONS: { id: QueueType; label: string; note: string }[] = [
  { id: 'ranked', label: 'Ranked', note: 'RP AT STAKE' },
  { id: 'unranked', label: 'Unranked', note: 'CASUAL' },
  { id: 'bot-training', label: 'Bot Training', note: 'VS AI' },
];

/* ================================================================== */
/* LobbyScreen                                                         */
/* ================================================================== */

export function LobbyScreen() {
  const { profile, isAdmin, isDemoMode } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('play');
  const [inArena, setInArena] = useState(false);

  if (inArena) {
    return <MatchArenaShell onBack={() => setInArena(false)} />;
  }

  const renderActiveView = (): ReactNode => {
    switch (activeTab) {
      case 'play':
        return <PlayView onEnterMatch={() => setInArena(true)} />;
      case 'locker':
        return <LockerScreen />;
      case 'rankings':
        return <LeaderboardScreen />;
      case 'friends':
        return <FriendsScreen />;
      case 'admin':
        return isAdmin ? <AdminScreen /> : <PlayView onEnterMatch={() => setInArena(true)} />;
      default:
        return <PlayView onEnterMatch={() => setInArena(true)} />;
    }
  };

  return (
    <div className="flex h-full w-full flex-col">
      <TopHeaderBar />

      <div className="flex min-h-0 flex-1">
        <NavRail
          activeTab={activeTab}
          onSelect={setActiveTab}
          isAdmin={isAdmin}
        />
        <main className="min-w-0 flex-1 overflow-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Status footer */}
      <footer className="flex h-6 shrink-0 items-center justify-between border-t border-grid bg-slate px-3">
        <span className="font-mono text-[8px] uppercase tracking-tactical text-crisp/30">
          BINGO V 2.0 // Tactical Client
        </span>
        <span className="flex items-center gap-3 font-mono text-[8px] uppercase tracking-tactical text-crisp/30">
          {isDemoMode && (
            <span className="text-accent-red">Demo Offline</span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-accent-green" />
            {profile ? 'Session Active' : 'No Session'}
          </span>
        </span>
      </footer>
    </div>
  );
}

/* ================================================================== */
/* Top Header Bar                                                      */
/* ================================================================== */

function TopHeaderBar() {
  const { profile, logout } = useAuth();
  const [muted, setMuted] = useState(soundEngine.isMuted());

  if (!profile) return null;

  const toggleMute = () => {
    const next = soundEngine.toggleMute();
    setMuted(next);
  };

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-grid bg-slate px-3">
      {/* Player profile badge */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-sharp border border-grid bg-carbon font-display text-base font-bold text-accent-blue">
          {profile.username.slice(0, 1).toUpperCase()}
          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-slate bg-accent-green" />
        </div>
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="truncate font-display text-base font-bold uppercase leading-none tracking-wide text-crisp">
              {profile.username}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-crisp/40">
              #{profile.tag}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Badge tone="blue">{profile.rankTier}</Badge>
            <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/40">
              {profile.rp} RP
            </span>
            {profile.isGuest && <Badge tone="neutral">Guest</Badge>}
          </div>
        </div>
      </div>

      {/* Right cluster: currencies + controls */}
      <div className="flex shrink-0 items-center gap-2">
        <CurrencyPill
          icon={<Coins className="h-3.5 w-3.5" strokeWidth={2} />}
          value={profile.coins}
          label="Coins"
          tone="blue"
        />
        <CurrencyPill
          icon={<Gem className="h-3.5 w-3.5" strokeWidth={2} />}
          value={profile.voidShards}
          label="Shards"
          tone="green"
        />

        <div className="mx-1 h-6 w-px bg-grid" />

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-9 w-9 items-center justify-center rounded-sharp border border-grid bg-carbon text-crisp/70 transition-all duration-snap ease-mech hover:border-crisp/25 hover:bg-slate-hover hover:text-crisp active:translate-y-[1px]"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-accent-red" strokeWidth={2} />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={2} />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            void logout();
          }}
          className="flex h-9 items-center gap-2 rounded-sharp border border-grid bg-carbon px-3 font-display text-xs font-bold uppercase tracking-tactical text-crisp/70 transition-all duration-snap ease-mech hover:border-accent-red/50 hover:text-accent-red active:translate-y-[1px]"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

function CurrencyPill({
  icon,
  value,
  label,
  tone,
}: {
  icon: ReactNode;
  value: number;
  label: string;
  tone: 'blue' | 'green';
}) {
  const color = tone === 'blue' ? 'text-accent-blue' : 'text-accent-green';
  return (
    <div className="flex h-9 items-center gap-2 rounded-sharp border border-grid bg-carbon px-2.5">
      <span className={color}>{icon}</span>
      <div className="leading-none">
        <div
          className={`font-mono text-xs font-semibold tabular-nums ${color}`}
        >
          {value.toLocaleString()}
        </div>
        <div className="mt-0.5 font-mono text-[7px] uppercase tracking-tactical text-crisp/35">
          {label}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Left Nav Rail                                                       */
/* ================================================================== */

function NavRail({
  activeTab,
  onSelect,
  isAdmin,
}: {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  isAdmin: boolean;
}) {
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <nav className="flex w-[72px] shrink-0 flex-col border-r border-grid bg-slate py-2">
      <div className="flex flex-1 flex-col gap-1 px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelect(item.id);
              }}
              onMouseEnter={() => soundEngine.playHover()}
              className={[
                'group relative flex flex-col items-center gap-1 rounded-sharp border py-2.5',
                'transition-all duration-snap ease-mech active:translate-y-[1px]',
                active
                  ? 'border-accent-blue/50 bg-accent-blue/10 text-accent-blue'
                  : 'border-transparent text-crisp/45 hover:bg-slate-hover hover:text-crisp',
              ].join(' ')}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 bg-accent-blue" />
              )}
              <Icon className="h-4 w-4" strokeWidth={active ? 2.25 : 1.75} />
              <span className="font-display text-[9px] font-bold uppercase tracking-tactical">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="px-2 pt-2">
        <div className="rounded-sharp border border-grid bg-carbon px-1 py-2 text-center">
          <div className="font-mono text-[7px] uppercase tracking-tactical text-crisp/30">
            v2.0
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ================================================================== */
/* Main Play View                                                      */
/* ================================================================== */

function PlayView({ onEnterMatch }: { onEnterMatch: () => void }) {
  const [mode, setMode] = useState<GameMode>('solo');
  const [queue, setQueue] = useState<QueueType>('ranked');
  const [difficulty, setDifficulty] = useState<BotDifficulty>('Medium');

  const isBotTraining = queue === 'bot-training';

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      {/* Mode selector */}
      <section className="space-y-2">
        <SectionLabel index="01">Select Mode</SectionLabel>
        <div className="grid grid-cols-4 gap-2">
          {GAME_MODES.map((m) => {
            const meta = MODE_META[m];
            const Icon = meta.icon;
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMode(m);
                }}
                onMouseEnter={() => soundEngine.playHover()}
                className={[
                  'relative flex flex-col items-start gap-2 rounded-sharp border p-3 text-left',
                  'transition-all duration-snap ease-mech active:translate-y-[1px]',
                  active
                    ? 'border-accent-blue bg-accent-blue/10'
                    : 'border-grid bg-slate hover:border-crisp/25 hover:bg-slate-hover',
                ].join(' ')}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-accent-blue' : 'text-crisp/50'
                    }`}
                    strokeWidth={2}
                  />
                  <span
                    className={`font-mono text-[9px] tabular-nums ${
                      active ? 'text-accent-blue' : 'text-crisp/35'
                    }`}
                  >
                    {meta.players}
                  </span>
                </div>
                <div>
                  <div
                    className={`font-display text-lg font-bold uppercase leading-none tracking-wide ${
                      active ? 'text-crisp' : 'text-crisp/80'
                    }`}
                  >
                    {meta.label}
                  </div>
                  <div className="mt-1 font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
                    {m === 'solo' ? 'Lone Wolf' : 'Team Queue'}
                  </div>
                </div>
                {active && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent-blue" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Queue + difficulty row */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[1fr_240px]">
        <section className="space-y-2">
          <SectionLabel index="02">Queue Protocol</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {QUEUE_OPTIONS.map((q) => {
              const active = queue === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setQueue(q.id);
                  }}
                  onMouseEnter={() => soundEngine.playHover()}
                  className={[
                    'flex flex-col items-start gap-1 rounded-sharp border px-3 py-2.5 text-left',
                    'transition-all duration-snap ease-mech active:translate-y-[1px]',
                    active
                      ? 'border-accent-blue bg-accent-blue/10'
                      : 'border-grid bg-slate hover:border-crisp/25 hover:bg-slate-hover',
                  ].join(' ')}
                >
                  <span
                    className={`font-display text-sm font-bold uppercase tracking-wide ${
                      active ? 'text-accent-blue' : 'text-crisp/80'
                    }`}
                  >
                    {q.label}
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
                    {q.note}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Match summary readout */}
          <Panel className="mt-2 p-3">
            <div className="grid grid-cols-3 gap-3">
              <Readout label="Mode" value={MODE_META[mode].label} />
              <Readout
                label="Queue"
                value={QUEUE_OPTIONS.find((q) => q.id === queue)?.label ?? ''}
              />
              <Readout
                label="Region"
                value="Auto"
                accent
              />
            </div>
          </Panel>
        </section>

        {/* Bot difficulty + deploy */}
        <section className="flex flex-col gap-2">
          <SectionLabel index="03">Deploy</SectionLabel>

          <div
            className={`rounded-sharp border p-3 transition-all duration-snap ease-mech ${
              isBotTraining
                ? 'border-grid bg-slate'
                : 'border-grid/60 bg-slate/50 opacity-60'
            }`}
          >
            <div className="mb-2 flex items-center gap-2">
              <Bot className="h-3.5 w-3.5 text-crisp/50" strokeWidth={2} />
              <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/45">
                Bot Difficulty
              </span>
            </div>
            <div className="relative">
              <select
                value={difficulty}
                disabled={!isBotTraining}
                onChange={(e) => {
                  soundEngine.playClick();
                  setDifficulty(e.target.value as BotDifficulty);
                }}
                className="w-full appearance-none rounded-sharp border border-grid bg-carbon px-3 py-2 pr-8 font-mono text-xs text-crisp transition-all duration-snap ease-mech hover:border-crisp/25 focus:border-accent-blue focus:outline-none disabled:cursor-not-allowed"
              >
                {BOT_DIFFICULTIES.map((d) => (
                  <option key={d} value={d} className="bg-slate">
                    {d}
                  </option>
                ))}
              </select>
              <ChevronRight className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-90 text-crisp/40" />
            </div>
            {!isBotTraining && (
              <p className="mt-2 font-mono text-[8px] uppercase tracking-tactical text-crisp/30">
                Enable Bot Training queue
              </p>
            )}
          </div>

          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              soundEngine.playSuccess();
              onEnterMatch();
            }}
            className="mt-auto py-3.5 text-base"
          >
            Enter Match
            <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </Button>
        </section>
      </div>
    </div>
  );
}

function Readout({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="font-mono text-[8px] uppercase tracking-tactical text-crisp/35">
        {label}
      </div>
      <div
        className={`mt-1 truncate font-display text-sm font-bold uppercase tracking-wide ${
          accent ? 'text-accent-green' : 'text-crisp'
        }`}
      >
        {value}
      </div>
    </div>
  );
}