// DOM rendering: card faces with original geometric SVG art, the three altar
// lanes, both hands, life/lantern/surge panels, and every full-screen view
// (title, help, collection album, victory, defeat).

import { CARD_POOL, GAME_MODES, GARDEN_QUESTS, KEEPERS, RARITY_GEMS, SUITS, cardById, relicById } from './cards.js';
import { effectiveAttack } from './combat.js';

export function suitIcon(suitId, size) {
  const suit = SUITS[suitId];
  const shapes = {
    flame: `<path d="M12 2 C15 7 19 9 19 14 a7 7 0 1 1 -14 0 C5 9 9 7 12 2 Z" fill="${suit.color}"/><path d="M12 9 c2 2.4 3.4 3.6 3.4 5.6 a3.4 3.4 0 1 1 -6.8 0 C8.6 12.6 10 11.4 12 9Z" fill="#ffd166"/>`,
    drop: `<path d="M12 2 C12 2 5 11 5 15 a7 7 0 0 0 14 0 C19 11 12 2 12 2Z" fill="${suit.color}"/><ellipse cx="9.4" cy="15.5" rx="2" ry="3" fill="#bfe0ff"/>`,
    leaf: `<path d="M20 4 C11 4 4.5 9 4.5 18.5 C13.5 18.5 20 13 20 4Z" fill="${suit.color}"/><path d="M5 19 C8 13 13 8.5 19 5" stroke="${suit.deep}" stroke-width="1.8" fill="none"/>`,
    diamond: `<path d="M12 2 L19 12 L12 22 L5 12 Z" fill="${suit.color}"/><path d="M12 6.5 L15.8 12 L12 17.5 L8.2 12Z" fill="#fff3c4"/>`,
  };
  return `<svg class="suit-icon" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" aria-hidden="true">${shapes[suit.shape]}</svg>`;
}

