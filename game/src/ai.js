// The Keeper AI: reads the board, announces an honest intent the player can
// counter, then plays its turn card by card with simple, legible priorities.

import { SUITS, cardById } from './cards.js';
import { canPlay, playCard, resolveAttacks } from './combat.js';
import { beginTurn, logEvent } from './state.js';

function laneThreat(state, lane) {
  // How dangerous the player's creature in this lane looks to the Keeper.
  if (!lane.player) return 0;
  return lane.player.attack * 2 + lane.player.health + (lane.keeper ? 0 : 6);
}

function bestLaneFor(state, card) {
  let best = -1;
  let bestScore = -Infinity;
  for (const lane of state.lanes) {
    const handIndex = state.keeperSide.hand.indexOf(card.id);
    if (!canPlay(state, 'keeper', handIndex, lane.index).ok) continue;
    let score = state.rng() * 2;
    if (card.kind === 'creature') {
      score += laneThreat(state, lane);
      if (lane.suit === card.suit) score += 3; // home altar
      if (!lane.player) score += 4; // open lane means face damage soon
    }
    if (card.ability === 'spark' || card.ability === 'freeze') score += laneThreat(state, lane);
    if (card.ability === 'buff' && lane.keeper) score += lane.keeper.attack;
    if (score > bestScore) { bestScore = score; best = lane.index; }
  }
  return best;
}

function cardValue(state, card) {
  const aggression = state.keeper.aggression;
  let value = card.cost * 2 + state.rng() * 1.5;
  if (card.kind === 'creature') value += card.attack * (1 + aggression) + card.health * 0.6;
  if (card.ability === 'sweep') value += state.lanes.filter((lane) => lane.player).length * 4;
  if (card.ability === 'heal') value += state.keeperSide.life < 14 ? 9 : 1;
  if (card.ability === 'spark') value += 5;
  if (card.ability === 'freeze') value += 4;
  if (card.ability === 'draw') value += 3;
  if (card.ability === 'vengeance' || card.ability === 'spores') value += 3;
  if (card.ability === 'drift' || card.ability === 'snare') value += 4;
  if (card.ability === 'scorch') value += state.lanes.filter((lane) => lane.player).length * 3;
  if (card.ability === 'ward') value += 3;
  if (card.ability === 'constellation') value += 6;
  if (card.ability === 'lifesteal') value += card.attack * 0.8;
  if (card.ability === 'thorns') value += 4;
  if (card.ability === 'echo') value += 3;
  if (card.ability === 'drain') value += state.keeperSide.life < 18 ? 8 : 5;
  return value;
}

// The intent banner: name the scariest thing the Keeper is about to do.
export function describeIntent(state) {
  const playable = state.keeperSide.hand
    .map((id) => cardById(id))
    .filter((card) => card.cost <= Math.min(8, state.keeperSide.maxLanterns + 1));
  if (state.phase === 'over') return 'The garden is quiet again.';
  if (playable.length === 0) return `${state.keeper.name} is gathering lanterns and will likely pass.`;
  const sorted = playable.slice().sort((a, b) => cardValue(state, b) - cardValue(state, a));
  const top = sorted[0];
  const lane = bestLaneFor(state, top);
  const where = lane >= 0 ? ` at the ${SUITS[state.lanes[lane].suit].altar}` : '';
  const openLanes = state.lanes.filter((each) => each.keeper && !each.player).length;
  const pressure = openLanes > 0 ? ` ${openLanes} open lane${openLanes > 1 ? 's' : ''} threaten your life.` : '';
  return `${state.keeper.name} intends to play ${top.name}${where} (${top.cost} lanterns).${pressure}`;
}

// Plays the whole Keeper turn; returns effect descriptors for animation.
export function keeperTakeTurn(state) {
  const effects = [];
  beginTurn(state, 'keeper');
  logEvent(state, `Turn ${state.turn} — ${state.keeper.name} takes the garden.`);
  let guard = 0;
  while (guard < 6 && !state.winner) {
    guard += 1;
    const options = state.keeperSide.hand
      .map((id, handIndex) => ({ card: cardById(id), handIndex }))
      .filter(({ card }) => card.cost <= state.keeperSide.lanterns)
      .sort((a, b) => cardValue(state, b.card) - cardValue(state, a.card));
    let played = false;
    for (const option of options) {
      const laneIndex = bestLaneFor(state, option.card);
      if (laneIndex < 0) continue;
      // Hold back a heal while healthy; hold the sweep for a real board.
      if (option.card.ability === 'heal' && state.keeperSide.life > 20) continue;
      if (option.card.ability === 'sweep' && state.lanes.filter((lane) => lane.player).length < 2) continue;
      const result = playCard(state, 'keeper', option.handIndex, laneIndex);
      if (result.ok) { effects.push(...result.effects); played = true; break; }
    }
    if (!played) break;
  }
  effects.push(...resolveAttacks(state, 'keeper'));
  return effects;
}
