// puzzles.js — pure logic of RED LIGHT, the last darkroom. No drawing, no DOM:
// every rule lives here so tests/chain.test.mjs can solve the whole room in Node.
//
// Chain (10 items, 6 plain-sight clues, 3 locks, 2 endings):
//   tongs -> rusted film canister -> cabinet key -> LOCK I chemical cabinet
//     -> photographer's note + developer + blank print
//   note + 4 hanging prints (exposure seconds, in FRAME order) -> LOCK II keypad
//     -> fixer + aperture crank + glass negative
//   glass negative + blank print under the enlarger -> exposed print
//   developer tray -> print appears; fixer tray -> developed print
//     -> the print itself shows MOON · MOTH · EYE
//   crank + 3 aperture dials -> LOCK III -> the darkroom door
//   Optional: 3 silver moths hidden in the room -> SILVER MOTH ending.

// Four prints hanging to dry, left to right. Each shows a subject, a big
// exposure time, and a frame number. The safe code is the exposure seconds
// read in FRAME order (1,2,3,4) — not left to right. Hidden in plain sight.
export const HANGING_PRINTS = [
  { subject: 'FOX', seconds: '8', frame: 3 },
  { subject: 'OWL', seconds: '3', frame: 1 },
  { subject: 'MOTH', seconds: '6', frame: 4 },
  { subject: 'HARE', seconds: '5', frame: 2 },
];

export function deriveKeypadCode(prints = HANGING_PRINTS) {
  return [...prints].sort((a, b) => a.frame - b.frame).map((p) => p.seconds).join('');
}
export const KEYPAD_CODE = deriveKeypadCode(); // OWL 3 · HARE 5 · FOX 8 · MOTH 6
export function solveKeypadCode(entered) { return entered === KEYPAD_CODE; }

// Eight engraved symbols on each aperture dial; state is rotation step 0..7.
export const DIAL_SYMBOLS = ['moon', 'moth', 'eye', 'key', 'star', 'hand', 'sun', 'wave'];
export const DIAL_SOLUTION = ['moon', 'moth', 'eye']; // what the developed print shows
export const DIAL_STEP_DEGREES = 45;
export function dialSymbolAt(step) { return DIAL_SYMBOLS[((step % 8) + 8) % 8]; }
export function turnDialStep(step, direction = 1) { return (((step + direction) % 8) + 8) % 8; }
export function dialsSolved(steps) {
  return steps.length === 3 && steps.every((s, i) => dialSymbolAt(s) === DIAL_SOLUTION[i]);
}

export const NOTE_TEXT = [
  '“If the red light is on,',
  'I am still in here.',
  'Safe code: the hanging',
  'prints — exposure seconds,',
  'in FRAME order. One, two,',
  'three, four. Then expose',
  'the glass negative, develop',
  'BEFORE you fix. The print',
  'knows the door.” — V.',
];
export const DEVELOPED_PRINT_TEXT = [
  'The print surfaces, silver',
  'on black: a MOON, a MOTH',
  'with one torn wing, and',
  'an EYE that is looking',
  'back at you.',
  '',
  'MOON · MOTH · EYE',
  '— in that order, the',
  'aperture dials will turn.',
];

export const STAGE_HINTS = [
  'The bench holds print tongs. In a darkroom, tongs open more than trays.',
  'That rusted film canister. Pry its lid with the tongs.',
  'Take what the canister was hiding.',
  'A cabinet key wants the chemical cabinet — LOCK I.',
  'Read the photographer’s note. Then study the four hanging prints.',
  'Exposure seconds, in FRAME order. One, two, three, four.',
  'The safe held a glass negative. The enlarger and a blank print are waiting.',
  'Expose first. Then the trays: developer BEFORE fixer — the poster says so.',
  'Slide the exposed print into the developer. Watch it surface.',
  'Fix it, or the image fades. Then read what the print shows you.',
  'Fit the aperture crank, then turn the dials to what the print showed.',
  'Moon, moth, eye. Turn each dial until its symbol meets the marker.',
];

export const ITEM_NAMES = {
  tongs: 'Print Tongs',
  'cabinet-key': 'Cabinet Key',
  note: 'Darkroom Note',
  developer: 'Developer',
  'blank-print': 'Blank Print',
  fixer: 'Fixer',
  crank: 'Aperture Crank',
  'glass-negative': 'Glass Negative',
  'exposed-print': 'Exposed Print',
  'developed-print': 'Developed Print',
};
export const ITEM_IDS = Object.keys(ITEM_NAMES); // 10 items
export const MOTH_IDS = ['moth-blinds', 'moth-enlarger', 'moth-jar']; // 3 hidden moths