// Original geometric creature portraits: bold silhouettes per creature kind,
// tinted by suit so every card reads at thumbnail size.
export function creatureArt(card) {
  const suit = SUITS[card.suit];
  const main = suit.color;
  const deep = suit.deep;
  const soft = suit.soft;
  const eyes = '<circle cx="42" cy="46" r="4.5" fill="#1c1c28"/><circle cx="58" cy="46" r="4.5" fill="#1c1c28"/><circle cx="43.5" cy="44.5" r="1.5" fill="#fff"/><circle cx="59.5" cy="44.5" r="1.5" fill="#fff"/>';
  const bodies = {
    imp: `<path d="M28 30 L18 8 L40 22 Z" fill="${deep}"/><path d="M72 30 L82 8 L60 22 Z" fill="${deep}"/><circle cx="50" cy="50" r="27" fill="${main}"/><path d="M38 62 q12 10 24 0" stroke="#1c1c28" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M44 66 l3 7 l3-7Z" fill="#fff"/>`,
    fox: `<path d="M24 34 L16 6 L42 24Z" fill="${main}"/><path d="M76 34 L84 6 L58 24Z" fill="${main}"/><path d="M22 36 Q50 18 78 36 Q76 68 50 84 Q24 68 22 36Z" fill="${main}"/><path d="M34 62 Q50 54 66 62 Q60 78 50 84 Q40 78 34 62Z" fill="${soft}"/><circle cx="50" cy="66" r="4" fill="#1c1c28"/>`,
    moth: `<ellipse cx="26" cy="42" rx="20" ry="28" fill="${soft}" transform="rotate(-24 26 42)"/><ellipse cx="74" cy="42" rx="20" ry="28" fill="${soft}" transform="rotate(24 74 42)"/><circle cx="24" cy="36" r="6" fill="${main}"/><circle cx="76" cy="36" r="6" fill="${main}"/><ellipse cx="50" cy="54" rx="13" ry="26" fill="${deep}"/><path d="M44 30 q-8-14-16-16 M56 30 q8-14 16-16" stroke="${deep}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="52" r="9" fill="#ffd166"/>`,
    knight: `<path d="M28 84 L28 40 Q28 14 50 10 Q72 14 72 40 L72 84Z" fill="#8fa3b8"/><path d="M50 10 q4-10 14-10 q-2 10-10 12Z" fill="${main}"/><rect x="34" y="40" width="32" height="8" rx="4" fill="#1c1c28"/><rect x="46" y="54" width="8" height="18" rx="3" fill="${deep}"/><path d="M28 84 h44 l-6 8 H34Z" fill="${deep}"/>`,
    stag: `<path d="M34 34 q-16-6-18-24 M34 26 q-12 0-18-8 M66 34 q16-6 18-24 M66 26 q12 0 18-8" stroke="${deep}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 38 Q50 24 70 38 Q70 70 50 86 Q30 70 30 38Z" fill="${main}"/><ellipse cx="50" cy="72" rx="11" ry="9" fill="${soft}"/><circle cx="50" cy="68" r="4" fill="#1c1c28"/><circle cx="50" cy="30" r="7" fill="#ffd166"/>`,
    sprite: `<path d="M20 34 q-14 4-16 18 q14 2 22-8Z" fill="${soft}"/><path d="M80 34 q14 4 16 18 q-14 2-22-8Z" fill="${soft}"/><circle cx="50" cy="48" r="25" fill="${main}"/><path d="M30 34 q20-20 40 0 q-6-16-20-16 q-14 0-20 16Z" fill="${deep}"/><path d="M40 64 q10 7 20 0" stroke="#1c1c28" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    turtle: `<ellipse cx="50" cy="58" rx="34" ry="26" fill="${deep}"/><path d="M24 52 q26-18 52 0 q-26 12-52 0Z" fill="${main}"/><circle cx="50" cy="42" r="10" fill="${main}"/><circle cx="38" cy="62" r="7" fill="${soft}"/><circle cx="62" cy="62" r="7" fill="${soft}"/><circle cx="50" cy="74" r="6" fill="${soft}"/>`,
    heron: `<path d="M38 86 q-4-34 10-52" stroke="${main}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="54" cy="28" r="13" fill="${main}"/><path d="M64 26 L90 32 L64 38Z" fill="#ffd166"/><path d="M30 84 q22-16 44-4 q-10 12-26 12 q-12 0-18-8Z" fill="${deep}"/>`,
    leviathan: `<path d="M8 66 Q30 30 58 34 Q88 38 92 62 Q70 84 40 80 Q14 76 8 66Z" fill="${main}"/><path d="M84 48 q12-16 10-30 q-14 6-18 20Z" fill="${deep}"/><path d="M30 78 q6 8 14 2 M50 80 q6 8 14 2" stroke="${soft}" stroke-width="4" fill="none"/><circle cx="30" cy="52" r="5" fill="#1c1c28"/><path d="M14 64 q10 6 22 2" stroke="#1c1c28" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    sprout: `<path d="M50 44 q0-18-14-24 q2 16 14 24Z" fill="${main}"/><path d="M50 44 q0-20 16-26 q-2 18-16 26Z" fill="#57c46e"/><circle cx="50" cy="64" r="24" fill="${soft}"/><path d="M40 72 q10 7 20 0" stroke="#1c1c28" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="34" cy="66" r="4" fill="#ffb3ab"/><circle cx="66" cy="66" r="4" fill="#ffb3ab"/>`,
    wolf: `<path d="M24 36 L18 8 L42 24Z" fill="${deep}"/><path d="M76 36 L82 8 L58 24Z" fill="${deep}"/><path d="M20 38 Q50 20 80 38 Q78 66 58 80 L50 88 L42 80 Q22 66 20 38Z" fill="${main}"/><path d="M38 66 h24 l-12 16Z" fill="${soft}"/><circle cx="50" cy="72" r="4" fill="#1c1c28"/><path d="M28 50 l10 4 M72 50 l-10 4" stroke="${deep}" stroke-width="4" stroke-linecap="round"/>`,
    oak: `<path d="M42 92 L46 56 h8 L58 92Z" fill="#6b4a2b"/><circle cx="34" cy="40" r="20" fill="${main}"/><circle cx="66" cy="40" r="20" fill="${main}"/><circle cx="50" cy="26" r="22" fill="#57c46e"/><circle cx="42" cy="66" r="3.5" fill="#1c1c28"/><circle cx="58" cy="66" r="3.5" fill="#1c1c28"/><path d="M42 76 q8 5 16 0" stroke="#1c1c28" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="30" r="4" fill="#ffd166"/><circle cx="72" cy="26" r="4" fill="#ffd166"/>`,
    dancer: `<circle cx="50" cy="30" r="14" fill="#f2c49b"/><path d="M36 26 q14-18 28 0 q-4-14-14-14 q-10 0-14 14Z" fill="${deep}"/><path d="M50 44 L28 88 Q50 76 72 88Z" fill="${main}"/><path d="M38 52 q-16-4-22-16 M62 52 q16-4 22-16" stroke="#f2c49b" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="50" cy="58" r="6" fill="#ffd166"/>`,
    maw: `<circle cx="50" cy="52" r="34" fill="${deep}"/><path d="M22 46 Q50 30 78 46 Q74 76 50 80 Q26 76 22 46Z" fill="#3a1220"/><path d="M28 44 l6 12 l6-12 l6 12 l6-12 l6 12 l6-12" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M34 72 l5-9 l5 9 l5-9 l5 9" stroke="#fff" stroke-width="4" fill="none"/><circle cx="34" cy="26" r="5" fill="#ffd166"/><circle cx="66" cy="26" r="5" fill="#ffd166"/>`,
    bird: `<ellipse cx="50" cy="56" rx="24" ry="28" fill="${main}"/><circle cx="50" cy="32" r="16" fill="${main}"/><path d="M62 32 L82 38 L62 44Z" fill="#ff8c42"/><path d="M30 52 q-16 8-14 24 q14-2 20-14Z" fill="${deep}"/><path d="M50 78 l-6 12 M58 78 l2 12" stroke="#ff8c42" stroke-width="4" stroke-linecap="round"/><path d="M50 12 l3 7 l7 1 l-5 5 l1 7 l-6-4 l-6 4 l1-7 l-5-5 l7-1Z" fill="#fff3c4"/>`,
    cat: `<path d="M28 34 L22 10 L44 24Z" fill="${deep}"/><path d="M72 34 L78 10 L56 24Z" fill="${deep}"/><circle cx="50" cy="52" r="28" fill="${main}"/><path d="M18 58 h16 M20 68 l14-4 M82 58 H66 M80 68 l-14-4" stroke="${deep}" stroke-width="3" stroke-linecap="round"/><path d="M44 64 q6 5 12 0" stroke="#1c1c28" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M76 20 q14-8 18 4 q-10 6-18-4Z" fill="#fff3c4"/>`,
    owl: `<ellipse cx="50" cy="54" rx="30" ry="34" fill="${deep}"/><circle cx="38" cy="42" r="12" fill="${soft}"/><circle cx="62" cy="42" r="12" fill="${soft}"/><circle cx="38" cy="42" r="5" fill="#1c1c28"/><circle cx="62" cy="42" r="5" fill="#1c1c28"/><path d="M44 56 h12 l-6 8Z" fill="#ffd166"/><path d="M34 74 q16 8 32 0" stroke="${main}" stroke-width="5" fill="none"/><path d="M28 24 l8 8 M72 24 l-8 8" stroke="${main}" stroke-width="6" stroke-linecap="round"/>`,
    dragon: `<path d="M26 44 Q6 30 8 8 Q26 14 36 30Z" fill="${deep}"/><path d="M74 44 Q94 30 92 8 Q74 14 64 30Z" fill="${deep}"/><path d="M30 40 Q50 22 70 40 Q72 68 50 86 Q28 68 30 40Z" fill="${main}"/><path d="M38 30 l-6-16 M62 30 l6-16" stroke="${soft}" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="70" rx="12" ry="9" fill="${soft}"/><circle cx="45" cy="68" r="2.6" fill="#1c1c28"/><circle cx="55" cy="68" r="2.6" fill="#1c1c28"/><circle cx="50" cy="46" r="6" fill="#1c1c28"/>`,
    phoenix: `<path d="M50 84 q-4-26 0-44 q4 18 0 44Z" fill="#ffd166"/><path d="M48 58 Q16 52 8 18 Q34 24 46 44Z" fill="${main}"/><path d="M52 58 Q84 52 92 18 Q66 24 54 44Z" fill="${main}"/><path d="M38 78 q-12 10-22 10 q8-12 18-16Z" fill="${deep}"/><path d="M62 78 q12 10 22 10 q-8-12-18-16Z" fill="${deep}"/><circle cx="50" cy="34" r="13" fill="${main}"/><path d="M60 34 L78 40 L60 46Z" fill="#ffd166"/><path d="M42 22 q8-14 16 0 q-8-4-16 0Z" fill="#ffd166"/>`,
    jelly: `<path d="M22 52 a28 24 0 0 1 56 0 q-8 8-14 0 q-7 9-14 0 q-7 9-14 0 q-6 8-14 0Z" fill="${main}"/><path d="M32 58 q-4 14 2 24 M46 60 q-2 14 2 26 M60 60 q2 14-2 26 M72 56 q6 12 0 24" stroke="${deep}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="38" cy="40" r="4" fill="#fff"/><circle cx="62" cy="40" r="4" fill="#fff"/><circle cx="50" cy="30" r="6" fill="#fff3c4"/>`,
    mushroom: `<path d="M14 46 a36 26 0 0 1 72 0 q-36 10-72 0Z" fill="${main}"/><circle cx="34" cy="34" r="6" fill="${soft}"/><circle cx="58" cy="26" r="5" fill="${soft}"/><circle cx="70" cy="40" r="4" fill="${soft}"/><path d="M38 52 h24 l5 34 q-17 8-34 0Z" fill="#fff3c4"/><circle cx="44" cy="66" r="3.4" fill="#1c1c28"/><circle cx="58" cy="66" r="3.4" fill="#1c1c28"/><path d="M44 76 q7 5 14 0" stroke="#1c1c28" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    squire: `<circle cx="50" cy="34" r="17" fill="#f2c49b"/><path d="M31 32 a19 16 0 0 1 38 0 l0 8 h-38Z" fill="#8fa3b8"/><path d="M50 12 l4 9 l10 1 l-7 7 l2 10 l-9-6 l-9 6 l2-10 l-7-7 l10-1Z" fill="#ffd166"/><path d="M30 92 q4-34 20-38 q16 4 20 38Z" fill="${deep}"/><path d="M50 54 v38" stroke="#ffd166" stroke-width="5"/><circle cx="50" cy="66" r="7" fill="#fff3c4"/>`,
    bat: `<path d="M44 44 Q16 22 6 40 Q16 44 14 56 Q28 52 34 64 Q40 52 44 52Z" fill="${deep}"/><path d="M56 44 Q84 22 94 40 Q84 44 86 56 Q72 52 66 64 Q60 52 56 52Z" fill="${deep}"/><ellipse cx="50" cy="56" rx="17" ry="24" fill="${main}"/><path d="M38 36 L34 18 L48 30Z" fill="${main}"/><path d="M62 36 L66 18 L52 30Z" fill="${main}"/><circle cx="43" cy="48" r="4.2" fill="#1c1c28"/><circle cx="57" cy="48" r="4.2" fill="#1c1c28"/><circle cx="44.5" cy="46.5" r="1.4" fill="#fff"/><circle cx="58.5" cy="46.5" r="1.4" fill="#fff"/><path d="M42 64 l3 8 l3-8 M54 64 l3 8 l3-8" stroke="#fff" stroke-width="3.5" fill="none" stroke-linejoin="round"/><circle cx="50" cy="78" r="6" fill="#ffd166"/>`,
    golem: `<path d="M28 92 L24 48 Q24 28 42 24 L58 24 Q76 28 76 48 L72 92Z" fill="#8a5a44"/><path d="M24 52 L8 66 L20 78 L28 64Z" fill="#6b4230"/><path d="M76 52 L92 66 L80 78 L72 64Z" fill="#6b4230"/><path d="M38 24 q2-14 12-16 q10 2 12 16Z" fill="${main}"/><circle cx="41" cy="42" r="4.5" fill="#ffd166"/><circle cx="59" cy="42" r="4.5" fill="#ffd166"/><path d="M38 62 h24 M44 62 v10 M56 62 v10" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/><path d="M32 34 l8 8 M68 34 l-8 8" stroke="${deep}" stroke-width="4" stroke-linecap="round"/>`,
    dolphin: `<path d="M10 58 Q34 26 66 30 Q86 33 92 46 Q80 50 72 48 Q84 62 78 76 Q62 58 40 60 Q18 62 10 58Z" fill="${main}"/><path d="M44 34 Q50 16 64 12 Q62 28 54 36Z" fill="${deep}"/><path d="M14 58 Q4 48 6 34 Q18 40 22 52Z" fill="${deep}"/><ellipse cx="52" cy="52" rx="24" ry="9" fill="${soft}" transform="rotate(-8 52 52)"/><circle cx="76" cy="42" r="4" fill="#1c1c28"/><path d="M20 82 q10-8 20 0 q10 8 20 0 q10-8 20 0" stroke="${deep}" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="24" r="4" fill="#bfe0ff"/><circle cx="44" cy="16" r="3" fill="#bfe0ff"/>`,
    boar: `<ellipse cx="50" cy="58" rx="34" ry="27" fill="${main}"/><path d="M28 40 l-6-16 l16 8 M44 34 l-2-17 l13 11 M62 36 l6-15 l9 14" stroke="${deep}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="50" cy="66" rx="15" ry="11" fill="${soft}"/><circle cx="44" cy="66" r="3.2" fill="#1c1c28"/><circle cx="56" cy="66" r="3.2" fill="#1c1c28"/><path d="M30 72 q-10 2-13-8 M70 72 q10 2 13-8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="38" cy="50" r="4" fill="#1c1c28"/><circle cx="62" cy="50" r="4" fill="#1c1c28"/>`,
    lynx: `<path d="M26 36 L18 6 L40 24Z" fill="${deep}"/><path d="M74 36 L82 6 L60 24Z" fill="${deep}"/><path d="M18 6 l-3-4 M82 6 l3-4" stroke="#1c1c28" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="54" r="29" fill="${main}"/><path d="M28 66 q-12 8-8 20 M72 66 q12 8 8 20" stroke="${deep}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="70" rx="13" ry="10" fill="${soft}"/><path d="M45 66 h10 l-5 6Z" fill="#1c1c28"/><path d="M34 44 l9 4 M66 44 l-9 4" stroke="${deep}" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="52" r="4.2" fill="#1c1c28"/><circle cx="60" cy="52" r="4.2" fill="#1c1c28"/><circle cx="50" cy="30" r="5" fill="#fff3c4"/>`,
  };
  const spells = {
    'flame-burst': `<path d="M50 6 C60 24 78 34 78 56 a28 28 0 1 1 -56 0 C22 34 40 24 50 6Z" fill="${main}"/><path d="M50 34 c7 9 12 13 12 21 a12 12 0 1 1 -24 0 c0-8 5-12 12-21Z" fill="#ffd166"/>`,
    lance: `<path d="M20 84 L66 22 L58 14 L14 66Z" fill="#c8d6e5"/><path d="M66 22 L86 6 L78 32Z" fill="${main}"/><path d="M14 66 L8 90 L32 80Z" fill="${deep}"/><circle cx="72" cy="52" r="5" fill="#ffd166"/><circle cx="40" cy="30" r="4" fill="#ffd166"/>`,
    'frost-flower': `<g fill="#bfe0ff"><ellipse cx="50" cy="26" rx="11" ry="19"/><ellipse cx="50" cy="74" rx="11" ry="19"/><ellipse cx="26" cy="50" rx="19" ry="11"/><ellipse cx="74" cy="50" rx="19" ry="11"/></g><circle cx="50" cy="50" r="11" fill="${main}"/><path d="M50 8 v14 M50 78 v14 M8 50 h14 M78 50 h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    well: `<ellipse cx="50" cy="66" rx="34" ry="14" fill="${deep}"/><ellipse cx="50" cy="62" rx="28" ry="10" fill="${main}"/><path d="M24 62 v18 q26 12 52 0 V62" fill="#8fa3b8"/><circle cx="50" cy="34" r="17" fill="#fff3c4"/><circle cx="58" cy="28" r="14" fill="#274b73"/>`,
    vines: `<path d="M20 90 q6-40 28-52 q22-12 30-30" stroke="${main}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M34 58 q-16-2-22-16 q16 0 22 16Z" fill="#57c46e"/><path d="M62 34 q2-16 16-22 q0 16-16 22Z" fill="#57c46e"/><circle cx="50" cy="70" r="9" fill="#ffd166"/><circle cx="78" cy="62" r="6" fill="#ef476f"/>`,
    storm: `<path d="M24 58 a20 16 0 1 1 8-30 a24 18 0 0 1 38 6 a18 14 0 1 1 -6 24Z" fill="${deep}"/><path d="M34 66 l-6 14 M52 68 l-6 14 M70 66 l-6 14" stroke="${main}" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="88" r="4" fill="#ffd166"/><circle cx="64" cy="90" r="4" fill="#ffd166"/>`,
    meteor: `<circle cx="64" cy="62" r="20" fill="${main}"/><path d="M52 48 L14 14 M62 42 L30 8 M44 58 L8 34" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/><circle cx="58" cy="56" r="5" fill="${deep}"/><circle cx="72" cy="70" r="4" fill="${deep}"/>`,
    lantern: `<rect x="32" y="24" width="36" height="52" rx="16" fill="${main}"/><rect x="40" y="14" width="20" height="10" rx="4" fill="${deep}"/><rect x="40" y="76" width="20" height="10" rx="4" fill="${deep}"/><circle cx="50" cy="50" r="13" fill="#fff3c4"/><path d="M50 40 l3 7 l7 1 l-5 5 l1 7 l-6-4 l-6 4 l1-7 l-5-5 l7-1Z" fill="${deep}"/>`,
    wave: `<path d="M8 74 Q20 34 52 24 Q88 14 92 44 Q94 66 74 68 Q58 70 58 54 Q58 42 70 42" stroke="${main}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M14 86 q12-9 24 0 q12 9 24 0 q12-9 24 0" stroke="${deep}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="34" cy="30" r="5" fill="#bfe0ff"/><circle cx="52" cy="18" r="4" fill="#bfe0ff"/><circle cx="84" cy="26" r="4.5" fill="#fff"/><path d="M50 58 q6 8 0 13 q-6-5 0-13Z" fill="#ef476f"/>`,
  };
  const body = bodies[card.art] || spells[card.art] || bodies.sprout;
  const withEyes = bodies[card.art] && !['knight', 'turtle', 'heron', 'leviathan', 'oak', 'dancer', 'maw', 'owl', 'dragon', 'bird', 'phoenix', 'jelly', 'mushroom', 'squire', 'bat', 'golem', 'dolphin', 'boar', 'lynx'].includes(card.art) ? eyes : '';
  return `<svg class="card-art-svg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${soft}" opacity="0.55"/>${body}${withEyes}</svg>`;
}

