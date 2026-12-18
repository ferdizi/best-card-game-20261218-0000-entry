// Card pool and suit definitions for Moonpetal Duel.
// Four suits, told apart by colour AND shape so the table reads at a glance:
// Ember is a red flame, Tide a blue drop, Thorn a green leaf, Star a gold diamond.

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', color: '#e5484d', deep: '#7a1f24', soft: '#ffd9d4', shape: 'flame', altar: 'Ember Altar', altarBonus: 'Creatures here gain +1 attack.' },
  tide: { id: 'tide', name: 'Tide', color: '#2f7fd0', deep: '#173f6e', soft: '#d3e9ff', shape: 'drop', altar: 'Tide Altar', altarBonus: 'Creatures here gain +2 health.' },
  thorn: { id: 'thorn', name: 'Thorn', color: '#3d9e57', deep: '#1d5230', soft: '#d8f3dc', shape: 'leaf', altar: 'Thorn Altar', altarBonus: 'Creatures here heal 1 each turn.' },
  star: { id: 'star', name: 'Star', color: '#d9a521', deep: '#7a5a08', soft: '#ffefc2', shape: 'diamond', altar: 'Star Altar', altarBonus: 'Playing here lights +1 surge.' },
};

export const LANE_SUITS = ['ember', 'tide', 'thorn'];

// kind: 'creature' fights in a lane, 'spell' resolves at once on a lane or a face.
// ability keywords: shield (blocks first hit), pierce (excess damage hits face),
// guard (must be attacked first in its lane), bloom (heal on play),
// spark (chain damage on play), draw (draw on play), surge (extra energy).
export const CARD_POOL = [
  { id: 'cinder-imp', name: 'Cinder Imp', suit: 'ember', cost: 1, kind: 'creature', attack: 2, health: 1, rarity: 'common', ability: '', text: 'A spark with opinions.', art: 'imp' },
  { id: 'ember-fox', name: 'Ember Fox', suit: 'ember', cost: 2, kind: 'creature', attack: 3, health: 2, rarity: 'common', ability: 'pierce', text: 'Pierce. Excess damage burns the Keeper.', art: 'fox' },
  { id: 'lantern-moth', name: 'Lantern Moth', suit: 'ember', cost: 2, kind: 'creature', attack: 1, health: 3, rarity: 'common', ability: 'draw', text: 'On play: draw a card.', art: 'moth' },
  { id: 'ash-knight', name: 'Ash Knight', suit: 'ember', cost: 3, kind: 'creature', attack: 3, health: 4, rarity: 'rare', ability: 'shield', text: 'Shield. Blocks the first hit.', art: 'knight' },
  { id: 'pyre-stag', name: 'Pyre Stag', suit: 'ember', cost: 5, kind: 'creature', attack: 6, health: 5, rarity: 'epic', ability: 'pierce', text: 'Pierce. Antlers of banked coals.', art: 'stag' },
  { id: 'kindle', name: 'Kindle', suit: 'ember', cost: 1, kind: 'spell', attack: 0, health: 0, rarity: 'common', ability: 'surge', text: 'Gain 2 lanterns this turn.', art: 'flame-burst' },
  { id: 'flare-lance', name: 'Flare Lance', suit: 'ember', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'spark', text: 'Deal 3 damage to a lane creature, or 2 to the Keeper.', art: 'lance' },

  { id: 'pond-sprite', name: 'Pond Sprite', suit: 'tide', cost: 1, kind: 'creature', attack: 1, health: 3, rarity: 'common', ability: 'bloom', text: 'Bloom. Heal your hero 2 on play.', art: 'sprite' },
  { id: 'tide-turtle', name: 'Tide Turtle', suit: 'tide', cost: 2, kind: 'creature', attack: 1, health: 6, rarity: 'common', ability: 'guard', text: 'Guard. Enemies must fight it first.', art: 'turtle' },
  { id: 'mist-heron', name: 'Mist Heron', suit: 'tide', cost: 3, kind: 'creature', attack: 3, health: 3, rarity: 'rare', ability: 'draw', text: 'On play: draw a card.', art: 'heron' },
  { id: 'deep-leviathan', name: 'Deep Leviathan', suit: 'tide', cost: 6, kind: 'creature', attack: 7, health: 8, rarity: 'legendary', ability: 'guard', text: 'Guard. The garden pond has depths.', art: 'leviathan' },
  { id: 'frost-bloom', name: 'Frost Bloom', suit: 'tide', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'freeze', text: 'Freeze a Keeper creature: it skips its next attack.', art: 'frost-flower' },
  { id: 'moonwell', name: 'Moonwell', suit: 'tide', cost: 3, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'heal', text: 'Heal your hero 6 and draw a card.', art: 'well' },

  { id: 'sproutling', name: 'Sproutling', suit: 'thorn', cost: 1, kind: 'creature', attack: 2, health: 2, rarity: 'common', ability: '', text: 'Small. Determined. Photosynthetic.', art: 'sprout' },
  { id: 'briar-wolf', name: 'Briar Wolf', suit: 'thorn', cost: 3, kind: 'creature', attack: 4, health: 3, rarity: 'common', ability: '', text: 'It hunts by moonlight and mulch.', art: 'wolf' },
  { id: 'elder-oak', name: 'Elder Oak', suit: 'thorn', cost: 4, kind: 'creature', attack: 2, health: 8, rarity: 'rare', ability: 'guard', text: 'Guard. Older than the ninth garden.', art: 'oak' },
  { id: 'petal-dancer', name: 'Petal Dancer', suit: 'thorn', cost: 3, kind: 'creature', attack: 2, health: 4, rarity: 'rare', ability: 'bloom', text: 'Bloom. Heal your hero 3 on play.', art: 'dancer' },
  { id: 'thorn-maw', name: 'Thorn Maw', suit: 'thorn', cost: 5, kind: 'creature', attack: 5, health: 6, rarity: 'epic', ability: 'shield', text: 'Shield. It smiles with every thorn.', art: 'maw' },
  { id: 'overgrow', name: 'Overgrow', suit: 'thorn', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'common', ability: 'buff', text: 'Give your creature in a lane +2/+2.', art: 'vines' },
  { id: 'seed-storm', name: 'Seed Storm', suit: 'thorn', cost: 4, kind: 'spell', attack: 0, health: 0, rarity: 'epic', ability: 'sweep', text: 'Deal 2 damage to every Keeper creature.', art: 'storm' },

  { id: 'starling', name: 'Starling', suit: 'star', cost: 1, kind: 'creature', attack: 2, health: 1, rarity: 'common', ability: 'surge', text: 'On play: gain 1 lantern.', art: 'bird' },
  { id: 'comet-cat', name: 'Comet Cat', suit: 'star', cost: 3, kind: 'creature', attack: 4, health: 2, rarity: 'rare', ability: 'pierce', text: 'Pierce. Nine lives, one trajectory.', art: 'cat' },
  { id: 'nova-owl', name: 'Nova Owl', suit: 'star', cost: 4, kind: 'creature', attack: 3, health: 5, rarity: 'epic', ability: 'spark', text: 'On play: deal 2 damage across the lane.', art: 'owl' },
  { id: 'eclipse-dragon', name: 'Eclipse Dragon', suit: 'star', cost: 6, kind: 'creature', attack: 8, health: 7, rarity: 'legendary', ability: 'shield', text: 'Shield. It ate a small moon once.', art: 'dragon' },
  { id: 'starfall', name: 'Starfall', suit: 'star', cost: 3, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'spark', text: 'Deal 4 damage to a lane creature, or 3 to the Keeper.', art: 'meteor' },
  { id: 'wish-lantern', name: 'Wish Lantern', suit: 'star', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'common', ability: 'draw', text: 'Draw 2 cards. Make a wish first.', art: 'lantern' },
];

