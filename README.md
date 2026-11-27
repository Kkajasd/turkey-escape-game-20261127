# Gobble Dash — A Thanksgiving Escape

A turkey escape game — an entry for [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01). One turkey, one farmer, one farm at dusk: outrun the farmer, jump the hay bales and fences, dodge the falling carving knives and the ovens, grab the corn, and reach 1000 m to escape Thanksgiving dinner.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Kkajasd/turkey-escape-game-20261127/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Kkajasd/turkey-escape-game-20261127/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

## Play

`node serve.ts`, then open http://localhost:8080 — or open `game/index.html` in desktop Chrome. No network request, no build step.

- **SPACE / ↑ / W** — jump
- **← → / A D** — move
- **↓ / S** — duck
- **P** — pause · **M** — mute

Stumble into an obstacle or a knife and the farmer gains on you — three hearts and he catches you. Corn pushes him back. Reach 1000 m and you are free.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, taken headless with Playwright from `?shot=start|play|chase|end&seed=1` (see `game/src/shots.js` and `shots.json`).