export function portraitSvg(who, keeperIndex) {
  if (who === 'keeper') {
    const hoodColors = ['#4a3a6b', '#1d5f7a', '#8a3324', '#2e5d3a', '#7a5a08', '#2b2b4f', '#3d6b35', '#17172e'];
    const hood = hoodColors[(keeperIndex || 0) % hoodColors.length];
    return `<svg viewBox="0 0 100 100" class="portrait-svg"><circle cx="50" cy="50" r="48" fill="#241f3d"/><path d="M18 96 Q20 34 50 14 Q80 34 82 96Z" fill="${hood}"/><ellipse cx="50" cy="52" rx="21" ry="25" fill="#f2c49b"/><circle cx="42" cy="50" r="3.4" fill="#1c1c28"/><circle cx="58" cy="50" r="3.4" fill="#1c1c28"/><path d="M42 66 q8 6 16 0" stroke="#1c1c28" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="20" r="7" fill="#ffd166"/><path d="M30 96 q20-12 40 0" stroke="#ffd166" stroke-width="4" fill="none"/></svg>`;
  }
  return `<svg viewBox="0 0 100 100" class="portrait-svg"><circle cx="50" cy="50" r="48" fill="#173d2a"/><ellipse cx="50" cy="56" rx="22" ry="24" fill="#f2c49b"/><ellipse cx="50" cy="34" rx="34" ry="10" fill="#d9a521"/><path d="M32 34 q4-20 18-20 q14 0 18 20Z" fill="#e8b93c"/><circle cx="42" cy="56" r="3.4" fill="#1c1c28"/><circle cx="58" cy="56" r="3.4" fill="#1c1c28"/><path d="M42 70 q8 6 16 0" stroke="#1c1c28" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 96 q26-14 52 0 l0 4 H24Z" fill="#3d9e57"/><circle cx="78" cy="78" r="9" fill="#ffd166"/><rect x="74" y="64" width="8" height="6" rx="2" fill="#7a5a08"/></svg>`;
}