export function freshState() {
  return {
    hasTongs: false, canisterOpen: false, hasKey: false,
    lock1: false, hasNote: false, hasDeveloper: false, hasBlank: false,
    lock2: false, hasFixer: false, hasCrank: false, hasNegative: false,
    exposed: false, devPoured: false, inDeveloper: false, hasDeveloped: false,
    crankFitted: false, lock3: false, escaped: false,
    moths: [], dialSteps: [4, 6, 7], // star / sun / wave — none right yet
    keypadEntry: '', inventory: [], selectedItem: null,
    clicks: 0, wrongClicks: 0, startedAt: 0, finishedInMs: 0,
    lastProgressAt: 0, hintsUsed: 0,
  };
}

export function stageOf(s) {
  if (s.lock3 || s.escaped) return 11;
  if (s.crankFitted) return 10;
  if (s.hasDeveloped) return 10;
  if (s.inDeveloper) return 9;
  if (s.devPoured) return 8;
  if (s.exposed) return 7;
  if (s.lock2) return 6;
  if (s.hasNote) return 5;
  if (s.lock1) return 4;
  if (s.hasKey) return 3;
  if (s.canisterOpen) return 2;
  if (s.hasTongs) return 1;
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
    case 'take-tongs':
      if (s.hasTongs) return no('already');
      s.hasTongs = true; give(s, 'tongs'); return yes('tongs');
    case 'open-canister':
      if (s.canisterOpen) return no('already');
      if (!s.hasTongs) return no('need-tongs');
      s.canisterOpen = true; return yes('canister-open');
    case 'take-key':
      if (!s.canisterOpen || s.hasKey) return no('no-key');
      s.hasKey = true; give(s, 'cabinet-key'); return yes('key');
    case 'unlock-cabinet': // LOCK I
      if (s.lock1) return no('already');
      if (!s.hasKey) return no('need-key');
      s.lock1 = true; s.hasNote = true; s.hasDeveloper = true; s.hasBlank = true;
      give(s, 'note'); give(s, 'developer'); give(s, 'blank-print');
      return yes('lock1');
    case 'solve-keypad': // LOCK II
      if (s.lock2) return no('already');
      if (!solveKeypadCode(arg)) return no('wrong-code');
      s.lock2 = true; s.hasFixer = true; s.hasCrank = true; s.hasNegative = true;
      give(s, 'fixer'); give(s, 'crank'); give(s, 'glass-negative');
      return yes('lock2');
    case 'expose-print':
      if (s.exposed) return no('already');
      if (!s.hasNegative) return no('need-negative');
      if (!s.hasBlank) return no('need-blank');
      s.exposed = true; swap(s, 'blank-print', 'exposed-print');
      return yes('exposed');
    case 'pour-developer':
      if (s.devPoured) return no('already');
      if (!s.hasDeveloper) return no('need-developer');
      s.devPoured = true; return yes('dev-poured');
    case 'develop-print':
      if (s.inDeveloper || s.hasDeveloped) return no('already');
      if (!s.exposed) return no('need-exposed');
      if (!s.devPoured) return no('need-dev-poured');
      s.inDeveloper = true; take(s, 'exposed-print');
      return yes('in-developer');
    case 'fix-print':
      if (s.hasDeveloped) return no('already');
      if (!s.inDeveloper) return no('need-in-developer');
      if (!s.hasFixer) return no('need-fixer');
      s.inDeveloper = false; s.hasDeveloped = true; give(s, 'developed-print');
      return yes('developed');
    case 'fit-crank':
      if (s.crankFitted) return no('already');
      if (!s.hasCrank) return no('need-crank');
      s.crankFitted = true; return yes('crank-fitted');
    case 'turn-dial': {
      if (!s.crankFitted) return no('need-crank-fitted');
      const [index, dir] = arg;
      s.dialSteps[index] = turnDialStep(s.dialSteps[index], dir ?? 1);
      if (dialsSolved(s.dialSteps)) { s.lock3 = true; return yes('lock3'); }
      return yes('dial-turned');
    }
    case 'collect-moth':
      if (!MOTH_IDS.includes(arg) || s.moths.includes(arg)) return no('no-moth');
      s.moths.push(arg); return yes('moth');
    case 'escape':
      if (!s.lock3) return no('still-locked');
      s.escaped = true; return yes(s.moths.length === 3 ? 'ending-silver-moth' : 'ending-developed');
    default:
      return no('unknown-action');
  }
}

export function endingOf(s) {
  if (!s.escaped) return null;
  return s.moths.length === 3 ? 'SILVER MOTH' : 'DEVELOPED';
}
