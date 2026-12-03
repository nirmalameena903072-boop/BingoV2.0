import { useState } from 'react';
import { Chrome, UserRound, WifiOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/primitives';
import { soundEngine } from '@/audio/soundEngine';

/**
 * AuthScreen
 * ----------
 * Sharp tactical login card. Two primary paths (Google / Guest) plus a
 * DEMO OFFLINE MODE button that appears only when Firebase keys are still
 * placeholders, so the UI is previewable immediately.
 */
export function AuthScreen() {
  const { signInGoogle, signInGuest, signInDemo, isDemoMode } = useAuth();
  const [busy, setBusy] = useState<'google' | 'guest' | 'demo' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (
    kind: 'google' | 'guest' | 'demo',
    action: () => Promise<void>,
  ) => {
    setError(null);
    setBusy(kind);
    try {
      await action();
      soundEngine.playSuccess();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Authentication failed.';
      setError(message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center overflow-y-auto p-4">
      <div className="relative w-full max-w-md">
        {/* Structural corner brackets */}
        <div className="pointer-events-none absolute -inset-2">
          <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-accent-blue" />
          <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-accent-blue" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-accent-blue" />
          <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-accent-blue" />
        </div>

        <div className="rounded-sharp border border-grid bg-slate">
          {/* Header strip */}
          <div className="flex items-center justify-between border-b border-grid px-5 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-accent-blue"
                strokeWidth={2}
              />
              <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/45">
                Secure Uplink // Auth
              </span>
            </div>
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-tactical text-crisp/35">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isDemoMode ? 'bg-accent-red' : 'bg-accent-green'
                }`}
              />
              {isDemoMode ? 'Offline' : 'Online'}
            </span>
          </div>

          {/* Branding */}
          <div className="px-6 pb-5 pt-7 text-center">
            <p className="font-mono text-[10px] uppercase tracking-tactical text-accent-blue">
              Competitive Protocol
            </p>
            <h1 className="mt-1 font-display text-5xl font-bold uppercase leading-none tracking-wide text-crisp">
              BINGO <span className="text-accent-blue">V 2.0</span>
            </h1>
            <div className="mx-auto mt-3 h-px w-16 bg-grid" />
            <p className="mt-3 font-mono text-[10px] uppercase tracking-tactical text-crisp/40">
              Identify to deploy
            </p>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 px-6 pb-6">
            <Button
              variant="primary"
              fullWidth
              disabled={busy !== null}
              onClick={() => run('google', signInGoogle)}
            >
              <Chrome className="h-4 w-4" strokeWidth={2} />
              {busy === 'google' ? 'Connecting…' : 'Continue with Google'}
            </Button>

            <Button
              variant="secondary"
              fullWidth
              disabled={busy !== null}
              onClick={() => run('guest', signInGuest)}
            >
              <UserRound className="h-4 w-4" strokeWidth={2} />
              {busy === 'guest' ? 'Deploying…' : 'Play as Guest'}
            </Button>

            {isDemoMode && (
              <>
                <div className="flex items-center gap-3 py-1">
                  <span className="h-px flex-1 bg-grid" />
                  <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/30">
                    No Firebase Keys
                  </span>
                  <span className="h-px flex-1 bg-grid" />
                </div>
                <Button
                  variant="ghost"
                  fullWidth
                  disabled={busy !== null}
                  onClick={() => run('demo', signInDemo)}
                  className="border border-dashed border-grid"
                >
                  <WifiOff className="h-4 w-4" strokeWidth={2} />
                  {busy === 'demo' ? 'Loading…' : 'Demo Offline Mode'}
                </Button>
              </>
            )}

            {error && (
              <p className="rounded-sharp border border-accent-red/40 bg-accent-red/5 px-3 py-2 font-mono text-[10px] leading-relaxed text-accent-red">
                {error}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-grid px-5 py-2.5">
            <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/25">
              Build 2.0.0
            </span>
            <span className="font-mono text-[9px] uppercase tracking-tactical text-crisp/25">
              Region: Auto
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}