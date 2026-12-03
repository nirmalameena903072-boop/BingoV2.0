import { useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AppShell } from '@/components/layout/AppShell';
import { LandscapeGuard } from '@/components/layout/LandscapeGuard';
import { AuthScreen } from '@/pages/AuthScreen';
import { LobbyScreen } from '@/pages/LobbyScreen';
import { soundEngine } from '@/audio/soundEngine';

/** Routes between the auth gate and the lobby based on session state. */
function AppRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-sharp border-2 border-grid border-t-accent-blue [animation-duration:0.8s]" />
          <p className="font-mono text-[9px] uppercase tracking-tactical text-crisp/40">
            Establishing Uplink
          </p>
        </div>
      </div>
    );
  }

  return user ? <LobbyScreen /> : <AuthScreen />;
}

export default function App() {
  useEffect(() => {
    soundEngine.init();
  }, []);

  return (
    <LandscapeGuard>
      <AppShell>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </AppShell>
    </LandscapeGuard>
  );
}