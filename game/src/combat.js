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
  if (card.ability === 'buff' || card.ability === 'ward') {
    const mine = who === 'player' ? lane.player : lane.keeper;
    if (!mine) return { ok: false, reason: `${card.name} needs your creature in that lane.` };
  }
  if (card.ability === 'freeze' || card.ability === 'snare') {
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
    if (who === 'keeper') {
      state.score += 40;
      state.surge = Math.min(10, state.surge + (state.relic === 'gilded-seed' ? 2 : 1));
      state.stats.kills += 1;
    }
    // Death keywords: vengeance burns across the lane, spores mend the hero.
    if (dead.ability === 'vengeance') {
      const foe = who === 'player' ? 'keeper' : 'player';
      const across = foe === 'player' ? lane.player : lane.keeper;
      logEvent(state, `${dead.name}'s vengeance flares across the lane.`);
      if (across) hurtCreature(state, lane, foe, 2, effects, 'vengeance');
      else hurtHero(state, foe, 2, effects, lane.index);
    }
    if (dead.ability === 'spores') {
      logEvent(state, `${dead.name} bursts into healing spores.`);
      healHero(state, who, 3, effects);
    }
  }
  return amount;
}

function hurtHero(state, who, amount, effects, laneIndex) {
  const side = sideOf(state, who);
  side.life -= amount;
  effects.push({ kind: 'hero-damage', side: who, lane: laneIndex, amount, text: `-${amount}` });
  if (who === 'keeper') state.score += amount * 15;
  // Boss Phase: at half life the Keeper enrages. Every creature they
  // hold (and every one they play later) gains +1 attack, announced
  // in the log, the intent banner and the Keeper panel.
  if (who === 'keeper' && !state.enraged && side.life > 0 && side.life <= side.maxLife / 2) {
    state.enraged = true;
    for (const lane of state.lanes) if (lane.keeper) lane.keeper.attack += 1;
    effects.push({ kind: 'resonance', text: `⚠ ${state.keeper.name} ENRAGES! Keeper creatures +1 attack.` });
    logEvent(state, `${state.keeper.name} enrages at half life — Keeper creatures gain +1 attack!`);
  }
  checkWinner(state);
  return amount;
}

function healHero(state, who, amount, effects) {
  const side = sideOf(state, who);
  const healed = Math.min(amount, side.maxLife - side.life);
  side.life += healed;
  if (healed > 0) effects.push({ kind: 'heal', side: who, amount: healed, text: `+${healed}` });
  return healed;
}

// Lifesteal and Drain: damage dealt mends the owner's hero and feeds
// the Drain Garden Quest when the Gardener is the one drinking.
function applyLifesteal(state, who, amount, effects, sourceName) {
  if (amount <= 0) return;
  const healed = healHero(state, who, amount, effects);
  if (who === 'player') state.stats.drained += amount;
  if (healed > 0) logEvent(state, `${sourceName} drains ${amount} life.`);
}

// Thorns value of a defender: native Thorns 2, or Thorns 1 for every
// Gardener creature while the Thorn Crown relic is held.
function thornsOf(state, who, creature) {
  if (!creature) return 0;
  if (cardById(creature.cardId).ability === 'thorns') return 2;
  if (who === 'player' && state.relic === 'thorn-crown') return 1;
  return 0;
}

