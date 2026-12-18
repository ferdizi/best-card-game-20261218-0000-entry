// Playing cards, resonance combos, the Lantern Surge and lane combat.
// Every function mutates state and returns a list of effect descriptors
// ({ kind, lane, amount, text }) that the renderer turns into animation.

import { SUITS, cardById } from './cards.js';
import { checkWinner, drawCards, logEvent, makeCreature, sideOf } from './state.js';

export function altarAttackBonus(lane, creature) {
  return lane.suit === 'ember' && creature ? 1 : 0;
}

export function effectiveAttack(lane, creature) {
  return creature ? creature.attack + altarAttackBonus(lane, creature) : 0;
}

export function canPlay(state, who, handIndex, laneIndex) {
  const side = sideOf(state, who);
  const cardId = side.hand[handIndex];
  if (!cardId) return { ok: false, reason: 'No card there.' };
  const card = cardById(cardId);
  if (card.cost > side.lanterns) return { ok: false, reason: `Needs ${card.cost} lanterns.` };
  const lane = state.lanes[laneIndex];
  if (card.kind === 'creature') {
    const occupied = who === 'player' ? lane.player : lane.keeper;
    if (occupied) return { ok: false, reason: 'That altar already holds a creature.' };
  }
  if (card.ability === 'buff') {
    const mine = who === 'player' ? lane.player : lane.keeper;
    if (!mine) return { ok: false, reason: 'Overgrow needs your creature in that lane.' };
  }
  if (card.ability === 'freeze') {
    const foe = who === 'player' ? lane.keeper : lane.player;
    if (!foe) return { ok: false, reason: 'No enemy creature in that lane to freeze.' };
  }
  return { ok: true, card };
}

function hurtCreature(state, lane, who, amount, effects, sourceName) {
  const creature = who === 'player' ? lane.player : lane.keeper;
  if (!creature || amount <= 0) return 0;
  if (creature.shieldUp) {
    creature.shieldUp = false;
    effects.push({ kind: 'shield-pop', lane: lane.index, side: who, text: 'SHIELD!' });
    logEvent(state, `${cardById(creature.cardId).name}'s shield absorbs ${sourceName}.`);
    return 0;
  }
  creature.health -= amount;
  effects.push({ kind: 'damage', lane: lane.index, side: who, amount, text: `-${amount}` });
  if (creature.health <= 0) {
    const dead = cardById(creature.cardId);
    if (who === 'player') lane.player = null; else lane.keeper = null;
    sideOf(state, who).discard.push(creature.cardId);
    effects.push({ kind: 'death', lane: lane.index, side: who, text: `${dead.name} falls` });
    logEvent(state, `${dead.name} is destroyed in the ${SUITS[lane.suit].altar}.`);
    if (who === 'keeper') { state.score += 40; state.surge = Math.min(10, state.surge + 1); }
  }
  return amount;
}

function hurtHero(state, who, amount, effects, laneIndex) {
  const side = sideOf(state, who);
  side.life -= amount;
  effects.push({ kind: 'hero-damage', side: who, lane: laneIndex, amount, text: `-${amount}` });
  if (who === 'keeper') state.score += amount * 15;
  checkWinner(state);
}

function healHero(state, who, amount, effects) {
  const side = sideOf(state, who);
  const healed = Math.min(amount, side.maxLife - side.life);
  side.life += healed;
  if (healed > 0) effects.push({ kind: 'heal', side: who, amount: healed, text: `+${healed}` });
  return healed;
}

// Resonance: the second card of one suit in a turn lights a labelled bonus.
function applyResonance(state, who, card, effects) {
  if (who !== 'player') return;
  state.suitsPlayedThisTurn.push(card.suit);
  const sameSuit = state.suitsPlayedThisTurn.filter((suit) => suit === card.suit).length;
  if (sameSuit === 2 && !state.resonanceFired) {
    state.resonanceFired = true;
    state.surge = Math.min(10, state.surge + 3);
    state.score += 60;
    const bonus = {
      ember: 'Ember Resonance: +1 lantern and surge +3.',
      tide: 'Tide Resonance: heal 3 and surge +3.',
      thorn: 'Thorn Resonance: your creatures heal 2, surge +3.',
      star: 'Star Resonance: draw a card, surge +3.',
    }[card.suit];
    if (card.suit === 'ember') state.player.lanterns += 1;
    if (card.suit === 'tide') healHero(state, 'player', 3, effects);
    if (card.suit === 'thorn') for (const lane of state.lanes) if (lane.player) lane.player.health = Math.min(lane.player.maxHealth, lane.player.health + 2);
    if (card.suit === 'star') drawCards(state, 'player', 1);
    effects.push({ kind: 'resonance', suit: card.suit, text: bonus });
    logEvent(state, bonus);
  }
}