function costPips(card) {
  let pips = '';
  for (let i = 0; i < card.cost; i += 1) pips += '<span class="cost-pip"></span>';
  return `<div class="cost-badge"><span class="cost-number">${card.cost}</span><span class="cost-pips">${pips}</span></div>`;
}

export function handCardHtml(card, options) {
  const opts = options || {};
  const suit = SUITS[card.suit];
  const stats = card.kind === 'creature'
    ? `<span class="stat-badge attack-badge" title="Attack">⚔ ${card.attack}</span><span class="stat-badge health-badge" title="Health">♥ ${card.health}</span>`
    : '<span class="stat-badge spell-badge">SPELL</span>';
  return `<button class="hand-card suit-${card.suit} ${opts.selected ? 'selected' : ''} ${opts.affordable ? '' : 'unaffordable'}"
      data-hand-index="${opts.index}" style="--suit:${suit.color};--suit-deep:${suit.deep};--suit-soft:${suit.soft};--fan:${opts.fan || 0}deg"
      title="${card.name} — ${card.text}">
    ${costPips(card)}
    <span class="rarity-gem" style="background:${RARITY_GEMS[card.rarity]}" title="${card.rarity}"></span>
    <span class="card-name">${card.name}</span>
    <span class="card-suit-line">${suitIcon(card.suit, 17)} ${suit.name} ${card.kind}</span>
    <span class="card-art">${creatureArt(card)}</span>
    <span class="card-text">${card.text}</span>
    <span class="card-stats">${stats}</span>
    <span class="card-key">${(opts.index || 0) + 1}</span>
  </button>`;
}

