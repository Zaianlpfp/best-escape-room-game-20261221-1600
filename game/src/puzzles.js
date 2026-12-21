// puzzles.js — the pure logic of the three-lock chain. No drawing, no DOM:
// every rule the room enforces lives here so it can be unit-tested in Node.
//
// The chain, in order:
//   screwdriver (desk) -> vent -> brass key -> drawer (LOCK I)
//   drawer -> torn note + oil can; note + three stopped clocks + the painting
//   of nine bells -> keypad code (LOCK II) -> winding crank
//   oil can frees the rusted dials, crank turns them; the stained glass gives
//   the symbol order sun / moon / wave (LOCK III) -> the door.

export const KEYPAD_CODE = '9379'; // clocks stopped at 9, 3, 7 — the ninth bell tolls last
export const CLOCK_HOURS = [9, 3, 7];
export const BELL_COUNT = 9;

// Eight symbols around each dial, one every 45 degrees, starting at the top
// and going clockwise. A dial's state is its rotation step (0..7); the symbol
// pointing at the brass marker on top is DIAL_SYMBOLS[step].
export const DIAL_SYMBOLS = ['sun', 'star', 'moon', 'wave', 'bell', 'key', 'gear', 'drop'];
export const DIAL_SOLUTION = ['sun', 'moon', 'wave']; // read off the stained glass, left to right
export const DIAL_STEP_DEGREES = 45;

export function dialSymbolAt(step) {
  return DIAL_SYMBOLS[((step % 8) + 8) % 8];
}

export function turnDialStep(step, direction = 1) {
  return (((step + direction) % 8) + 8) % 8;
}

export function dialsSolved(steps) {
  return steps.length === 3 && steps.every((step, i) => dialSymbolAt(step) === DIAL_SOLUTION[i]);
}

export function solveKeypadCode(entered) {
  return entered === KEYPAD_CODE;
}

// The note the drawer hides. It must agree with the clocks on the wall and
// with the nine bells in the painting — the code is hidden in plain sight.
export const TORN_NOTE_TEXT = [
  '“The water came at dusk.',
  'Three clocks stopped — nine,',
  'three, seven — and would not',
  'start again. When the ninth',
  'bell tolls, the vault listens.',
  'Oil the dials. Trust the glass.”',
  '— E. Vane, clockmaker',
];

// One line of guidance per stage, used by the hint system only after a stall.
export const STAGE_HINTS = [
  'Something on the desk is not nailed down.',
  'Four screws hold that vent shut. You have the tool.',
  'Take what the vent was hiding.',
  'A brass key wants a brass lock — try the desk drawer.',
  'Read the note. Then look at the clocks, and count the bells.',
  'Nine, three, seven… and the ninth bell tolls last.',
  'The dials are rusted solid. The oil can came from the drawer.',
  'Fit the winding crank, then read the stained glass left to right.',
  'Sun, moon, wave. Turn each dial until its symbol meets the marker.',
];

export function stageOf(state) {
  if (state.escaped) return 9;
  if (state.lock3) return 9;
  if (state.crankFitted) return 8;
  if (state.dialsOiled) return 7;
  if (state.lock2) return 6;
  if (state.hasNote) return 5;
  if (state.lock1) return 4;
  if (state.hasBrassKey) return 3;
  if (state.ventOpen) return 2;
  if (state.hasScrewdriver) return 1;
  return 0;
}

export function freshState() {
  return {
    hasScrewdriver: false,
    ventOpen: false,
    hasBrassKey: false,
    lock1: false,
    hasNote: false,
    hasOilCan: false,
    lock2: false,
    hasCrank: false,
    dialsOiled: false,
    crankFitted: false,
    lock3: false,
    escaped: false,
    dialSteps: [5, 2, 6], // key / moon / gear — none of them right yet
    keypadEntry: '',
    inventory: [], // item ids in pickup order
    selectedItem: null,
    clicks: 0,
    wrongClicks: 0,
    startedAt: 0,
    finishedInMs: 0,
    lastProgressAt: 0,
    hintsUsed: 0,
  };
}

export const ITEM_NAMES = {
  screwdriver: 'Screwdriver',
  'brass-key': 'Brass Key',
  'torn-note': 'Torn Note',
  'oil-can': 'Oil Can',
  crank: 'Winding Crank',
};
