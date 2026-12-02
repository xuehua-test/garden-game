# garden-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/xuehua-test/garden-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/xuehua-test/garden-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

BLOOMVALE — Sunny Patch Garden is an original gardening game,
built for the make.fun "best gardening game" bounty. You own a
small patch of 24 garden beds. Buy seeds, plant them, water them
every day, and harvest when they are READY for coins — then spend
those coins on more seeds and on upgrades for your garden.

## How it plays

- Six crops, each with its own price, growing time and payout:
  Lettuce, Carrot, Sunflower, Tomato, Strawberry and Pumpkin.
  A crop grows through four stages — Seed, Sprout, Growing,
  READY — and only pays out if you harvest it at READY.
- Water every day: a dry crop stalls, and a crop left dry too
  long withers. Rain waters everything for free.
- Weeds and aphids show up. Clear them with the shovel before
  they kill the crop underneath.
- Upgrades change the game: a Sprinkler waters for you, a
  Fertiliser Bag speeds growth, a Scarecrow keeps pests away,
  and a Beehive pays Sunflowers extra.
- Seasons change every 10 days — Spring, Summer, Autumn,
  Winter. In Winter only hardy crops (Lettuce, Carrot, Pumpkin)
  grow at all; in Summer, tomatoes pay $2 extra.
- Mouse: click a tool or a seed, then click a bed. Keyboard:
  1–6 pick seeds, W water, H harvest, X shovel, F fertiliser,
  N next day, P pause, R restart, M mute. Sound is procedural
  WebAudio made in code, no audio files, and the game runs
  entirely offline.

## Files

- `game/index.html` — the whole game in one self-contained file:
  canvas rendering, crops, seasons, pests, upgrades and sound.
  No external requests, no libraries, no build step.
- `main.ts` — the entry point I wrote for this bounty. It checks
  the game page and every screenshot against the bounty caps,
  copies `game/` and `screenshots/` into the output directory,
  and builds `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the make.fun library, unchanged from
  the official kit. It reads the copied files and writes the
  dossier the judge reads.
- `screenshots/` — three real screenshots: the garden at the
  start, play in progress, and the end of a day.
- `LICENSE` — MIT.

## Run it

Play it directly — no install, no server:

```sh
open game/index.html
```

Or build the submission dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/dossier.json` alongside copies of `game/` and
`screenshots/`. Without `MAKEFUN_OUTPUT_DIR` it writes to
`/output` instead. Node 22 or newer, standard library only.

## Bounty

Entered in the make.fun bounty "Make the best gardening game"
(`best-gardening-game-20261201-2200`) as @xq-w / xuehua-test.
The game is original work made for this bounty.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
