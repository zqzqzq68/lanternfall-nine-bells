# lanternfall-nine-bells

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zqzqzq68/lanternfall-nine-bells/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zqzqzq68/lanternfall-nine-bells/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Lanternfall — Duel of the Nine Bells: a complete original card game for desktop browsers. Duel Mirelle Vane with Ember, Tide, Thorn and Star creatures and bell-spells; win by reducing her to 0 life or ringing 4 bells first. Title screen, three difficulties, help, synthesized sound, keyboard and mouse play, a trading rival AI, and victory and defeat screens — all offline from static files, no network requests.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or serve the `game/` folder with any static file server and open its `index.html`.

Controls: click cards and targets, or use keys 1–9 to play from hand, arrow keys to choose an attacker, Enter to strike the rival hero, E to end the turn, H for help, M for sound, Esc to deselect.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
