// Boot, input (mouse + keyboard), screen flow, effect playback and the
// deterministic ?shot= states used for screenshots.

import { CARD_POOL, KEEPERS, cardById } from './cards.js';
import { playCard, resolveAttacks, unleashNova } from './combat.js';
import { describeIntent, keeperTakeTurn } from './ai.js';
import { beginTurn, loadProgress, logEvent, newDuel, saveProgress } from './state.js';
import { collectionScreenHtml, endScreenHtml, helpScreenHtml, renderTable, titleScreenHtml } from './render.js';
import { burst, confettiRain, floatText, shakeStage, stagePoint } from './effects.js';
import { isMuted, sounds, toggleMute } from './audio.js';

const overlay = document.getElementById('screen-overlay');
let progress = loadProgress();
let state = null;
let busy = false;
let overlayReturn = 'title';

function toast(message) {
  const element = document.getElementById('toast');
  element.textContent = message;
  element.classList.add('visible');
  setTimeout(() => element.classList.remove('visible'), 2200);
}

function refresh() {
  if (state) renderTable(state, progress);
}

function showOverlay(html) {
  overlay.innerHTML = html;
  overlay.classList.add('visible');
}

function hideOverlay() {
  overlay.classList.remove('visible');
  overlay.innerHTML = '';
}