export const cardById = (id) => CARD_POOL.find((card) => card.id === id);

export const KEEPERS = [
  { name: 'Keeper Sable', title: 'Warden of the First Gate', life: 30, aggression: 0.35, blurb: 'Gentle, watchful, fond of turtles.' },
  { name: 'Keeper Brine', title: 'Warden of the Flooded Steps', life: 32, aggression: 0.45, blurb: 'Heals early, floods late.' },
  { name: 'Keeper Asha', title: 'Warden of the Ember Rows', life: 32, aggression: 0.6, blurb: 'Burns first, asks later.' },
  { name: 'Keeper Wren', title: 'Warden of the Thorn Maze', life: 34, aggression: 0.5, blurb: 'Walls of oak, teeth of briar.' },
  { name: 'Keeper Solace', title: 'Warden of the Star Court', life: 34, aggression: 0.65, blurb: 'Every lantern is a weapon.' },
  { name: 'Keeper Umbra', title: 'Warden of the Eclipse', life: 36, aggression: 0.75, blurb: 'The dragon answers to her.' },
  { name: 'Keeper Verdant', title: 'Warden of the Old Roots', life: 38, aggression: 0.7, blurb: 'The garden itself fights for him.' },
  { name: 'The Ninth Keeper', title: 'Warden of the Ninth Garden', life: 40, aggression: 0.85, blurb: 'Win, and the ninth lantern is yours.' },
];

export const RARITY_GEMS = { common: '#9fb4c7', rare: '#4da3ff', epic: '#b06ee8', legendary: '#ffb02e' };
