// puzzles.js — pure logic of NIGHT BLOOM, the glasshouse escape room.
// No drawing, no DOM: every rule lives here so tests/chain.test.mjs can
// solve the whole room in Node, in order, and prove wrong order is refused.
//
// Chain (14 items, 26 hotspots, 9 plain-sight clues, 3 locks, 2 endings):
//   pruning shears -> vine-sealed terracotta pot -> brass seed key
//     -> LOCK I seed cabinet (gardener's note, moonflower seeds,
//        clay pot, empty watering can)
//   note + 4 specimen cards (water drops, in BED order)
//     -> LOCK II keypad irrigation safe (pollen brush, iron crank,
//        glass vial of plant feed)
//   plant the seeds -> fill the can at the tap -> WATER before FEED
//     (the poster warns you) -> the night bloom opens
//   pollinate the bloom with the brush -> its petals show BEE · DROP · BLOOM
//   iron crank + 3 bloom dials (the vine only loosens once pollinated)
//     -> LOCK III -> the glasshouse door
//   Optional: 3 glass bees hidden in the leaves -> QUEEN BEE ending.

// Four specimen cards pinned left to right. Each shows a plant, how many
// water drops it takes, and its bed number. The safe code is the drops
// read in BED order (1,2,3,4) — not left to right. Hidden in plain sight.
export const SPECIMEN_CARDS = [
  { plant: 'ORCHID', drops: '7', bed: 3 },
  { plant: 'FERN', drops: '2', bed: 1 },
  { plant: 'VENUS', drops: '4', bed: 2 },
  { plant: 'CACTUS', drops: '9', bed: 4 },
];

export function deriveKeypadCode(cards = SPECIMEN_CARDS) {
  return [...cards].sort((a, b) => a.bed - b.bed).map((c) => c.drops).join('');
}
export const KEYPAD_CODE = deriveKeypadCode(); // FERN 2 · VENUS 4 · ORCHID 7 · CACTUS 9
export function solveKeypadCode(entered) { return entered === KEYPAD_CODE; }

// Eight engraved symbols on each bloom dial; state is rotation step 0..7.
export const DIAL_SYMBOLS = ['bee', 'drop', 'bloom', 'leaf', 'sun', 'rain', 'root', 'thorn'];
export const DIAL_SOLUTION = ['bee', 'drop', 'bloom']; // what the pollinated petals show
export const DIAL_STEP_DEGREES = 45;
export function dialSymbolAt(step) { return DIAL_SYMBOLS[((step % 8) + 8) % 8]; }
export function turnDialStep(step, direction = 1) { return (((step + direction) % 8) + 8) % 8; }
export function dialsSolved(steps) {
  return steps.length === 3 && steps.every((s, i) => dialSymbolAt(s) === DIAL_SOLUTION[i]);
}

// Nine clues hidden in plain sight. Each is a real hotspot in the room;
// main.js reads its text aloud when clicked, so the count is never a lie.
export const PLAIN_SIGHT_CLUES = [
  { id: 'specimen-cards', text: 'ORCHID 7 drops bed 3 · FERN 2 bed 1 · VENUS 4 bed 2 · CACTUS 9 bed 4. In bed order…' },
  { id: 'poster', text: '“WATER BEFORE FEED — or the bloom bites. She is always hungry.”' },
  { id: 'germination-trays', text: 'Tray labels, in a careful hand: 1 PLANT · 2 WATER · 3 FEED · 4 POLLINATE.' },
  { id: 'thermometer', text: 'The thermometer holds at 21°. “Moonflowers open warm, or not at all.”' },
  { id: 'rain-gauge', text: 'Rain gauge, last night: 4 measures. Someone chalked a bee beside the line.' },
  { id: 'terrarium', text: 'Terrarium label: “GLASS BEES — three, do not tap. They know the way out.”' },
  { id: 'flytrap', text: 'The venus flytrap counts your fingers. A sign: “She snaps on three.”' },
  { id: 'moonflower-vine', text: 'A tag wired to the vine: “Pollinate her, then read the petals. Never guess.”' },
  { id: 'soil-sacks', text: 'Soil sack stamp: “MOONFLOWER — one night only. Plant, water, feed, pollinate.”' },
];
export function clueText(id) {
  const clue = PLAIN_SIGHT_CLUES.find((c) => c.id === id);
  return clue ? clue.text : '';
}