export function laneCreatureHtml(state, lane, who) {
  const creature = who === 'player' ? lane.player : lane.keeper;
  if (!creature) {
    return `<div class="lane-slot empty-slot ${who}-slot" data-lane="${lane.index}" data-side="${who}">
      <span class="empty-slot-icon">${suitIcon(lane.suit, 30)}</span>
      <span class="empty-slot-text">${who === 'player' ? 'Play a creature here' : 'No Keeper creature'}</span>
    </div>`;
  }
  const card = cardById(creature.cardId);
  const suit = SUITS[card.suit];
  const hurt = creature.health < creature.maxHealth;
  const badges = [
    creature.shieldUp ? '<span class="mini-badge shield-badge">SHIELD</span>' : '',
    creature.frozen ? '<span class="mini-badge frozen-badge">FROZEN</span>' : '',
    card.ability === 'guard' ? '<span class="mini-badge guard-badge">GUARD</span>' : '',
    card.ability === 'pierce' ? '<span class="mini-badge pierce-badge">PIERCE</span>' : '',
    card.ability === 'vengeance' ? '<span class="mini-badge pierce-badge">VENGEANCE</span>' : '',
    card.ability === 'spores' ? '<span class="mini-badge guard-badge">SPORES</span>' : '',
    card.ability === 'drift' ? '<span class="mini-badge frozen-badge">DRIFT</span>' : '',
    card.ability === 'attune' ? '<span class="mini-badge new-badge">ATTUNE</span>' : '',
    card.ability === 'lifesteal' ? '<span class="mini-badge lifesteal-badge">♥ LIFESTEAL</span>' : '',
    card.ability === 'thorns' ? '<span class="mini-badge thorns-badge">✿ THORNS 2</span>' : '',
    card.ability === 'echo' ? '<span class="mini-badge echo-badge">≋ ECHO</span>' : '',
    who === 'player' && state.relic === 'thorn-crown' && card.ability !== 'thorns' ? '<span class="mini-badge thorns-badge">✿ THORNS 1</span>' : '',
    creature.justPlayed ? '<span class="mini-badge new-badge">NEW</span>' : '',
  ].join('');
  return `<div class="lane-slot creature-slot ${who}-slot suit-${card.suit}" data-lane="${lane.index}" data-side="${who}"
      style="--suit:${suit.color};--suit-deep:${suit.deep};--suit-soft:${suit.soft}" title="${card.name} — ${card.text}">
    <span class="creature-cost">${card.cost}</span>
    <span class="creature-name">${suitIcon(card.suit, 16)} ${card.name}</span>
    <span class="creature-art">${creatureArt(card)}</span>
    <span class="creature-badges">${badges}</span>
    <span class="creature-stats">
      <span class="stat-badge attack-badge">⚔ ${effectiveAttack(lane, creature)}</span>
      <span class="stat-badge health-badge ${hurt ? 'hurt' : ''}">♥ ${creature.health}/${creature.maxHealth}</span>
    </span>
  </div>`;
}