function dailySeed() {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

function startDuel(keeperIndex, seed) {
  state = newDuel({ keeperIndex, seed: seed || (Date.now() % 100000000), crowns: progress.crowns, streak: progress.streak });
  state.intent = describeIntent(state);
  busy = false;
  hideOverlay();
  refresh();
  sounds.flip();
  toast(`Duel vs ${state.keeper.name}. Your move, Gardener.`);
}

function showTitle() {
  overlayReturn = 'title';
  if (!state) state = newDuel({ keeperIndex: Math.min(progress.campaign, 7), seed: 20261218 });
  refresh();
  showOverlay(titleScreenHtml(progress));
}

function playEffects(effects) {
  for (const effect of effects) {
    const laneElement = effect.lane !== undefined
      ? document.querySelector(`.lane[data-lane="${effect.lane}"] .${effect.side === 'keeper' ? 'keeper' : 'player'}-slot`)
      : null;
    const heroElement = document.getElementById(effect.side === 'keeper' ? 'keeper-portrait' : 'player-portrait');
    if (effect.kind === 'damage' && laneElement) {
      const point = stagePoint(laneElement);
      floatText(point.x, point.y - 30, effect.text, 'damage-text');
      burst(point.x, point.y, 12);
      sounds.hit();
    } else if (effect.kind === 'hero-damage') {
      const point = stagePoint(heroElement);
      floatText(point.x + 40, point.y, effect.text, 'hero-damage-text');
      burst(point.x, point.y, 16);
      shakeStage(effect.amount >= 5 ? 'big' : 'small');
      sounds.heroHit();
    } else if (effect.kind === 'heal') {
      const point = stagePoint(heroElement);
      floatText(point.x + 40, point.y, effect.text, 'heal-text');
      sounds.heal();
    } else if (effect.kind === 'shield-pop' && laneElement) {
      const point = stagePoint(laneElement);
      floatText(point.x, point.y - 34, effect.text, 'shield-text');
      sounds.shield();
    } else if (effect.kind === 'freeze' && laneElement) {
      const point = stagePoint(laneElement);
      floatText(point.x, point.y - 34, effect.text, 'freeze-text');
      sounds.freeze();
    } else if (effect.kind === 'buff' && laneElement) {
      const point = stagePoint(laneElement);
      floatText(point.x, point.y - 34, effect.text, 'heal-text');
      sounds.heal();
    } else if (effect.kind === 'death' && laneElement) {
      const point = stagePoint(laneElement);
      floatText(point.x, point.y, effect.text, 'death-text');
      burst(point.x, point.y, 20);
    } else if (effect.kind === 'resonance') {
      toast(effect.text);
      sounds.resonance();
    } else if (effect.kind === 'nova') {
      toast(effect.text);
      shakeStage('big');
      burst(520, 330, 42);
      sounds.nova();
    } else if (effect.kind === 'play') {
      sounds.place();
    }
  }
}

function finishDuelIfOver() {
  if (!state.winner) return false;
  const won = state.winner === 'player';
  let rewards = { crowns: 0, unlockedName: null, cause: '', tip: '' };
  if (won) {
    rewards.crowns = 1 + state.keeperIndex + (state.player.life >= 20 ? 1 : 0);
    progress.crowns += rewards.crowns;
    progress.streak += 1;
    progress.bestStreak = Math.max(progress.bestStreak, progress.streak);
    progress.wins += 1;
    if (state.keeperIndex >= progress.campaign && progress.campaign < KEEPERS.length) progress.campaign += 1;
    if (progress.unlocked < CARD_POOL.length) {
      rewards.unlockedName = CARD_POOL[progress.unlocked].name;
      progress.unlocked += 1;
    }
    sounds.win();
    confettiRain(110);
  } else {
    progress.streak = 0;
    const openThreat = state.lanes.filter((lane) => lane.keeper).length;
    rewards.cause = openThreat >= 2
      ? `Its creatures held ${openThreat} altars at once and struck your life directly.`
      : 'Steady pressure through the open lanes wore your life down.';
    rewards.tip = 'Block the lane named in the intent banner, freeze the biggest attacker, and save Seed Storm or the Nova for a full board.';
    sounds.lose();
  }
  saveProgress(progress);
  refresh();
  setTimeout(() => showOverlay(endScreenHtml(state, progress, won, rewards)), won ? 900 : 700);
  return true;
}

function tryPlaySelected(laneIndex) {
  if (!state || busy || state.phase !== 'player' || state.selectedHandIndex < 0) return;
  const result = playCard(state, 'player', state.selectedHandIndex, laneIndex);
  if (!result.ok) {
    toast(result.reason);
    sounds.select();
    return;
  }
  state.selectedHandIndex = -1;
  state.intent = describeIntent(state);
  refresh();
  playEffects(result.effects);
  finishDuelIfOver();
}

function endPlayerTurn() {
  if (!state || busy || state.phase !== 'player') return;
  busy = true;
  state.selectedHandIndex = -1;
  const attackEffects = resolveAttacks(state, 'player');
  refresh();
  playEffects(attackEffects);
  if (finishDuelIfOver()) { busy = false; return; }
  state.phase = 'keeper';
  state.suitsPlayedThisTurn = [];
  state.resonanceFired = false;
  refresh();
  sounds.turn();
  setTimeout(() => {
    const keeperEffects = keeperTakeTurn(state);
    refresh();
    playEffects(keeperEffects);
    if (finishDuelIfOver()) { busy = false; return; }
    state.turn += 1;
    state.phase = 'player';
    beginTurn(state, 'player');
    logEvent(state, `Turn ${state.turn} — your lanterns refill to ${state.player.maxLanterns}.`);
    state.intent = describeIntent(state);
    busy = false;
    refresh();
    sounds.flip();
  }, 850);
}

function selectHandCard(index) {
  if (!state || busy || state.phase !== 'player') return;
  const cardId = state.player.hand[index];
  if (!cardId) return;
  const card = cardById(cardId);
  if (card.cost > state.player.lanterns) {
    toast(`${card.name} needs ${card.cost} lanterns — you have ${state.player.lanterns}.`);
    return;
  }
  state.selectedHandIndex = state.selectedHandIndex === index ? -1 : index;
  sounds.select();
  refresh();
  if (state.selectedHandIndex >= 0) toast(`${card.name} selected — now click a glowing lane.`);
}

function handleAction(action) {
  if (action === 'duel') startDuel(Math.min(progress.campaign, 7));
  else if (action === 'campaign') startDuel(Math.min(progress.campaign, 7));
  else if (action === 'next-keeper') startDuel(Math.min(progress.campaign, 7));
  else if (action === 'daily') startDuel(Math.min(progress.campaign, 7), dailySeed());
  else if (action === 'collection') { overlayReturn = state && state.phase !== 'over' && !overlay.classList.contains('visible') ? 'duel' : overlayReturn; showOverlay(collectionScreenHtml(progress)); }
  else if (action === 'help') { overlayReturn = state && !overlay.classList.contains('visible') ? 'duel' : overlayReturn; showOverlay(helpScreenHtml()); }
  else if (action === 'title') showTitle();
  else if (action === 'close-overlay') {
    if (overlayReturn === 'duel' && state && state.phase !== 'over') hideOverlay();
    else showTitle();
  }
}

document.addEventListener('click', (event) => {
  const actionButton = event.target.closest('[data-action]');
  if (actionButton) { handleAction(actionButton.dataset.action); return; }
  if (overlay.classList.contains('visible')) return;
  const handCard = event.target.closest('.hand-card');
  if (handCard) { selectHandCard(Number(handCard.dataset.handIndex)); return; }
  const lane = event.target.closest('.lane');
  if (lane && state && state.selectedHandIndex >= 0) tryPlaySelected(Number(lane.dataset.lane));
});

document.getElementById('end-turn-button').addEventListener('click', endPlayerTurn);
document.getElementById('ultimate-button').addEventListener('click', () => {
  if (!state || busy) return;
  const result = unleashNova(state);
  if (result.ok) {
    refresh();
    playEffects(result.effects);
    finishDuelIfOver();
  }
});
document.getElementById('help-button').addEventListener('click', () => handleAction('help'));
document.getElementById('mute-button').addEventListener('click', (event) => {
  event.target.textContent = toggleMute() ? '✕' : '♪';
  toast(isMuted() ? 'Sound off.' : 'Sound on.');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    document.getElementById('mute-button').textContent = toggleMute() ? '✕' : '♪';
    return;
  }
  if (event.key === 'h' || event.key === 'H') { handleAction('help'); return; }
  if (overlay.classList.contains('visible')) {
    if (event.key === 'Escape') handleAction('close-overlay');
    return;
  }
  if (!state) return;
  if (event.key >= '1' && event.key <= '7') selectHandCard(Number(event.key) - 1);
  else if (event.key === 'ArrowLeft') { state.focusedLane = Math.max(0, state.focusedLane - 1); refresh(); }
  else if (event.key === 'ArrowRight') { state.focusedLane = Math.min(2, state.focusedLane + 1); refresh(); }
  else if (event.key === 'Enter') tryPlaySelected(state.focusedLane);
  else if (event.key === 'e' || event.key === 'E') endPlayerTurn();
  else if (event.key === 'Escape') { state.selectedHandIndex = -1; refresh(); }
});

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// Deterministic screenshot states: rich, settled boards with no timers pending.
function shotState(kind) {
  progress = { crowns: 12, streak: 3, bestStreak: 5, unlocked: 20, campaign: 3, wins: 9 };
  if (kind === 'title') {
    state = newDuel({ keeperIndex: 3, seed: 777 });
    state.intent = describeIntent(state);
    refresh();
    showOverlay(titleScreenHtml(progress));
    return;
  }
  state = newDuel({ keeperIndex: 3, seed: 424242 });
  // Hand-craft a mid-duel: creatures both sides, spent lanterns, surge nearly lit.
  const place = (laneIndex, who, cardId, health, extra) => {
    const card = cardById(cardId);
    const creature = { serial: laneIndex * 10 + (who === 'player' ? 1 : 2), cardId, owner: who, attack: card.attack, health, maxHealth: card.health, shieldUp: card.ability === 'shield', frozen: false, justPlayed: false };
    Object.assign(creature, extra || {});
    if (who === 'player') state.lanes[laneIndex].player = creature;
    else state.lanes[laneIndex].keeper = creature;
  };
  place(0, 'player', 'ember-fox', 2);
  place(0, 'keeper', 'ash-knight', 3);
  place(1, 'player', 'tide-turtle', 8, { maxHealth: 8 });
  place(1, 'keeper', 'mist-heron', 3);
  place(2, 'player', 'briar-wolf', 3);
  place(2, 'keeper', 'petal-dancer', 2, { frozen: true });
  state.player.hand = ['pyre-stag', 'flare-lance', 'nova-owl', 'wish-lantern', 'overgrow', 'starling', 'frost-bloom'];
  state.keeperSide.hand = ['seed-storm', 'elder-oak', 'comet-cat', 'moonwell', 'cinder-imp', 'thorn-maw'];
  state.player.deck = state.player.deck.slice(0, 11);
  state.keeperSide.deck = state.keeperSide.deck.slice(0, 12);
  state.player.discard = ['sproutling', 'kindle'];
  state.keeperSide.discard = ['pond-sprite'];
  state.turn = 6;
  state.player.life = 21;
  state.keeperSide.life = 17;
  state.keeperSide.maxLife = state.keeper.life;
  state.player.lanterns = 5;
  state.player.maxLanterns = 6;
  state.keeperSide.lanterns = 5;
  state.keeperSide.maxLanterns = 6;
  state.surge = 8;
  state.score = 640;
  state.suitsPlayedThisTurn = ['ember'];
  state.selectedHandIndex = 0;
  state.focusedLane = 0;
  logEvent(state, 'Ash Knight shield absorbs Ember Fox!');
  logEvent(state, 'Briar Wolf takes the Thorn Altar.');
  logEvent(state, 'Petal Dancer frozen. Resonance near…');
  state.intent = describeIntent(state);
  if (kind === 'cover') {
    refresh();
    return;
  }
  if (kind === 'win') {
    state.winner = 'player';
    state.phase = 'over';
    state.keeperSide.life = 0;
    state.player.life = 14;
    state.score = 1180;
    progress.crowns = 16;
    progress.streak = 4;
    progress.campaign = 4;
    refresh();
    showOverlay(endScreenHtml(state, progress, true, { crowns: 4, unlockedName: 'Eclipse Dragon' }));
    return;
  }
  if (kind === 'loss') {
    state.winner = 'keeper';
    state.phase = 'over';
    state.player.life = 0;
    state.keeperSide.life = 9;
    state.score = 430;
    progress.streak = 0;
    refresh();
    showOverlay(endScreenHtml(state, progress, false, {
      cause: 'Its creatures held all three altars at once and struck your life directly.',
      tip: 'Block the lane named in the intent banner, freeze the biggest attacker, and save Seed Storm or the Nova for a full board.',
    }));
  }
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot && ['cover', 'title', 'win', 'loss'].includes(shot)) shotState(shot);
else showTitle();
