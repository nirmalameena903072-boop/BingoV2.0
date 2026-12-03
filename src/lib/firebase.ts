/**
 * BINGO V 2.0 — Firebase Initialization (modular v10 SDK)
 * -------------------------------------------------------
 * Exports: `auth`, `db` (Firestore), `rtdb` (Realtime Database).
 *
 * OFFLINE / DEMO FALLBACK
 * -----------------------
 * If the config below still contains the placeholder values, the app
 * boots in "demo offline mode":
 *   - `isFirebaseConfigured` is `false`
 *   - `auth` is `null` and AuthContext falls back to a local demo session
 *   - Firestore / RTDB handles are `null`; callers must guard on them
 *
 * This keeps the UI fully previewable before real credentials are pasted.
 */

import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getDatabase, type Database } from 'firebase/database';

/* ------------------------------------------------------------------ */
/* CONFIG PLACEHOLDERS — paste your Firebase web app config here.       */
/* ------------------------------------------------------------------ */
const API_KEY: string = 'API_KEY';
const AUTH_DOMAIN: string = 'AUTH_DOMAIN';
const DATABASE_URL: string = 'DATABASE_URL';
const PROJECT_ID: string = 'PROJECT_ID';
const STORAGE_BUCKET: string = 'STORAGE_BUCKET';
const MESSAGING_SENDER_ID: string = 'MESSAGING_SENDER_ID';
const APP_ID: string = 'APP_ID';

const firebaseConfig = {
  apiKey: API_KEY,
  authDomain: AUTH_DOMAIN,
  databaseURL: DATABASE_URL,
  projectId: PROJECT_ID,
  storageBucket: STORAGE_BUCKET,
  messagingSenderId: MESSAGING_SENDER_ID,
  appId: APP_ID,
};

/** True only when every placeholder has been replaced with real values. */
const PLACEHOLDER_TOKENS: readonly string[] = [
  'API_KEY',
  'AUTH_DOMAIN',
  'DATABASE_URL',
  'PROJECT_ID',
];

export const isFirebaseConfigured: boolean = [
  API_KEY,
  AUTH_DOMAIN,
  DATABASE_URL,
  PROJECT_ID,
].every(
  (value) =>
    typeof value === 'string' &&
    value.trim().length > 0 &&
    !PLACEHOLDER_TOKENS.includes(value),
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let rtdb: Database | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    rtdb = getDatabase(app);
  } catch (error) {
    // Misconfigured credentials should never hard-crash the shell.
    console.error('[BINGO] Firebase initialization failed:', error);
    app = null;
    auth = null;
    db = null;
    rtdb = null;
  }
} else {
  console.info(
    '[BINGO] Firebase credentials are placeholders — running in DEMO OFFLINE MODE.',
  );
}

export { app, auth, db, rtdb };

/** Default profile values applied when a new user doc is created. */
export const DEFAULT_EQUIPPED = {
  theme: 'carbon-default',
  cutAnim: 'tactical-cross',
  frame: 'starter-slate',
  intro: 'standard-pulse',
  emotes: ['gg', 'close', 'trap', 'wp'],
} as const;

export const DEFAULT_UNLOCKED_COSMETICS: readonly string[] = [
  'carbon-default',
  'tactical-cross',
  'starter-slate',
  'standard-pulse',
] as const;