export function renderTable(state, progress) {
  const $ = (id) => document.getElementById(id);
  $('keeper-name').textContent = state.keeper.name;
  $('keeper-portrait').innerHTML = portraitSvg('keeper', state.keeperIndex);
  $('player-portrait').innerHTML = portraitSvg('player');
  $('brand-mark').innerHTML = suitIcon('star', 34);
  $('keeper-life').textContent = Math.max(0, state.keeperSide.life);
  $('player-life').textContent = Math.max(0, state.player.life);
  $('keeper-life-max').textContent = `/ ${state.keeperSide.maxLife}`;
  $('player-life-max').textContent = `/ ${state.player.maxLife}`;
  $('keeper-blurb').textContent = state.enraged
    ? '⚠ ENRAGED · +1 ATK'
    : state.keeper.title;
  $('keeper-blurb').title = state.keeper.blurb;
  $('keeper-blurb').classList.toggle('enraged-line', Boolean(state.enraged));
  $('player-meta').textContent = `♛ ${progress.crowns} · streak ${progress.streak} · album ${progress.unlocked}/${CARD_POOL.length}`;
  const heldRelic = state.relic ? relicById(state.relic) : null;
  $('relic-line').innerHTML = heldRelic
    ? `<span class="relic-icon">${heldRelic.icon}</span> RELIC <strong>${heldRelic.name}</strong><br><span class="relic-text">${heldRelic.text}</span>`
    : '<span class="relic-icon">◆</span> RELIC <strong>none yet</strong><br><span class="relic-text">Choose 1 of 3 before each duel.</span>';
  $('keeper-life-fill').style.width = `${Math.max(0, (state.keeperSide.life / state.keeperSide.maxLife) * 100)}%`;
  $('player-life-fill').style.width = `${Math.max(0, (state.player.life / state.player.maxLife) * 100)}%`;
  $('turn-value').textContent = state.turn;
  $('crown-value').textContent = progress.crowns;
  $('streak-value').textContent = progress.streak;
  $('score-value').textContent = state.score;
  $('intent-text').textContent = state.intent;
  $('keeper-hand-count').textContent = `(${state.keeperSide.hand.length} cards)`;
  $('keeper-deck-count').textContent = state.keeperSide.deck.length;
  $('keeper-discard-count').textContent = state.keeperSide.discard.length;
  $('player-deck-count').textContent = state.player.deck.length;
  $('player-discard-count').textContent = state.player.discard.length;
  $('lantern-value').textContent = `${state.player.lanterns}/${state.player.maxLanterns}`;
  $('lantern-pips').innerHTML = Array.from({ length: state.player.maxLanterns }, (_, i) =>
    `<span class="lantern-pip ${i < state.player.lanterns ? 'lit' : 'spent'}"></span>`).join('');
  $('surge-value').textContent = `${state.surge}/10`;
  $('surge-fill').style.width = `${state.surge * 10}%`;
  const ultimate = $('ultimate-button');
  ultimate.disabled = state.surge < 10 || state.phase !== 'player';
  ultimate.classList.toggle('ready', state.surge >= 10 && state.phase === 'player');
  $('end-turn-button').disabled = state.phase !== 'player';
  $('end-turn-button').textContent = state.phase === 'keeper' ? 'KEEPER PLAYS…' : 'END TURN ▸';

  const resonanceCounts = {};
  for (const suit of state.suitsPlayedThisTurn) resonanceCounts[suit] = (resonanceCounts[suit] || 0) + 1;
  $('resonance-text').innerHTML = state.resonanceFired
    ? '<strong>Resonance lit!</strong> Surge +3.'
    : '<strong>2 cards, one suit:</strong> bonus + surge +3.';
  $('resonance-pips').innerHTML = Object.keys(SUITS).map((suitId) =>
    `<span class="resonance-pip ${resonanceCounts[suitId] ? 'active' : ''}" title="${SUITS[suitId].name}">${suitIcon(suitId, 20)}<b>${resonanceCounts[suitId] || 0}/2</b></span>`).join('');

  $('keeper-hand').innerHTML = state.keeperSide.hand.map((_, i) =>
    `<div class="card-back" style="--fan:${(i - (state.keeperSide.hand.length - 1) / 2) * 5}deg"><span class="card-back-moon"></span><span class="card-back-star">✦</span></div>`).join('');

  const selectedCard = state.selectedHandIndex >= 0 ? cardById(state.player.hand[state.selectedHandIndex]) : null;
  $('lanes').innerHTML = state.lanes.map((lane) => {
    const suit = SUITS[lane.suit];
    const targeted = selectedCard && state.phase === 'player';
    return `<div class="lane ${targeted ? 'targetable' : ''} ${state.focusedLane === lane.index && targeted ? 'focused' : ''}" data-lane="${lane.index}" style="--suit:${suit.color};--suit-deep:${suit.deep}">
      ${laneCreatureHtml(state, lane, 'keeper')}
      <div class="altar-bar">${suitIcon(lane.suit, 20)}<span class="altar-name">${suit.altar}</span><span class="altar-bonus">${suit.altarBonus}</span></div>
      ${laneCreatureHtml(state, lane, 'player')}
    </div>`;
  }).join('');

  const handCount = state.player.hand.length;
  $('player-hand').innerHTML = state.player.hand.map((cardId, index) => handCardHtml(cardById(cardId), {
    index,
    selected: index === state.selectedHandIndex,
    affordable: cardById(cardId).cost <= state.player.lanterns && state.phase === 'player',
    fan: (index - (handCount - 1) / 2) * 0.55,
  })).join('') || '<div class="empty-hand">Your hand is empty. End the turn to draw.</div>';

  $('combo-line').textContent = state.combo >= 3
    ? `COMBO CHAIN ×${state.combo} — lit!`
    : `COMBO ×${state.combo} — 3rd card: +2 surge`;
  $('combo-line').classList.toggle('combo-lit', state.combo >= 2);
  $('quest-list').innerHTML = GARDEN_QUESTS.map((quest) => {
    const done = Math.min(state.stats[quest.stat], quest.goal);
    const finished = done >= quest.goal;
    return `<div class="quest-row ${finished ? 'quest-done' : ''}">
      <span class="quest-check">${finished ? '✓' : '○'}</span>
      <span class="quest-label">${quest.label}</span>
      <span class="quest-progress">${done}/${quest.goal}</span>
    </div>`;
  }).join('');
  $('battle-log').innerHTML = state.log.slice(-1).map((line) => `<div class="log-line">${line}</div>`).join('');
  $('battle-log').scrollTop = $('battle-log').scrollHeight;
}