export const NOTE_TEXT = [
  '“If the glass is sweating,',
  'I am still in here.',
  'Safe code: the specimen',
  'cards — water drops, in',
  'BED order. One, two, three,',
  'four. Then plant the moon-',
  'flower. WATER before FEED.',
  'Pollinate her open, and',
  'read the petals.” — M.',
];
export const BLOOM_TEXT = [
  'Pollen dusts the petals,',
  'and the pattern wakes:',
  'a BEE with glass wings,',
  'one DROP of nectar, and',
  'the BLOOM itself, open',
  'like an eye.',
  '',
  'BEE · DROP · BLOOM',
  '— in that order, the',
  'bloom dials will turn.',
];

export const STAGE_HINTS = [
  'The potting bench holds pruning shears. In a glasshouse, shears open more than stems.',
  'That terracotta pot is sealed by a living vine. Cut it with the shears.',
  'Take what the pot was hiding under the vine.',
  'A brass seed key wants the seed cabinet — LOCK I.',
  'Read the gardener’s note. Then study the four specimen cards.',
  'Water drops, in BED order. One, two, three, four.',
  'The safe held a pollen brush and feed. First: seeds into the clay pot, on the grow bench.',
  'Fill the watering can at the tap. The poster is strict: WATER before FEED.',
  'Water the planted pot on the grow bench.',
  'Now feed her. Watch what one night can do.',
  'The bloom is open. Pollinate her with the brush — then read the petals.',
  'Fit the iron crank. The vine has loosened: bee, drop, bloom.',
  'Bee, drop, bloom. Turn each dial until its symbol meets the marker.',
];

export const ITEM_NAMES = {
  shears: 'Pruning Shears',
  'seed-key': 'Brass Seed Key',
  note: 'Gardener’s Note',
  'moonflower-seeds': 'Seed Packet',
  'clay-pot': 'Clay Pot',
  'watering-can': 'Watering Can',
  'filled-can': 'Full Watering Can',
  'pollen-brush': 'Pollen Brush',
  'iron-crank': 'Iron Crank',
  'plant-feed': 'Plant Feed',
  'planted-pot': 'Planted Pot',
  'watered-sprout': 'Watered Sprout',
  'night-bloom': 'Night Bloom',
  'pollinated-bloom': 'Pollinated Bloom',
};
export const ITEM_IDS = Object.keys(ITEM_NAMES); // 14 items
export const BEE_IDS = ['bee-window', 'bee-grow', 'bee-terrarium']; // 3 hidden glass bees

export function freshState() {
  return {
    hasShears: false, vineCut: false, hasSeedKey: false,
    lock1: false, hasNote: false, hasSeeds: false, hasClayPot: false, hasCan: false,
    canFilled: false,
    lock2: false, hasBrush: false, hasCrank: false, hasFeed: false,
    planted: false, watered: false, bloomed: false, pollinated: false,
    crankFitted: false, lock3: false, escaped: false,
    bees: [], dialSteps: [3, 5, 7], // leaf / rain / thorn — none right yet
    keypadEntry: '', inventory: [], selectedItem: null,
    clicks: 0, wrongClicks: 0, startedAt: 0, finishedInMs: 0,
    lastProgressAt: 0, hintsUsed: 0, flytrapSnaps: 0,
  };
}

export function stageOf(s) {
  if (s.lock3 || s.escaped) return 12;
  if (s.pollinated) return 11;
  if (s.bloomed) return 10;
  if (s.watered) return 9;
  if (s.planted) return 8;
  if (s.lock2) return 7;
  if (s.hasNote) return 5;
  if (s.lock1) return 4;
  if (s.hasSeedKey) return 3;
  if (s.vineCut) return 2;
  if (s.hasShears) return 1;
  return 0;
}

function give(s, item) { if (!s.inventory.includes(item)) s.inventory.push(item); }
function swap(s, from, to) {
  const i = s.inventory.indexOf(from);
  if (i >= 0) s.inventory[i] = to; else give(s, to);
}
function take(s, item) { s.inventory = s.inventory.filter((x) => x !== item); }