export function playCard(state, who, handIndex, laneIndex) {
  const check = canPlay(state, who, handIndex, laneIndex);
  if (!check.ok) return { ok: false, reason: check.reason, effects: [] };
  const card = check.card;
  const side = sideOf(state, who);
  const lane = state.lanes[laneIndex];
  const foe = who === 'player' ? 'keeper' : 'player';
  const effects = [{ kind: 'play', lane: laneIndex, side: who, cardId: card.id, text: card.name }];
  side.hand.splice(handIndex, 1);
  side.lanterns -= card.cost;
  if (lane.suit === 'star' && who === 'player') state.surge = Math.min(10, state.surge + 1);
  logEvent(state, `${who === 'player' ? 'You play' : state.keeper.name + ' plays'} ${card.name} (${card.cost} lanterns) at the ${SUITS[lane.suit].altar}.`);

  if (card.kind === 'creature') {
    const creature = makeCreature(card, who);
    if (lane.suit === 'tide') { creature.health += 2; creature.maxHealth += 2; }
    if (who === 'player') lane.player = creature; else lane.keeper = creature;
    if (card.ability === 'bloom') healHero(state, who, card.id === 'petal-dancer' ? 3 : 2, effects);
    if (card.ability === 'draw') drawCards(state, who, 1);
    if (card.ability === 'surge') side.lanterns += 1;
    if (card.ability === 'spark') hurtCreature(state, lane, foe, 2, effects, card.name);
  } else {
    side.discard.push(card.id);
    if (card.ability === 'surge') side.lanterns += 2;
    if (card.ability === 'draw') drawCards(state, who, card.id === 'wish-lantern' ? 2 : 1);
    if (card.ability === 'heal') { healHero(state, who, 6, effects); drawCards(state, who, 1); }
    if (card.ability === 'buff') {
      const mine = who === 'player' ? lane.player : lane.keeper;
      mine.attack += 2; mine.health += 2; mine.maxHealth += 2;
      effects.push({ kind: 'buff', lane: laneIndex, side: who, text: '+2/+2' });
    }
    if (card.ability === 'freeze') {
      const target = who === 'player' ? lane.keeper : lane.player;
      target.frozen = true;
      effects.push({ kind: 'freeze', lane: laneIndex, side: foe, text: 'FROZEN' });
      logEvent(state, `${cardById(target.cardId).name} is frozen solid.`);
    }
    if (card.ability === 'sweep') {
      for (const eachLane of state.lanes) hurtCreature(state, eachLane, foe, 2, effects, card.name);
    }
    if (card.ability === 'spark') {
      const target = who === 'player' ? lane.keeper : lane.player;
      const big = card.id === 'starfall';
      if (target) hurtCreature(state, lane, foe, big ? 4 : 3, effects, card.name);
      else hurtHero(state, foe, big ? 3 : 2, effects, laneIndex);
    }
  }
  applyResonance(state, who, card, effects);
  checkWinner(state);
  return { ok: true, card, effects };
}

// One side's creatures attack: lane foe first (guard forces the fight), else the hero.
export function resolveAttacks(state, who) {
  const effects = [];
  const foe = who === 'player' ? 'keeper' : 'player';
  for (const lane of state.lanes) {
    if (state.winner) break;
    const attacker = who === 'player' ? lane.player : lane.keeper;
    if (!attacker || attacker.justPlayed) continue;
    if (attacker.frozen) {
      attacker.frozen = false;
      effects.push({ kind: 'thaw', lane: lane.index, side: who, text: 'thaws out' });
      logEvent(state, `${cardById(attacker.cardId).name} thaws and misses its attack.`);
      continue;
    }
    const defender = who === 'player' ? lane.keeper : lane.player;
    const power = effectiveAttack(lane, attacker);
    effects.push({ kind: 'lunge', lane: lane.index, side: who, text: `${power}` });
    if (defender) {
      const before = defender.health;
      const dealt = hurtCreature(state, lane, foe, power, effects, cardById(attacker.cardId).name);
      logEvent(state, `${cardById(attacker.cardId).name} hits ${cardById(defender.cardId).name} for ${dealt}.`);
      const card = cardById(attacker.cardId);
      if (card.ability === 'pierce' && dealt >= before && before > 0) {
        const excess = power - before;
        if (excess > 0) { hurtHero(state, foe, excess, effects, lane.index); logEvent(state, `Pierce: ${excess} excess damage reaches the hero.`); }
      }
      // The defender strikes back if it survived.
      const stillThere = who === 'player' ? lane.keeper : lane.player;
      if (stillThere) hurtCreature(state, lane, who, effectiveAttack(lane, stillThere), effects, 'the counterattack');
    } else {
      hurtHero(state, foe, power, effects, lane.index);
      logEvent(state, `${cardById(attacker.cardId).name} strikes ${foe === 'keeper' ? state.keeper.name : 'you'} for ${power}.`);
    }
  }
  checkWinner(state);
  return effects;
}

export function unleashNova(state) {
  if (state.surge < 10 || state.phase !== 'player') return { ok: false, effects: [] };
  state.surge = 0;
  state.score += 100;
  const effects = [{ kind: 'nova', text: 'NINTH LANTERN NOVA!' }];
  logEvent(state, 'You unleash the Ninth Lantern Nova!');
  for (const lane of state.lanes) hurtCreature(state, lane, 'keeper', 3, effects, 'the Nova');
  checkWinner(state);
  return { ok: true, effects };
}
