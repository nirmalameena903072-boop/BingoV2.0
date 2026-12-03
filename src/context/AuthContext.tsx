/**
 * BINGO V 2.0 — Auth Context
 * --------------------------
 * Responsibilities:
 *   - Google Sign-In + Anonymous Guest Sign-In (Firebase Auth)
 *   - Auto-create `users/{uid}` Firestore doc on first login
 *   - Live-subscribe to the profile document
 *   - Admin gate lookup against `config/admins`
 *   - Full offline/demo fallback when Firebase keys are placeholders
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  DEFAULT_EQUIPPED,
  DEFAULT_UNLOCKED_COSMETICS,
  isFirebaseConfigured,
} from '@/lib/firebase';
import type { AdminConfig, RankTier, UserProfile } from '@/types/game';

/* ------------------------------------------------------------------ */
/* Public shapes                                                       */
/* ------------------------------------------------------------------ */

/** Minimal, SDK-agnostic user shape exposed to the UI. */
export interface AuthUser {
  uid: string;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  /** True when running without real Firebase credentials. */
  isDemoMode: boolean;
  signInGoogle: () => Promise<void>;
  signInGuest: () => Promise<void>;
  /** Demo-only: instantly creates a local session (no network). */
  signInDemo: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const DEMO_STORAGE_KEY = 'bingo-v2-demo-session';

function randomTag(): string {
  return Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
}

function toAuthUser(fbUser: FirebaseUser): AuthUser {
  return {
    uid: fbUser.uid,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
    isAnonymous: fbUser.isAnonymous,
  };
}

/** Builds the canonical first-login document body. */
function buildNewProfile(params: {
  uid: string;
  username: string;
  isGuest: boolean;
}): Omit<UserProfile, 'createdAt'> & { createdAt: unknown } {
  return {
    uid: params.uid,
    username: params.username,
    tag: randomTag(),
    isGuest: params.isGuest,
    rp: 0,
    rankTier: 'Bronze' as RankTier,
    coins: 200,
    voidShards: 0,
    wins: 0,
    losses: 0,
    winStreak: 0,
    bestStreak: 0,
    equipped: {
      theme: DEFAULT_EQUIPPED.theme,
      cutAnim: DEFAULT_EQUIPPED.cutAnim,
      frame: DEFAULT_EQUIPPED.frame,
      intro: DEFAULT_EQUIPPED.intro,
      emotes: [...DEFAULT_EQUIPPED.emotes],
    },
    unlockedCosmetics: [...DEFAULT_UNLOCKED_COSMETICS],
    friends: [],
    isBanned: false,
    createdAt: serverTimestamp(),
  };
}

/** Normalizes a raw Firestore doc into a typed UserProfile. */
function normalizeProfile(raw: Record<string, unknown>): UserProfile {
  const createdAtRaw = raw.createdAt;
  let createdAt: number | null = null;
  if (createdAtRaw instanceof Timestamp) {
    createdAt = createdAtRaw.toMillis();
  } else if (typeof createdAtRaw === 'number') {
    createdAt = createdAtRaw;
  }

  const equipped = (raw.equipped ?? {}) as Partial<
    UserProfile['equipped']
  >;

  return {
    uid: String(raw.uid ?? ''),
    username: String(raw.username ?? 'PLAYER'),
    tag: String(raw.tag ?? '0000'),
    isGuest: Boolean(raw.isGuest),
    rp: Number(raw.rp ?? 0),
    rankTier: (raw.rankTier as RankTier) ?? 'Bronze',
    coins: Number(raw.coins ?? 0),
    voidShards: Number(raw.voidShards ?? 0),
    wins: Number(raw.wins ?? 0),
    losses: Number(raw.losses ?? 0),
    winStreak: Number(raw.winStreak ?? 0),
    bestStreak: Number(raw.bestStreak ?? 0),
    equipped: {
      theme: equipped.theme ?? DEFAULT_EQUIPPED.theme,
      cutAnim: equipped.cutAnim ?? DEFAULT_EQUIPPED.cutAnim,
      frame: equipped.frame ?? DEFAULT_EQUIPPED.frame,
      intro: equipped.intro ?? DEFAULT_EQUIPPED.intro,
      emotes: equipped.emotes ?? [...DEFAULT_EQUIPPED.emotes],
    },
    unlockedCosmetics: Array.isArray(raw.unlockedCosmetics)
      ? (raw.unlockedCosmetics as string[])
      : [...DEFAULT_UNLOCKED_COSMETICS],
    friends: Array.isArray(raw.friends) ? (raw.friends as string[]) : [],
    isBanned: Boolean(raw.isBanned),
    createdAt,
  };
}

/** Local-only profile used in demo mode and as an offline fallback. */
function buildLocalProfile(params: {
  uid: string;
  username: string;
  isGuest: boolean;
}): UserProfile {
  return {
    uid: params.uid,
    username: params.username,
    tag: randomTag(),
    isGuest: params.isGuest,
    rp: 0,
    rankTier: 'Bronze',
    coins: 200,
    voidShards: 0,
    wins: 0,
    losses: 0,
    winStreak: 0,
    bestStreak: 0,
    equipped: {
      theme: DEFAULT_EQUIPPED.theme,
      cutAnim: DEFAULT_EQUIPPED.cutAnim,
      frame: DEFAULT_EQUIPPED.frame,
      intro: DEFAULT_EQUIPPED.intro,
      emotes: [...DEFAULT_EQUIPPED.emotes],
    },
    unlockedCosmetics: [...DEFAULT_UNLOCKED_COSMETICS],
    friends: [],
    isBanned: false,
    createdAt: Date.now(),
  };
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const isDemoMode = !isFirebaseConfigured;

  /* ---------------------- demo session restore -------------------- */
  useEffect(() => {
    if (!isDemoMode) return;
    try {
      const raw = localStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { user: AuthUser; profile: UserProfile };
        setUser(parsed.user);
        setProfile(parsed.profile);
      }
    } catch {
      /* corrupted storage — ignore */
    }
    setLoading(false);
  }, [isDemoMode]);

