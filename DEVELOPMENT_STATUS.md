# DEVELOPMENT STATUS — GLITCH RUNNER

Last updated: 2026-12-24

## Completed

- PHASE 0 — Repository audit (`PROJECT_AUDIT.md`)
- PHASE 1 — Script wiring, Set persistence, map runner vs 3D, mobile/editor CSS foundation
- PHASE 2 — Arena split: simulation + editor + tests (desktop/mobile tabs)
- PHASE 3 — Wired `CyberCodeEditor` (line numbers, highlight, indent, find, mobile symbols)
- PHASE 4 — Challenge engine loaded; public/hidden tests
- PHASE 5 — Glitch Hunter mode: code return value drives simulation
- PHASE 6 — JS worker sandbox + timeout; vertical-slice tests
- PHASE 3F (static front-end slice) — Coding Arena with 127 original practice entries, filters, progress, HTML checks/isolated preview, and locked premium language entry points
- Practice/Profile restoration — 727 preserved MCQ screens (including boss phases), paginated practice, locally saved attempts, editable player name/avatar, and stored progress summaries
- Battle Zone playable slice — local Three.js solo combat and training modes, five 10-mission stages, world color palettes, AI opponents, shrinking safe zone, loot/weapons, curriculum terminals, local career rank, recent-match history, and separate local progress

## Vertical slice (must stay green)

Language: JavaScript  
Mode: Glitch Hunter  
Level: `javascript_lvl_1` — Destroy the Nearest Glitch  
Editor: real in-arena editor  
Execution: Web Worker (blob) with timeout  
Simulation: player attacks the glitch id returned by `findNearestGlitch`  
Tests: public + hidden  
Win/lose: all tests pass → XP/coins/stars via existing `GameState`

## Remaining (not claimed complete)

- PHASE 7+ bosses as code combat
- Secure multi-language server runner
- Auth, PostgreSQL, real leaderboards
- Daily anti-cheat (needs server clock + accounts)
- Monaco, PWA full offline execution, AI coach
- Networked multiplayer, squads, matchmaking, and server-backed leaderboards
- The full requested 2,500 original coding-challenge set and 50 unique challenge records per language

## Known limitations

- The coding arena executes JavaScript in a browser Worker and performs structural HTML checks. C, Java, and Python have language-specific starter code but are not executed because no compiler/Judge0 provider is configured.
- Practice attempts, profile identity, and displayed progress are stored in browser localStorage only; there is no account sync or backend persistence.
- Premium access is gated in the client UI, but this static build has no trusted account/entitlement service. Existing premium world curriculum scripts are still shipped to the browser; content secrecy and console-proof entitlement require a backend.
- Battle Zone currently supports local solo-vs-bot and training-range play only. Its 50 missions per world reuse existing curriculum material; the available complete terminal questions are fewer than 50 per free language and rotate across missions. Terminals are multiple-choice code-logic checks, not code-editor submissions.
- The Battle Zone test finds 37 complete terminal questions in each of the five free-language curricula (185 language-specific entries total). The other legacy entries are not treated as complete terminal challenges. The 50 missions are gameplay progression, not 50 unique coding questions.
- Battle Zone stores its mission progress separately in localStorage. This is convenient for this offline build but can be edited by the user and is not authoritative.
- The legacy `test_3d_runner.js` expects a `view-runner3d` integration that is not present in the current app markup; that existing test fails on those missing runner elements and script tags.
- Worker sandbox is not process isolation. Do not treat it as production multi-tenant security.
- Rewards remain localStorage-trusted until a backend exists.

## Next task

Add real, distinct code-editor objectives to Battle Zone when an execution provider is configured. Add server-backed identity and entitlement before promising premium-content secrecy, online play, or authoritative rankings.