export function titleScreenHtml(progress) {
  const campaignPips = KEEPERS.map((keeper, i) =>
    `<span class="campaign-pip ${i < progress.campaign ? 'cleared' : ''} ${i === progress.campaign ? 'current' : ''}" title="${keeper.name}">${i + 1}</span>`).join('');
  const showcase = ['eclipse-dragon', 'ember-bat', 'thorn-boar', 'void-lynx'].map((id, i) =>
    handCardHtml(cardById(id), { index: i, affordable: true, fan: (i - 1.5) * 6 })).join('');
  return `<div class="screen title-screen">
    <div class="title-lanterns" aria-hidden="true">${'<span class="hanging-lantern"></span>'.repeat(9)}</div>
    <div class="title-logo">${suitIcon('star', 54)}<h1>MOONPETAL<br>DUEL</h1>${suitIcon('ember', 54)}</div>
    <p class="title-tagline">Lanterns of the Ninth Garden — a lane card duel against the eight Keepers.<br>
    40 cards, 4 suits, Relics, Lifesteal, Thorns, Echo, Resonance and the Ninth Lantern Nova.</p>
    <div class="title-showcase">${showcase}</div>
    <div class="title-modes">
      <button class="mode-button primary-mode" data-action="duel">⚔ DUEL<small>Quick duel vs ${KEEPERS[Math.min(progress.campaign, 7)].name}</small></button>
      <button class="mode-button" data-action="campaign">♛ CAMPAIGN<small>Climb the ladder of 8 Keepers</small></button>
      <button class="mode-button" data-action="daily">☾ DAILY SEED<small>Same garden for everyone today</small></button>
      <button class="mode-button" data-action="endless">∞ ENDLESS<small>Keepers return stronger each win</small></button>
      <button class="mode-button" data-action="puzzle">✦ PUZZLE DUEL<small>A set board: win in 3 turns</small></button>
      <button class="mode-button" data-action="draft">◆ DRAFT PICK<small>Choose 1 of 3 epics, then duel</small></button>
      <button class="mode-button gauntlet-mode" data-action="gauntlet">⚑ ARENA GAUNTLET<small>Win-streak ladder · best ${progress.gauntletBest || 0} · Keepers escalate</small></button>
      <button class="mode-button" data-action="collection">▦ COLLECTION<small>${progress.unlocked}/${CARD_POOL.length} cards in your album</small></button>
      <button class="mode-button" data-action="help">? HOW TO PLAY<small>Rules and keyboard controls</small></button>
    </div>
    <div class="title-modes-note">${GAME_MODES.length} game modes · choose 1 of 3 Relics before every duel · full 40-card pool</div>
    <div class="title-progress">
      <span>CAMPAIGN</span><span class="campaign-pips">${campaignPips}</span>
      <span class="title-stat">♛ ${progress.crowns} crowns</span>
      <span class="title-stat">Best streak ${progress.bestStreak}</span>
      <span class="title-stat">${progress.wins} duels won</span>
    </div>
  </div>`;
}

export function helpScreenHtml() {
  return `<div class="screen panel-screen">
    <h2>How to Play</h2>
    <div class="help-columns">
      <div>
        <h3>The duel</h3>
        <p>You and the Keeper each guard <strong>30 life</strong> across <strong>three altar lanes</strong>. Reduce the Keeper to 0 before your own lanterns go out.</p>
        <p>Each turn your <strong>lanterns</strong> grow by 1 (up to 8) and refill. Cards cost lanterns. Click a card, then a glowing lane.</p>
        <p>Creatures attack at the end of your turn: they fight the creature opposite them, or strike the hero if the lane is open. New creatures wait one turn.</p>
        <h3>Altars</h3>
        <p>${suitIcon('ember', 18)} <strong>Ember Altar</strong> +1 attack · ${suitIcon('tide', 18)} <strong>Tide Altar</strong> +2 health · ${suitIcon('thorn', 18)} <strong>Thorn Altar</strong> heals 1 a turn.</p>
      </div>
      <div>
        <h3>Combos</h3>
        <p><strong>Resonance:</strong> play 2 cards of one suit in a turn for a bonus and surge +3.</p>
        <p><strong>Lantern Surge:</strong> combos and kills fill the meter. At 10, unleash the <strong>Ninth Lantern Nova</strong> for 3 damage to every Keeper creature.</p>
        <p><strong>Read the intent:</strong> the banner names the Keeper's likely play, so block that lane or freeze that threat.</p>
        <p><strong>Combo Chain:</strong> a 3rd card in one turn lights surge +2. <strong>Garden Quests</strong> on the right rail track five side goals live.</p>
        <p><strong>Relics:</strong> choose 1 of 3 before every duel. Ember Heart, Moonwell Chalice, Thorn Crown, Star Compass, Lantern of Echoes and Gilded Seed each bend a real rule.</p>
        <p><strong>Boss Phase:</strong> at half life the Keeper <strong>enrages</strong> — every Keeper creature gains +1 attack. Finish fast, or freeze the board.</p>
        <h3>Keywords</h3>
        <p>Shield blocks a hit · Pierce spills excess · Guard must be fought first · Bloom heals · Spark zaps · Freeze skips an attack · Vengeance burns on death · Spores heal on death · Drift freezes on play · Attune charges Surge · <strong>Lifesteal</strong> mends you as it bites · <strong>Thorns 2</strong> punishes attackers · <strong>Echo</strong> rings again for 1 · <strong>Drain</strong> steals life.</p>
        <h3>Modes</h3>
        <p>Duel, Campaign, Daily Seed, Endless, Puzzle Duel, Draft Pick and <strong>Arena Gauntlet</strong>: a win-streak ladder where each Keeper returns with +3 life. One loss ends the run.</p>
      </div>
    </div>
    <div class="key-grid">
      <span><b>1–7</b> select card</span><span><b>← →</b> choose lane</span><span><b>Enter</b> play</span>
      <span><b>E</b> end turn</span><span><b>H</b> help</span><span><b>M</b> mute</span><span><b>Esc</b> cancel</span>
    </div>
    <button class="mode-button primary-mode" data-action="close-overlay">BACK TO THE GARDEN</button>
  </div>`;
}