  /* ---------------------- firebase session ------------------------ */
  useEffect(() => {
    if (isDemoMode || !auth) return;

    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      // Tear down any previous profile subscription.
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!fbUser) {
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      setUser(toAuthUser(fbUser));

      if (!db) {
        // Auth exists but Firestore doesn't — fall back to a local profile.
        setProfile(
          buildLocalProfile({
            uid: fbUser.uid,
            username: fbUser.displayName ?? 'PLAYER',
            isGuest: fbUser.isAnonymous,
          }),
        );
        setLoading(false);
        return;
      }

      const userRef = doc(db, 'users', fbUser.uid);

      try {
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const username = fbUser.isAnonymous
            ? `GUEST_${fbUser.uid.slice(0, 4).toUpperCase()}`
            : (fbUser.displayName ?? `PLAYER_${fbUser.uid.slice(0, 4).toUpperCase()}`);
          await setDoc(
            userRef,
            buildNewProfile({
              uid: fbUser.uid,
              username,
              isGuest: fbUser.isAnonymous,
            }),
          );
        }
      } catch (error) {
        console.error('[BINGO] Failed to ensure user document:', error);
      }

      // Live profile subscription (currency, rank, cosmetics updates).
      unsubProfile = onSnapshot(
        userRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setProfile(normalizeProfile(docSnap.data()));
          } else {
            setProfile(
              buildLocalProfile({
                uid: fbUser.uid,
                username: fbUser.displayName ?? 'PLAYER',
                isGuest: fbUser.isAnonymous,
              }),
            );
          }
          setLoading(false);
        },
        (error) => {
          console.error('[BINGO] Profile subscription error:', error);
          setProfile(
            buildLocalProfile({
              uid: fbUser.uid,
              username: fbUser.displayName ?? 'PLAYER',
              isGuest: fbUser.isAnonymous,
            }),
          );
          setLoading(false);
        },
      );

      // Admin gate — `config/admins` doc holds { uids: string[] }.
      try {
        const adminSnap = await getDoc(doc(db, 'config', 'admins'));
        const data = adminSnap.exists()
          ? (adminSnap.data() as Partial<AdminConfig>)
          : null;
        setIsAdmin(
          Array.isArray(data?.uids) && data.uids.includes(fbUser.uid),
        );
      } catch {
        setIsAdmin(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, [isDemoMode]);

  /* ---------------------- actions --------------------------------- */

  const persistDemo = useCallback(
    (nextUser: AuthUser, nextProfile: UserProfile) => {
      setUser(nextUser);
      setProfile(nextProfile);
      try {
        localStorage.setItem(
          DEMO_STORAGE_KEY,
          JSON.stringify({ user: nextUser, profile: nextProfile }),
        );
      } catch {
        /* storage full / blocked — non-fatal */
      }
    },
    [],
  );

  const signInGoogle = useCallback(async () => {
    if (isDemoMode || !auth) {
      // Demo fallback: simulate a Google identity locally.
      const uid = `demo-google-${Date.now()}`;
      persistDemo(
        {
          uid,
          displayName: 'DEMO OPERATOR',
          photoURL: null,
          isAnonymous: false,
        },
        buildLocalProfile({ uid, username: 'DEMO OPERATOR', isGuest: false }),
      );
      return;
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  }, [isDemoMode, persistDemo]);

  const signInGuest = useCallback(async () => {
    if (isDemoMode || !auth) {
      const uid = `demo-guest-${Date.now()}`;
      const username = `GUEST_${uid.slice(-4).toUpperCase()}`;
      persistDemo(
        { uid, displayName: username, photoURL: null, isAnonymous: true },
        buildLocalProfile({ uid, username, isGuest: true }),
      );
      return;
    }
    await signInAnonymously(auth);
  }, [isDemoMode, persistDemo]);

  const signInDemo = useCallback(async () => {
    const uid = `demo-offline-${Date.now()}`;
    const username = `DEMO_${uid.slice(-4).toUpperCase()}`;
    persistDemo(
      { uid, displayName: username, photoURL: null, isAnonymous: true },
      buildLocalProfile({ uid, username, isGuest: true }),
    );
  }, [persistDemo]);

  const logout = useCallback(async () => {
    if (isDemoMode || !auth) {
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      try {
        localStorage.removeItem(DEMO_STORAGE_KEY);
      } catch {
        /* non-fatal */
      }
      return;
    }
    await signOut(auth);
  }, [isDemoMode]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isAdmin,
      isDemoMode,
      signInGoogle,
      signInGuest,
      signInDemo,
      logout,
    }),
    [
      user,
      profile,
      loading,
      isAdmin,
      isDemoMode,
      signInGoogle,
      signInGuest,
      signInDemo,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within <AuthProvider>');
  }
  return ctx;
}