// One reducer for every meaningful action. Returns {ok, event}; ok=false
// means the room refuses (wrong order / missing item) and nothing changed.
// main.js wraps this with sound, toasts and animation; the solver test
// drives it directly, so the tested chain is the shipped chain.
export function applyAction(s, action, arg) {
  const no = (event) => ({ ok: false, event });
  const yes = (event) => ({ ok: true, event });
  switch (action) {
    case 'take-shears':
      if (s.hasShears) return no('already');
      s.hasShears = true; give(s, 'shears'); return yes('shears');
    case 'cut-vine-pot':
      if (s.vineCut) return no('already');
      if (!s.hasShears) return no('need-shears');
      s.vineCut = true; return yes('vine-cut');
    case 'take-seed-key':
      if (!s.vineCut || s.hasSeedKey) return no('no-key');
      s.hasSeedKey = true; give(s, 'seed-key'); return yes('key');
    case 'unlock-seed-cabinet': // LOCK I
      if (s.lock1) return no('already');
      if (!s.hasSeedKey) return no('need-key');
      s.lock1 = true; s.hasNote = true; s.hasSeeds = true;
      s.hasClayPot = true; s.hasCan = true;
      give(s, 'note'); give(s, 'moonflower-seeds');
      give(s, 'clay-pot'); give(s, 'watering-can');
      return yes('lock1');
    case 'solve-keypad': // LOCK II — chained: the note must be found first
      if (s.lock2) return no('already');
      if (!s.lock1) return no('need-note');
      if (!solveKeypadCode(arg)) return no('wrong-code');
      s.lock2 = true; s.hasBrush = true; s.hasCrank = true; s.hasFeed = true;
      give(s, 'pollen-brush'); give(s, 'iron-crank'); give(s, 'plant-feed');
      return yes('lock2');
    case 'plant-seeds':
      if (s.planted) return no('already');
      if (!s.hasSeeds) return no('need-seeds');
      if (!s.hasClayPot) return no('need-pot');
      s.planted = true; take(s, 'moonflower-seeds'); swap(s, 'clay-pot', 'planted-pot');
      return yes('planted');
    case 'fill-can':
      if (!s.hasCan) return no('need-can');
      if (s.canFilled) return no('already-full');
      s.canFilled = true; swap(s, 'watering-can', 'filled-can');
      return yes('can-filled');
    case 'water-sprout':
      if (s.watered) return no('already');
      if (!s.planted) return no('need-planted');
      if (!s.canFilled) return no('need-filled-can');
      s.watered = true; s.canFilled = false;
      swap(s, 'planted-pot', 'watered-sprout'); swap(s, 'filled-can', 'watering-can');
      return yes('watered');
    case 'feed-sprout': // the poster: WATER before FEED, or she bites
      if (s.bloomed) return no('already');
      if (!s.watered) return no('need-water-first');
      if (!s.hasFeed) return no('need-feed');
      s.bloomed = true; s.hasFeed = false;
      take(s, 'plant-feed'); swap(s, 'watered-sprout', 'night-bloom');
      return yes('bloomed');
    case 'pollinate-bloom':
      if (s.pollinated) return no('already');
      if (!s.bloomed) return no('need-bloom');
      if (!s.hasBrush) return no('need-brush');
      s.pollinated = true; swap(s, 'night-bloom', 'pollinated-bloom');
      return yes('pollinated');
    case 'fit-crank':
      if (s.crankFitted) return no('already');
      if (!s.hasCrank) return no('need-crank');
      s.crankFitted = true; return yes('crank-fitted');
    case 'turn-dial': {
      if (!s.crankFitted) return no('need-crank-fitted');
      // The living vine holds the dials until the bloom is pollinated:
      // the final lock rewards understanding, never brute force.
      if (!s.pollinated) return no('vine-holds-dials');
      const [index, dir] = arg;
      s.dialSteps[index] = turnDialStep(s.dialSteps[index], dir ?? 1);
      if (dialsSolved(s.dialSteps)) { s.lock3 = true; return yes('lock3'); }
      return yes('dial-turned');
    }
    case 'collect-bee':
      if (!BEE_IDS.includes(arg) || s.bees.includes(arg)) return no('no-bee');
      s.bees.push(arg); return yes('bee');
    case 'escape':
      if (!s.lock3) return no('still-locked');
      s.escaped = true; return yes(s.bees.length === 3 ? 'ending-queen-bee' : 'ending-bloomed');
    default:
      return no('unknown-action');
  }
}

export function endingOf(s) {
  if (!s.escaped) return null;
  return s.bees.length === 3 ? 'QUEEN BEE' : 'BLOOMED';
}
