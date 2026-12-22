// chain.test.mjs — solver/assert test: proves the RED LIGHT chain is
// completable in order, refuses wrong order, and both endings are reachable.
// Run: node --test tests/chain.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  freshState, applyAction, deriveKeypadCode, KEYPAD_CODE, HANGING_PRINTS,
  DIAL_SOLUTION, dialSymbolAt, ITEM_IDS, MOTH_IDS, endingOf,
} from '../game/src/puzzles.js';

test('keypad code derives from hanging prints in frame order', () => {
  // OWL 3s frame1 · HARE 5s frame2 · FOX 8s frame3 · MOTH 6s frame4
  assert.equal(deriveKeypadCode(), '3586');
  assert.equal(KEYPAD_CODE, '3586');
  assert.equal(HANGING_PRINTS.length, 4);
  // left-to-right reading (8,3,6,5) must NOT be the code
  assert.notEqual(HANGING_PRINTS.map((p) => p.seconds).join(''), KEYPAD_CODE);
});

test('full chain solves: 3 locks, 10 items, DEVELOPED ending', () => {
  const s = freshState();
  const seen = new Set();
  const doIt = (action, arg) => {
    const res = applyAction(s, action, arg);
    assert.equal(res.ok, true, `${action} should succeed, got ${res.event}`);
    s.inventory.forEach((i) => seen.add(i));
    return res;
  };
  doIt('take-tongs');
  doIt('open-canister');
  doIt('take-key');
  assert.equal(doIt('unlock-cabinet').event, 'lock1');
  assert.equal(doIt('solve-keypad', deriveKeypadCode()).event, 'lock2');
  doIt('expose-print');
  doIt('pour-developer');
  doIt('develop-print');
  assert.equal(doIt('fix-print').event, 'developed');
  doIt('fit-crank');
  // turn each dial until it shows the developed print's symbol
  DIAL_SOLUTION.forEach((want, i) => {
    let guard = 0;
    while (dialSymbolAt(s.dialSteps[i]) !== want && guard++ < 8) doIt('turn-dial', [i, 1]);
    assert.equal(dialSymbolAt(s.dialSteps[i]), want);
  });
  assert.equal(s.lock3, true);
  assert.equal(doIt('escape').event, 'ending-developed');
  assert.equal(endingOf(s), 'DEVELOPED');
  // every one of the 10 items passed through the inventory
  assert.deepEqual([...seen].sort(), [...ITEM_IDS].sort());
  assert.equal(ITEM_IDS.length, 10);
});

test('wrong order is refused at every gate (no brute-force shortcuts)', () => {
  const s = freshState();
  const refused = (action, arg, why) => {
    const before = JSON.stringify(s);
    assert.equal(applyAction(s, action, arg).ok, false, why);
    assert.equal(JSON.stringify(s), before, why + ' must not mutate state');
  };
  refused('open-canister', undefined, 'canister needs tongs');
  refused('unlock-cabinet', undefined, 'cabinet needs key');
  refused('solve-keypad', '8365', 'left-to-right code is wrong');
  refused('solve-keypad', '0000', 'guessed code is wrong');
  refused('expose-print', undefined, 'expose needs negative + blank');
  refused('develop-print', undefined, 'develop needs exposed print');
  refused('fix-print', undefined, 'fix needs print in developer');
  refused('turn-dial', [0, 1], 'dials need crank fitted');
  refused('escape', undefined, 'door needs all three locks');

  // fixer before developer: even mid-chain the order is enforced
  applyAction(s, 'take-tongs'); applyAction(s, 'open-canister');
  applyAction(s, 'take-key'); applyAction(s, 'unlock-cabinet');
  applyAction(s, 'solve-keypad', KEYPAD_CODE); applyAction(s, 'expose-print');
  refused('develop-print', undefined, 'developer must be poured first');
  refused('fix-print', undefined, 'cannot fix an undeveloped print');
});

test('SILVER MOTH ending: 3 hidden moths, each collectible once', () => {
  const s = freshState();
  assert.equal(MOTH_IDS.length, 3);
  for (const id of MOTH_IDS) assert.equal(applyAction(s, 'collect-moth', id).ok, true);
  assert.equal(applyAction(s, 'collect-moth', MOTH_IDS[0]).ok, false, 'no double-count');
  assert.equal(applyAction(s, 'collect-moth', 'moth-nope').ok, false);
  // solve the room with all moths found
  for (const a of ['take-tongs', 'open-canister', 'take-key', 'unlock-cabinet']) applyAction(s, a);
  applyAction(s, 'solve-keypad', KEYPAD_CODE);
  for (const a of ['expose-print', 'pour-developer', 'develop-print', 'fix-print', 'fit-crank']) applyAction(s, a);
  DIAL_SOLUTION.forEach((want, i) => {
    while (dialSymbolAt(s.dialSteps[i]) !== want) applyAction(s, 'turn-dial', [i, 1]);
  });
  assert.equal(applyAction(s, 'escape').event, 'ending-silver-moth');
  assert.equal(endingOf(s), 'SILVER MOTH');
});
