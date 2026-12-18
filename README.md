# card-game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kaizenai-Mentor/card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kaizenai-Mentor/card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Tideledger** — a duel of four currents. An original offline card game for the browser: chain cards of one current (Tide ●, Ember ▲, Root ◆, Gale ✦) in a single turn to raise a confluence that makes each link strike harder, guard with shield, mend, draw, and hex through your rival's wall. Spend lanterns that grow every round, read the rival's court, and bring their life to zero across three rivals — Pell the Apprentice, Maren the Keeper, and the Stormwarden.

- Complete duel: title screen with rival select, both hands and courts on the table, readable costs/powers/suits, life and shield totals, win and loss screens with stats, instant rematch.
- 36 original cards, five kinds (strike, ward, mend, insight, hex), confluence chaining, shield, fatigue when a deck runs dry.
- Rival AI that scores every play, chains currents, guards when hurt, and hunts lethal — scaled by rival skill.
- Keyboard (1–7, arrows, Space, M), mouse and touch; synthesized WebAudio with mute; no network requests and no external assets.
- Deterministic seeded decks (`?seed=N`) and screenshot states (`?shot=title|play|win|loss`).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. The hand-in program is `main.ts` (Node 22): `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the game, screenshots and `dossier.json` to `out/`.

## Layout

- `game/` — the playable game (`index.html`, `styles.css`, `src/` modules: config, cards, state, ai, render, narrate, audio, backdrop, shots, main)
- `screenshots/` — real renders of the game (cover duel, title, victory, phone defeat)
- `vendor/makefun-game.ts` — the kit library, unchanged
- `main.ts` — deterministic hand-in; `serve.ts` — local play-test server; `shots.json` — screenshot states

MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
