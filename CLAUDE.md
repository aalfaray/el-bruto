# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

El Bruto — a browser-based turn-based fighting game inspired by "El Bruto Muxxu" (Motion Twin). Players create fighters ("brutos") that level up through automated combat, gaining random stats, abilities, weapons, and pets.

## Commands

```bash
pnpm dev          # Start both server (port 3001) and client (Vite dev server) concurrently
pnpm server       # Start Express API server only
pnpm client       # Start Vite dev server only (cd client && pnpm dev)
pnpm build        # Build client for production (tsc + vite build)
```

No test runner or linter is configured.

## Architecture

**Monorepo with two workspaces:**

- **`server/`** — Express 5 API (Node.js, ESM). In-memory storage via `Map` (no database). Port 3001.
- **`client/`** — React 19 SPA (TypeScript, Vite 8). Proxies `/api` requests to the server via Vite config.

### Server (`server/`)

- `index.js` — Express app, all REST routes (`/api/brutos`, `/api/combat`), and in-memory `brutos` Map.
- `game/stats.js` — Core formulas: `calcMaxHp`, `calcXpToNext`, `rollHiddenStats`, `createInitialStats`, `rollReward`, `applyReward`. Also exports `rand()` helper used across game modules.
- `game/combat.js` — Combat engine: `resolveCombat(bruto1, bruto2)` runs the full fight simulation and returns a detailed log. Internally uses `buildFighter`, `calcAttacksPerRound`, and `resolveAttack`.
- `game/abilities.js` — Ability definitions catalog with rarity tiers (`comun`, `raro`, `epico`, `legendario`) and types (`pasiva`, `super`, `booster`, `talento`). Exported as `ABILITIES`, `ABILITY_BY_ID`, `ABILITIES_BY_RARITY`.
- `game/weapons.js` — Weapon definitions with categories (`rápida`, `larga`, `pesada`, `arrojadiza`, `blanca`).
- `game/pets.js` — Pet definitions (dog, panther, bear) with resistance penalties.

### Client (`client/src/`)

- React Router pages: `HomePage`, `CreateBrutoPage`, `DojoPage`, `ArenaPage`.
- `game/CombatScene.ts` — Phaser 4 scene that replays combat logs with animated HP bars and sprite tweens. Created via the static `CombatScene.create(container, f1, f2, log, winner)` factory.
- Path alias: `@/` maps to `./src/` (configured in both `tsconfig.json` and `vite.config.ts`).
- Uses shadcn/ui (base-nova style), Tailwind CSS v4 with oklch color variables, and lucide-react icons.

### Game Data Flow

1. `POST /api/brutos` creates a bruto with random initial stats and hidden stats.
2. `POST /api/combat` runs `resolveCombat`, awards XP to the winner, and handles level-up with `rollReward` + `applyReward`.
3. The client sends combat results to `CombatScene` (Phaser) for animated replay.

### Key Game Mechanics

- Combat is fully automated — players only pick which brutos fight.
- HP formula: `floor((level-1) * 1.5 + 50) + resistance * 6`.
- Level-up rewards are random with probability shifts based on level (higher levels → rarer rewards).
- Hidden stats (initiative, multihit, counterattack, evasion, anticipation, block, armor, disarm, precision, accuracy) are re-rolled each level.
- Rarity-gated abilities: under level 5 = common only; 5-9 = common + rare; 10-19 = all except legendary; 20+ = full pool.

Full game design spec is in `GAME_DESIGN.md`.
