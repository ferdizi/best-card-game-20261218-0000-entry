# Moonpetal Duel — Lanterns of the Ninth Garden

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/ferdizi/best-card-game-20261218-0000-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/ferdizi/best-card-game-20261218-0000-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A turn-based lane card duel against the eight Keepers of the Ninth Garden.
You are the Gardener. They guard the altars. Light your lanterns, resonate
your suits, charge the Lantern Surge, and take every lane.

![Mid-duel at the three altars](screenshots/1-cover.jpg)

## How to play

You and the Keeper each guard a life total across **three altar lanes**
(Ember, Tide, Thorn). Each turn your **lanterns** grow by one (up to eight)
and refill; cards cost lanterns. Click a card in your hand, then click a
glowing lane to play it there. Creatures attack at the end of your turn:
they fight the creature opposite them, or strike the hero directly when
the lane is open. Newly played creatures wait one turn before attacking.

Four suits, told apart by colour **and** shape: Ember (red flame), Tide
(blue drop), Thorn (green leaf), Star (gold diamond). The pool holds 40
cards — creatures with Shield, Pierce, Guard, Bloom, Spark, Draw, Surge,
Vengeance, Spores, Drift, Attune, Lifesteal, Thorns and Echo abilities,
plus spells that burn, freeze, snare, ward, heal, buff, sweep the board,
drain life or draw fresh cards.

Depth systems on the table:

- **Altar bonuses** — Ember grants +1 attack, Tide +2 health, Thorn heals
  its creature each turn.
- **Resonance** — play two cards of one suit in a turn for a labelled bonus
  and surge charge.
- **Lantern Surge** — combos and kills fill the meter; at 10 the Ninth
  Lantern Nova deals 3 damage to every Keeper creature.
- **Keeper intent** — a banner names the Keeper's likely next play, so you
  can block that lane, freeze that threat, or race the open altar.
- **Combo Chain** — a third card in one turn lights surge +2, so cheap
  hands become a plan, and **Garden Quests** track five side goals live
  on the right rail (resonate, destroy 3 creatures, combo ×3, drain 6
  life with Lifesteal, Nova).
- **Relics** — choose 1 of 3 before every duel (except the set Puzzle
  board). Ember Heart, Moonwell Chalice, Thorn Crown, Star Compass,
  Lantern of Echoes and Gilded Seed each bend a real rule: resonance
  surge, turn-start healing, team-wide Thorns, a head-start Surge,
  early Combo payouts, or double kill surge. The held relic is shown
  on the Gardener panel all duel.
- **Boss Phase** — at half life the Keeper **enrages**: every Keeper
  creature gains +1 attack, including ones played later. The panel,
  intent banner and battle log all announce it.
- **Eight modes**: Duel, **Campaign ladder** of eight Keepers, **Daily
  Seed**, **Endless Garden** (Keepers return with +4 life per depth),
  **Puzzle Duel** (a set board, win in 3 turns), **Draft Pick** (choose
  1 of 3 epics into your opening hand), **Arena Gauntlet** (a win-streak
  ladder where each Keeper returns with +3 life; one loss ends the run)
  and a **collection album** of all 40 cards that fills as you win.
  Crowns, streaks, best Gauntlet run and score persist.

## Controls

- Mouse: click a hand card, then a glowing lane. End Turn button ends the turn.
- Keys: `1`–`7` select a card, `←`/`→` choose a lane, `Enter` plays it,
  `E` ends the turn, `H` opens help, `M` mutes, `Esc` cancels.

Sound is synthesised with WebAudio (flips, hits, heals, the Nova, victory
chimes) — no audio files, no network, no external assets. Every creature
portrait is original geometric SVG drawn in code.

## Run it

Open `game/index.html` through any static file server (ES modules need
http), for example `npx serve game`. Screenshot states are built in:
`index.html?shot=cover|title|win|loss` renders deterministic seeded boards.

## Structure

- `game/index.html` — the 1280×800 stage markup.
- `game/src/cards.js` — the 40-card pool, four suits, eight Keepers,
  six Relics, Garden Quests and the eight game modes.
- `game/src/state.js` — game state, seeded RNG, decks, turn flow, progress.
- `game/src/combat.js` — playing cards, resonance, surge, lane combat,
  Lifesteal/Thorns/Echo, relic passives and the Keeper enrage.
- `game/src/ai.js` — the Keeper AI and its honest intent banner.
- `game/src/render.js` — card faces, SVG art, lanes, hands, all screens.
- `game/src/effects.js` — damage numbers, particles, shake, confetti.
- `game/src/audio.js` — WebAudio-synthesised sound effects.
- `game/src/main.js` — boot, input, screen flow, screenshot states.
- `game/src/style.css` — the moonlit garden table and animations.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` via the vendored make.fun helper.

## License

MIT. See [LICENSE](LICENSE).
