// puzzles.js — the pure logic of the three-lock chain. No drawing, no DOM:
// every rule the room enforces lives here so it can be unit-tested in Node.
//
// The chain, in order:
//   letter opener (desk) -> sealed parcel -> brass key -> parcel locker (LOCK I)
//   locker -> postmaster's letter + machine oil; the letter + four undeliverable
//   envelopes on the board (stamps, in the order they were posted) -> keypad
//   code (LOCK II) -> winding crank + route card
//   oil frees the seized sorting drums, crank turns them; the route card gives
//   the symbol order letter / parcel / postcard (LOCK III) -> the red door.

// The four undeliverable envelopes pinned to the board, left to right, top row
// first. Each carries one big stamp and one postmark month. The safe code is
// the stamps read in mailing order — January first — not left to right.
export const BOARD_ENVELOPES = [
  { stamp: '9', month: 'MAR', monthIndex: 3, addressee: 'TO: M. HOLLOWAY' },
  { stamp: '4', month: 'JAN', monthIndex: 1, addressee: 'TO: THE NIGHT CLERK' },
  { stamp: '7', month: 'APR', monthIndex: 4, addressee: 'TO: A. FENN' },
  { stamp: '2', month: 'FEB', monthIndex: 2, addressee: 'TO: YOU' },
];

export function deriveKeypadCode(envelopes = BOARD_ENVELOPES) {
  return [...envelopes]
    .sort((a, b) => a.monthIndex - b.monthIndex)
    .map((e) => e.stamp)
    .join('');
}

export const KEYPAD_CODE = deriveKeypadCode(); // 4 (JAN) · 2 (FEB) · 9 (MAR) · 7 (APR)

// Eight symbols around each sorting drum, one every 45 degrees, starting at
// the top and going clockwise. A drum's state is its rotation step (0..7);
// the symbol at the red marker on top is DIAL_SYMBOLS[step].
export const DIAL_SYMBOLS = ['letter', 'parcel', 'postcard', 'stamp', 'postbox', 'key', 'plane', 'ship'];
export const DIAL_SOLUTION = ['letter', 'parcel', 'postcard']; // the route card, in delivery order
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

// The letter the parcel locker hides. It must agree with the board: stamps in
// mailing order spell the code. Hidden in plain sight, once you can read it.
export const POSTMASTERS_LETTER_TEXT = [
  '“Night clerk —',
  'the safe code is the',
  'stamps on the board,',
  'in the order they were',
  'posted. Months don’t lie.',
  'People do. Oil the',
  'sorting drums before',
  'you force them.”',
  '— M., Postmaster',
];

// The route card the keypad safe gives up with the crank. It names the drum
// order as a delivery route, so the final lock rewards reading, not trying.
export const ROUTE_CARD_TEXT = [
  'ROUTE CARD — FINAL DELIVERY',
  'First the LETTER,',
  'then the PARCEL,',
  'last the POSTCARD.',
  'Turn each drum to the',
  'red marker, and deliver',
  'yourself. Mind the stamp.',
  '— M., Postmaster',
];

// One line of guidance per stage, used by the hint system only after a stall.
export const STAGE_HINTS = [
  'Something on the sorting desk is sharp enough to open a parcel.',
  'That sealed parcel on the desk. Slit the twine.',
  'Take what the parcel was hiding.',
  'A brass key wants a brass keyhole — the parcel locker, LOCK I.',
  'Read the postmaster’s letter. Then study the board of undeliverables.',
  'Stamps, in the order they were posted. January first.',
  'The sorting drums are seized solid. The machine oil came from the locker.',
  'Fit the crank from the safe, then read the route card.',
  'Letter, parcel, postcard. Turn each drum until its symbol meets the marker.',
];

export function stageOf(state) {
  if (state.escaped) return 9;
  if (state.lock3) return 9;
  if (state.crankFitted) return 8;
  if (state.dialsOiled) return 7;
  if (state.lock2) return 6;
  if (state.hasLetter) return 5;
  if (state.lock1) return 4;
  if (state.hasBrassKey) return 3;
  if (state.parcelOpen) return 2;
  if (state.hasOpener) return 1;
  return 0;
}

export function freshState() {
  return {
    hasOpener: false,
    parcelOpen: false,
    hasBrassKey: false,
    lock1: false,
    hasLetter: false,
    hasOil: false,
    lock2: false,
    hasCrank: false,
    hasRouteCard: false,
    dialsOiled: false,
    crankFitted: false,
    lock3: false,
    escaped: false,
    dialSteps: [3, 5, 7], // stamp / key / ship — none of them right yet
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
  'letter-opener': 'Letter Opener',
  'brass-key': 'Brass Key',
  'postmasters-letter': 'Postmaster’s Letter',
  'machine-oil': 'Machine Oil',
  crank: 'Winding Crank',
  'route-card': 'Route Card',
};
