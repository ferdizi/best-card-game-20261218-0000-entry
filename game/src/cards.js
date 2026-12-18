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
// spark (chain damage on play), draw (draw on play), surge (extra energy),
// vengeance (death burns across), spores (death heals), drift (freeze on play),
// attune (surge on play), lifesteal (damage dealt heals your hero),
// thorns (attackers take 2 back), echo (attack rings again for 1),
// drain (spell steals life from a lane creature).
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

  // The Ninth Garden expansion: eight cards, four new keywords.
  // vengeance (death deals 2 across the lane), drift (freeze on play),
  // spores (death heals your hero), attune (surge on play), plus spells
  // that ward, snare, scorch every lane, or read the constellation.
  { id: 'cinder-phoenix', name: 'Cinder Phoenix', suit: 'ember', cost: 4, kind: 'creature', attack: 4, health: 3, rarity: 'epic', ability: 'vengeance', text: 'Vengeance: death deals 2 across.', art: 'phoenix' },
  { id: 'ember-sigil', name: 'Ember Sigil', suit: 'ember', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'scorch', text: 'Deal 1 to every Keeper creature. Surge +2.', art: 'flame-burst' },
  { id: 'moon-jelly', name: 'Moon Jelly', suit: 'tide', cost: 2, kind: 'creature', attack: 2, health: 4, rarity: 'rare', ability: 'drift', text: 'Drift. On play, freeze the creature opposite.', art: 'jelly' },
  { id: 'tidal-ward', name: 'Tidal Ward', suit: 'tide', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'common', ability: 'ward', text: 'Your creature in a lane gains Shield and heals 3.', art: 'well' },
  { id: 'sporecap', name: 'Sporecap', suit: 'thorn', cost: 2, kind: 'creature', attack: 2, health: 3, rarity: 'common', ability: 'spores', text: 'Spores. On death, heal your hero 3.', art: 'mushroom' },
  { id: 'root-snare', name: 'Root Snare', suit: 'thorn', cost: 2, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'snare', text: 'Freeze a Keeper creature and deal 1 to it.', art: 'vines' },
  { id: 'astral-squire', name: 'Astral Squire', suit: 'star', cost: 2, kind: 'creature', attack: 3, health: 2, rarity: 'rare', ability: 'attune', text: 'Attune. On play, surge +2.', art: 'squire' },
  { id: 'constellation', name: 'Star Chart', suit: 'star', cost: 4, kind: 'spell', attack: 0, health: 0, rarity: 'epic', ability: 'constellation', text: 'Draw 2, heal 2, surge +3. Read the sky.', art: 'meteor' },

  // The Lantern Deep expansion: six cards, three new combat keywords.
  // Lifesteal turns offence into sustain, Thorns punishes every attacker,
  // Echo makes one attack ring twice, and Drain steals life outright.
  { id: 'ember-bat', name: 'Ember Bat', suit: 'ember', cost: 2, kind: 'creature', attack: 3, health: 2, rarity: 'rare', ability: 'lifesteal', text: 'Lifesteal. Its bite mends you.', art: 'bat' },
  { id: 'cinder-golem', name: 'Cinder Golem', suit: 'ember', cost: 4, kind: 'creature', attack: 3, health: 6, rarity: 'epic', ability: 'thorns', text: 'Thorns 2. Attackers take 2 back.', art: 'golem' },
  { id: 'echo-dolphin', name: 'Echo Dolphin', suit: 'tide', cost: 3, kind: 'creature', attack: 3, health: 3, rarity: 'rare', ability: 'echo', text: 'Echo. Its attack rings again for 1.', art: 'dolphin' },
  { id: 'siphon-tide', name: 'Siphon Tide', suit: 'tide', cost: 3, kind: 'spell', attack: 0, health: 0, rarity: 'rare', ability: 'drain', text: 'Drain 3 from a lane creature. Heal 3.', art: 'wave' },
  { id: 'thorn-boar', name: 'Thorn Boar', suit: 'thorn', cost: 3, kind: 'creature', attack: 3, health: 5, rarity: 'rare', ability: 'thorns', text: 'Thorns 2. Charge it and bleed.', art: 'boar' },
  { id: 'void-lynx', name: 'Void Lynx', suit: 'star', cost: 4, kind: 'creature', attack: 5, health: 3, rarity: 'epic', ability: 'echo', text: 'Echo. It strikes, then its shadow does.', art: 'lynx' },
];

// Relics: before every duel (except the set Puzzle board) the Gardener
// chooses 1 of 3. Each passive is wired into real combat maths, so the
// pick changes how the whole duel is played, not just the score.
export const RELICS = [
  { id: 'ember-heart', name: 'Ember Heart', icon: '♥', text: 'Resonance grants +2 extra surge.', blurb: 'Still warm from the first altar.' },
  { id: 'moonwell-chalice', name: 'Moonwell Chalice', icon: '☾', text: 'Heal 2 at the start of your turn.', blurb: 'It refills itself by moonlight.' },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: '♛', text: 'Your creatures gain Thorns 1.', blurb: 'Every attacker pays a toll.' },
  { id: 'star-compass', name: 'Star Compass', icon: '✦', text: 'Start with surge 3 and draw 1 extra card.', blurb: 'It points at the ninth lantern.' },
  { id: 'lantern-of-echoes', name: 'Lantern of Echoes', icon: '◆', text: 'Combo Chain ×2 already lights surge +1.', blurb: 'Every play is heard twice.' },
  { id: 'gilded-seed', name: 'Gilded Seed', icon: '✿', text: 'Kills grant surge +2 instead of +1.', blurb: 'What falls feeds the garden.' },
];

export const relicById = (id) => RELICS.find((relic) => relic.id === id);

// Garden Quests: three side goals tracked live on the table beside the
// Surge meter. Finishing one pays score and surge, so a losing board
// still rewards clever lines of play.
export const GARDEN_QUESTS = [
  { id: 'resonate', label: 'Light a Resonance', goal: 1, stat: 'resonances' },
  { id: 'slay', label: 'Destroy 3 creatures', goal: 3, stat: 'kills' },
  { id: 'combo', label: 'Play 3 cards in a turn', goal: 3, stat: 'bestCombo' },
  { id: 'drain', label: 'Drain 6 life (Lifesteal)', goal: 6, stat: 'drained' },
  { id: 'nova', label: 'Unleash the Nova', goal: 1, stat: 'novas' },
];

// The eight ways into the garden, named once so the title screen, the
// help page and the README all describe the same game.
export const GAME_MODES = [
  { id: 'duel', name: 'Duel', blurb: 'Quick duel against the next Keeper' },
  { id: 'campaign', name: 'Campaign', blurb: 'Climb the ladder of 8 Keepers' },
  { id: 'daily', name: 'Daily Seed', blurb: 'Same garden for everyone today' },
  { id: 'endless', name: 'Endless Garden', blurb: 'Keepers return stronger every win' },
  { id: 'puzzle', name: 'Puzzle Duel', blurb: 'A set board: win in 3 turns' },
  { id: 'draft', name: 'Draft Pick', blurb: 'Choose 1 of 3 epics, then duel' },
  { id: 'gauntlet', name: 'Arena Gauntlet', blurb: 'Win-streak ladder, Keepers escalate' },
  { id: 'collection', name: 'Collection', blurb: 'The 40-card album' },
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