// Resonance: the second card of one suit in a turn lights a labelled bonus.
function applyResonance(state, who, card, effects) {
  if (who !== 'player') return;
  state.suitsPlayedThisTurn.push(card.suit);
  const sameSuit = state.suitsPlayedThisTurn.filter((suit) => suit === card.suit).length;
  if (sameSuit === 2 && !state.resonanceFired) {
    state.resonanceFired = true;
    state.stats.resonances += 1;
    // Ember Heart relic: resonance burns hotter, +2 extra surge.
    state.surge = Math.min(10, state.surge + 3 + (state.relic === 'ember-heart' ? 2 : 0));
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

// Combo Chain: every card you play in one turn extends the chain. The
// third card lights surge +2, the fourth and beyond pay score as well,
// so cheap hands become a real plan instead of a consolation prize.
function applyComboChain(state, who, effects) {
  if (who !== 'player') return;
  state.combo += 1;
  state.stats.cardsPlayed += 1;
  state.stats.bestCombo = Math.max(state.stats.bestCombo, state.combo);
  // Lantern of Echoes relic: the chain starts paying out one card early.
  if (state.combo === 2 && state.relic === 'lantern-of-echoes') {
    state.surge = Math.min(10, state.surge + 1);
    effects.push({ kind: 'resonance', text: 'Lantern of Echoes: Combo ×2, surge +1.' });
    logEvent(state, 'The Lantern of Echoes hums — Combo Chain ×2, surge +1.');
  } else if (state.combo === 3) {
    state.surge = Math.min(10, state.surge + 2);
    state.score += 50;
    effects.push({ kind: 'resonance', text: 'Combo Chain ×3! Surge +2.' });
    logEvent(state, 'Combo Chain ×3 — the garden applauds in petals. Surge +2.');
  } else if (state.combo > 3) {
    state.surge = Math.min(10, state.surge + 1);
    state.score += 30;
    effects.push({ kind: 'resonance', text: `Combo Chain ×${state.combo}! Surge +1.` });
    logEvent(state, `Combo Chain ×${state.combo} — surge +1.`);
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
    if (who === 'keeper' && state.enraged) creature.attack += 1;
    if (who === 'player') lane.player = creature; else lane.keeper = creature;
    if (card.ability === 'bloom') healHero(state, who, card.id === 'petal-dancer' ? 3 : 2, effects);
    if (card.ability === 'draw') drawCards(state, who, 1);
    if (card.ability === 'surge') side.lanterns += 1;
    if (card.ability === 'spark') hurtCreature(state, lane, foe, 2, effects, card.name);
    if (card.ability === 'drift') {
      const target = who === 'player' ? lane.keeper : lane.player;
      if (target) {
        target.frozen = true;
        effects.push({ kind: 'freeze', lane: laneIndex, side: foe, text: 'FROZEN' });
        logEvent(state, `${card.name} drifts over ${cardById(target.cardId).name} and freezes it.`);
      }
    }
    if (card.ability === 'attune') {
      if (who === 'player') state.surge = Math.min(10, state.surge + 2);
      else side.lanterns += 1;
      effects.push({ kind: 'buff', lane: laneIndex, side: who, text: 'SURGE +2' });
    }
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
    if (card.ability === 'scorch') {
      for (const eachLane of state.lanes) hurtCreature(state, eachLane, foe, 1, effects, card.name);
      if (who === 'player') state.surge = Math.min(10, state.surge + 2);
      logEvent(state, 'Ember Sigil scorches every lane. Surge +2.');
    }
    if (card.ability === 'ward') {
      const mine = who === 'player' ? lane.player : lane.keeper;
      mine.shieldUp = true;
      mine.health = Math.min(mine.maxHealth, mine.health + 3);
      effects.push({ kind: 'shield-pop', lane: laneIndex, side: who, text: 'WARDED' });
      logEvent(state, `${cardById(mine.cardId).name} gains a tidal shield and heals 3.`);
    }
    if (card.ability === 'snare') {
      const target = who === 'player' ? lane.keeper : lane.player;
      target.frozen = true;
      effects.push({ kind: 'freeze', lane: laneIndex, side: foe, text: 'SNARED' });
      hurtCreature(state, lane, foe, 1, effects, card.name);
      logEvent(state, `Roots snare ${cardById(target.cardId).name} fast.`);
    }
    if (card.ability === 'drain') {
      const target = who === 'player' ? lane.keeper : lane.player;
      const dealt = target
        ? hurtCreature(state, lane, foe, 3, effects, card.name)
        : hurtHero(state, foe, 2, effects, laneIndex);
      applyLifesteal(state, who, dealt, effects, card.name);
      effects.push({ kind: 'buff', lane: laneIndex, side: who, text: 'DRAIN' });
    }
    if (card.ability === 'constellation') {
      drawCards(state, who, 2);
      healHero(state, who, 2, effects);
      if (who === 'player') state.surge = Math.min(10, state.surge + 3);
      effects.push({ kind: 'resonance', text: 'Constellation read: draw 2, heal 2, surge +3.' });
      logEvent(state, 'The constellation spells a way through.');
    }
  }
  applyComboChain(state, who, effects);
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
    const attackerCard = cardById(attacker.cardId);
    effects.push({ kind: 'lunge', lane: lane.index, side: who, text: `${power}` });
    if (defender) {
      const before = defender.health;
      const defenderCard = cardById(defender.cardId);
      const thorns = thornsOf(state, foe, defender);
      const dealt = hurtCreature(state, lane, foe, power, effects, attackerCard.name);
      logEvent(state, `${attackerCard.name} hits ${defenderCard.name} for ${dealt}.`);
      if (attackerCard.ability === 'lifesteal') applyLifesteal(state, who, dealt, effects, attackerCard.name);
      if (attackerCard.ability === 'pierce' && dealt >= before && before > 0) {
        const excess = power - before;
        if (excess > 0) { hurtHero(state, foe, excess, effects, lane.index); logEvent(state, `Pierce: ${excess} excess damage reaches the hero.`); }
      }
      // Thorns: the defender bites back even as it falls.
      if (thorns > 0 && dealt > 0) {
        effects.push({ kind: 'buff', lane: lane.index, side: foe, text: `THORNS ${thorns}` });
        logEvent(state, `${defenderCard.name}'s thorns deal ${thorns} back to ${attackerCard.name}.`);
        hurtCreature(state, lane, who, thorns, effects, 'thorns');
      }
      // The defender strikes back if it survived and the attacker still stands.
      const stillThere = who === 'player' ? lane.keeper : lane.player;
      const attackerAlive = who === 'player' ? lane.player : lane.keeper;
      if (stillThere && attackerAlive) {
        const counter = hurtCreature(state, lane, who, effectiveAttack(lane, stillThere), effects, 'the counterattack');
        if (defenderCard.ability === 'lifesteal') applyLifesteal(state, foe, counter, effects, defenderCard.name);
      }
    } else {
      const dealt = hurtHero(state, foe, power, effects, lane.index);
      logEvent(state, `${attackerCard.name} strikes ${foe === 'keeper' ? state.keeper.name : 'you'} for ${power}.`);
      if (attackerCard.ability === 'lifesteal') applyLifesteal(state, who, dealt, effects, attackerCard.name);
    }
    // Echo: if the attacker survived the exchange, its attack rings
    // once more for 1 against whatever now stands across the lane.
    const echoAlive = who === 'player' ? lane.player : lane.keeper;
    if (attackerCard.ability === 'echo' && echoAlive && !state.winner) {
      const across = who === 'player' ? lane.keeper : lane.player;
      effects.push({ kind: 'buff', lane: lane.index, side: who, text: 'ECHO +1' });
      logEvent(state, `${attackerCard.name}'s echo rings across the lane for 1.`);
      if (across) hurtCreature(state, lane, foe, 1, effects, 'the echo');
      else hurtHero(state, foe, 1, effects, lane.index);
    }
  }
  checkWinner(state);
  return effects;
}

export function unleashNova(state) {
  if (state.surge < 10 || state.phase !== 'player') return { ok: false, effects: [] };
  state.surge = 0;
  state.score += 100;
  state.stats.novas += 1;
  const effects = [{ kind: 'nova', text: 'NINTH LANTERN NOVA!' }];
  logEvent(state, 'You unleash the Ninth Lantern Nova!');
  for (const lane of state.lanes) hurtCreature(state, lane, 'keeper', 3, effects, 'the Nova');
  checkWinner(state);
  return { ok: true, effects };
}
