# BINGO V 2.0

Competitive mobile-landscape tactical web game. This repository is the **clean architectural foundation** — UI shell, auth, design system, and typed data layer — with modular placeholders ready for gameplay, multiplayer, cosmetics, and admin modules.

## Stack

- React 18 + Vite 6 + TypeScript (strict)
- Tailwind CSS 3 (custom tactical tokens)
- Lucide React icons
- Firebase v10 modular SDK (`auth`, `firestore`, `database`)

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
```

No Firebase keys required — the app boots in **DEMO OFFLINE MODE** with a local session until you paste credentials into `src/lib/firebase.ts`.

## Structure

```
src/
  lib/firebase.ts          Firebase init + config placeholders + demo fallback
  types/game.ts            UserProfile, RankTier, GameMode, CosmeticItem, ...
  context/AuthContext.tsx  Google/Guest auth, auto user-doc, admin gate
  audio/soundEngine.ts     Procedural Web Audio SFX + mute
  components/
    layout/                LandscapeGuard, AppShell
    ui/primitives.tsx      Button, Panel, Badge, SectionLabel
  hooks/useLandscape.ts    Orientation tracking
  pages/                   Auth, Lobby, MatchArenaShell, Locker, Rankings,
                           Friends, Admin
```

## Design system

Flat carbon surfaces (`#0B0D10`), crisp 1px `#232A35` borders, 4px corners, tactical blue `#00A3FF` / signal green `#00E676` / alert red `#FF3B30`. Barlow Condensed headers, JetBrains Mono data. 90ms mechanical transitions. No gradients, no glass, no pills.