// Draft Pick: three epic-or-better cards face up. Clicking one puts it
// straight into your opening hand for the duel that follows.
export function draftScreenHtml(cardIds) {
  const picks = cardIds.map((id, i) =>
    `<div class="draft-pick" data-draft="${id}">${handCardHtml(cardById(id), { index: i, affordable: true, fan: (i - 1) * 4 })}</div>`).join('');
  return `<div class="screen panel-screen draft-screen">
    <h2>DRAFT PICK</h2>
    <p class="end-line">The garden offers three epics. Choose one — it joins your opening hand.</p>
    <div class="draft-row">${picks}</div>
    <button class="mode-button" data-action="title">BACK TO TITLE</button>
  </div>`;
}

// Relic choice: three passives face up before the duel. The pick is
// shown on the Gardener panel all duel and wired into combat maths.
export function relicScreenHtml(relics, contextLine) {
  const picks = relics.map((relic) => `<button class="relic-pick" data-relic="${relic.id}">
      <span class="relic-pick-icon">${relic.icon}</span>
      <span class="relic-pick-name">${relic.name}</span>
      <span class="relic-pick-text">${relic.text}</span>
      <span class="relic-pick-blurb">${relic.blurb}</span>
    </button>`).join('');
  return `<div class="screen panel-screen relic-screen">
    <h2>CHOOSE A RELIC</h2>
    <p class="end-line">${contextLine || 'The garden offers three relics. One will bend the rules of this duel.'}</p>
    <div class="relic-row">${picks}</div>
    <button class="mode-button" data-action="title">BACK TO TITLE</button>
  </div>`;
}

export function questSummaryHtml(state) {
  const rows = GARDEN_QUESTS.map((quest) => {
    const done = Math.min(state.stats[quest.stat], quest.goal);
    return `<span class="quest-chip ${done >= quest.goal ? 'quest-done' : ''}">${done >= quest.goal ? '✓' : '○'} ${quest.label} ${done}/${quest.goal}</span>`;
  }).join('');
  return `<div class="quest-summary">${rows}</div>`;
}

export function collectionScreenHtml(progress) {
  const cards = CARD_POOL.map((card, i) => {
    const locked = i >= progress.unlocked;
    return `<div class="album-card ${locked ? 'locked' : ''}">${handCardHtml(card, { index: i, affordable: !locked, fan: 0 })}${locked ? '<span class="locked-tag">LOCKED — win duels</span>' : ''}</div>`;
  }).join('');
  return `<div class="screen panel-screen collection-screen">
    <h2>Collection Album <span class="album-count">${progress.unlocked}/${CARD_POOL.length} unlocked</span></h2>
    <p class="album-note">Four suits, told apart by colour and shape: ${suitIcon('ember', 18)} Ember flame · ${suitIcon('tide', 18)} Tide drop · ${suitIcon('thorn', 18)} Thorn leaf · ${suitIcon('star', 18)} Star diamond. Win duels to unlock the rest.</p>
    <div class="album-grid">${cards}</div>
    <button class="mode-button primary-mode" data-action="close-overlay">BACK</button>
  </div>`;
}

export function endScreenHtml(state, progress, won, rewards) {
  const campaignPips = KEEPERS.map((keeper, i) =>
    `<span class="campaign-pip ${i < progress.campaign ? 'cleared' : ''} ${i === progress.campaign ? 'current' : ''}" title="${keeper.name}">${i + 1}</span>`).join('');
  if (won) {
    return `<div class="screen panel-screen end-screen win-screen">
      <div class="end-badge">♛</div>
      <h2>VICTORY</h2>
      <p class="end-line">${state.keeper.name} bows and relights your lanterns. The ${state.keeper.title.replace('Warden of the ', '')} is yours.</p>
      <div class="reward-row">
        <div class="reward-box"><span class="reward-value">+${rewards.crowns}</span><span class="reward-label">CROWNS ♛</span></div>
        <div class="reward-box"><span class="reward-value">${state.score}</span><span class="reward-label">SCORE</span></div>
        <div class="reward-box"><span class="reward-value">${state.turn}</span><span class="reward-label">TURNS</span></div>
        <div class="reward-box"><span class="reward-value">${Math.max(0, state.player.life)}</span><span class="reward-label">LIFE LEFT</span></div>
      </div>
      <p class="unlock-line">${rewards.unlockedName ? `New card unlocked: <strong>${rewards.unlockedName}</strong> — find it in your album.` : 'Your album is complete. Every petal accounted for.'}</p>
      ${questSummaryHtml(state)}
      <div class="title-progress"><span>CAMPAIGN</span><span class="campaign-pips">${campaignPips}</span><span class="title-stat">Streak ${progress.streak}</span></div>
      <div class="end-buttons">
        <button class="mode-button primary-mode" data-action="next-keeper">NEXT KEEPER ▸</button>
        <button class="mode-button" data-action="duel">PLAY AGAIN</button>
        <button class="mode-button" data-action="title">TITLE</button>
      </div>
    </div>`;
  }
  return `<div class="screen panel-screen end-screen loss-screen">
    <div class="end-badge loss-badge">☾</div>
    <h2>THE LANTERNS DIM</h2>
    <p class="end-line">${state.keeper.name} wins this time. ${rewards.cause}</p>
    <div class="reward-row">
      <div class="reward-box"><span class="reward-value">${state.score}</span><span class="reward-label">SCORE</span></div>
      <div class="reward-box"><span class="reward-value">${state.turn}</span><span class="reward-label">TURNS SURVIVED</span></div>
      <div class="reward-box"><span class="reward-value">${Math.max(0, state.keeperSide.life)}</span><span class="reward-label">KEEPER LIFE LEFT</span></div>
    </div>
    <p class="unlock-line"><strong>Gardener's tip:</strong> ${rewards.tip}</p>
    ${questSummaryHtml(state)}
    <div class="title-progress"><span>CAMPAIGN</span><span class="campaign-pips">${campaignPips}</span><span class="title-stat">♛ ${progress.crowns} crowns kept</span></div>
    <div class="end-buttons">
      <button class="mode-button primary-mode" data-action="duel">REMATCH</button>
      <button class="mode-button" data-action="collection">CHANGE DECK (ALBUM)</button>
      <button class="mode-button" data-action="title">TITLE</button>
    </div>
  </div>`;
}
