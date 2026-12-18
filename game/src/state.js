// Game state, seeded randomness, deck building and turn flow.
// Pure logic with no DOM access, so it can be exercised headlessly in Node.

import { CARD_POOL, KEEPERS, LANE_SUITS, cardById } from './cards.js';

// Small deterministic PRNG (mulberry32) so Daily Seed and screenshot states repeat exactly.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWith(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
  }
  return copy;
}

// A 24-card deck drawn from the 40-card pool, favouring one suit, so
// every duel shows a different slice of the garden.
export function buildDeck(rng, favourSuit) {
  const ids = CARD_POOL.map((card) => card.id);
  const favoured = ids.filter((id) => cardById(id).suit === favourSuit);
  const rest = shuffleWith(rng, ids.filter((id) => cardById(id).suit !== favourSuit));
  const deck = shuffleWith(rng, favoured.concat(rest.slice(0, 24 - favoured.length)));
  return deck;
}

let creatureSerial = 0;
export function makeCreature(card, owner) {
  creatureSerial += 1;
  return {
    serial: creatureSerial,
    cardId: card.id,
    owner,
    attack: card.attack,
    health: card.health,
    maxHealth: card.health,
    shieldUp: card.ability === 'shield',
    frozen: false,
    justPlayed: true,
  };
}

export function newDuel(options) {
  const opts = options || {};
  const keeperIndex = Math.min(opts.keeperIndex || 0, KEEPERS.length - 1);
  const keeper = KEEPERS[keeperIndex];
  const rng = makeRng(opts.seed || 20261218);
  const playerDeck = buildDeck(rng, 'star');
  const keeperDeck = buildDeck(rng, ['ember', 'tide', 'thorn', 'star'][keeperIndex % 4]);
  const state = {
    rng,
    seed: opts.seed || 20261218,
    keeperIndex,
    keeper,
    turn: 1,
    phase: 'player', // player | keeper | over
    winner: null,
    player: { life: 30, maxLife: 30, lanterns: 1, maxLanterns: 1, hand: [], deck: playerDeck, discard: [] },
    keeperSide: { life: keeper.life + (opts.lifeBonus || 0), maxLife: keeper.life + (opts.lifeBonus || 0), lanterns: 1, maxLanterns: 1, hand: [], deck: keeperDeck, discard: [] },
    lanes: LANE_SUITS.map((suit, index) => ({ index, suit, player: null, keeper: null })),
    selectedHandIndex: -1,
    focusedLane: 0,
    suitsPlayedThisTurn: [],
    resonanceFired: false,
    combo: 0,
    mode: opts.mode || 'duel',
    depth: opts.depth || 0,
    relic: opts.relic || null,
    enraged: false,
    stats: { kills: 0, resonances: 0, bestCombo: 0, novas: 0, cardsPlayed: 0, drained: 0 },
    surge: opts.relic === 'star-compass' ? 3 : 0,
    score: 0,
    crowns: opts.crowns || 0,
    streak: opts.streak || 0,
    log: [],
    intent: 'The Keeper watches your lanterns…',
    lastDamage: null,
  };
  drawCards(state, 'player', state.relic === 'star-compass' ? 6 : 5);
  drawCards(state, 'keeper', 5);
  logEvent(state, `Turn 1 — ${keeper.name} lights the first lantern.`);
  return state;
}

export function sideOf(state, who) {
  return who === 'player' ? state.player : state.keeperSide;
}

export function drawCards(state, who, count) {
  const side = sideOf(state, who);
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (side.deck.length === 0) break;
    if (side.hand.length >= 7) { side.discard.push(side.deck.pop()); continue; }
    side.hand.push(side.deck.pop());
    drawn += 1;
  }
  return drawn;
}

export function logEvent(state, message) {
  state.log.push(message);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.keeperSide.life <= 0) state.winner = 'player';
  else if (state.player.life <= 0) state.winner = 'keeper';
  if (state.winner) state.phase = 'over';
  return state.winner;
}

// Start-of-turn upkeep for one side: lanterns grow (cap 8), refill, draw, thaw.
export function beginTurn(state, who) {
  if (who === 'player') state.combo = 0;
  const side = sideOf(state, who);
  side.maxLanterns = Math.min(8, side.maxLanterns + (state.turn > 1 || who === 'keeper' ? 1 : 0));
  side.lanterns = side.maxLanterns;
  for (const lane of state.lanes) {
    const creature = who === 'player' ? lane.player : lane.keeper;
    if (creature) creature.justPlayed = false;
    if (lane.suit === 'thorn' && creature && creature.health < creature.maxHealth) {
      creature.health = Math.min(creature.maxHealth, creature.health + 1);
    }
  }
  if (state.turn > 1 || who === 'keeper') drawCards(state, who, 1);
  // Moonwell Chalice relic: a slow, steady sustain engine.
  if (who === 'player' && state.relic === 'moonwell-chalice' && state.player.life < state.player.maxLife) {
    state.player.life = Math.min(state.player.maxLife, state.player.life + 2);
    logEvent(state, 'Moonwell Chalice heals you 2.');
  }
}

export function loadProgress() {
  const fallback = { crowns: 0, streak: 0, bestStreak: 0, unlocked: 14, campaign: 0, wins: 0, gauntletBest: 0 };
  try {
    const raw = localStorage.getItem('moonpetal-duel-progress');
    if (!raw) return fallback;
    return Object.assign({}, fallback, JSON.parse(raw));
  } catch (error) {
    return fallback;
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem('moonpetal-duel-progress', JSON.stringify(progress));
  } catch (error) {
    // Private mode or a full store: the duel still plays, progress just will not persist.
  }
}
