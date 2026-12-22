// chain.test.mjs — solver/assert test: proves the NIGHT BLOOM chain is
// completable in order, refuses wrong order, and both endings are reachable.
// Run: node --test tests/chain.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  freshState, applyAction, deriveKeypadCode, KEYPAD_CODE, SPECIMEN_CARDS,
  DIAL_SOLUTION, dialSymbolAt, ITEM_IDS, BEE_IDS, PLAIN_SIGHT_CLUES, endingOf,
} from '../game/src/puzzles.js';

test('keypad code derives from specimen cards in bed order', () => {
  // FERN 2 drops bed1 · VENUS 4 bed2 · ORCHID 7 bed3 · CACTUS 9 bed4
  assert.equal(deriveKeypadCode(), '2479');
  assert.equal(KEYPAD_CODE, '2479');
  assert.equal(SPECIMEN_CARDS.length, 4);
  // left-to-right reading (7,2,4,9) must NOT be the code
  assert.notEqual(SPECIMEN_CARDS.map((c) => c.drops).join(''), KEYPAD_CODE);
  assert.equal(PLAIN_SIGHT_CLUES.length, 9);
});

test('full chain solves: 3 locks, 14 items, BLOOMED ending', () => {
  const s = freshState();
  const seen = new Set();
  const doIt = (action, arg) => {
    const res = applyAction(s, action, arg);
    assert.equal(res.ok, true, `${action} should succeed, got ${res.event}`);
    s.inventory.forEach((i) => seen.add(i));
    return res;
  };
  doIt('take-shears');
  doIt('cut-vine-pot');
  doIt('take-seed-key');
  assert.equal(doIt('unlock-seed-cabinet').event, 'lock1');
  assert.equal(doIt('solve-keypad', deriveKeypadCode()).event, 'lock2');
  doIt('plant-seeds');
  doIt('fill-can');
  doIt('water-sprout');
  assert.equal(doIt('feed-sprout').event, 'bloomed');
  assert.equal(doIt('pollinate-bloom').event, 'pollinated');
  doIt('fit-crank');
  // turn each dial until it shows the pollinated petals' symbol
  DIAL_SOLUTION.forEach((want, i) => {
    let guard = 0;
    while (dialSymbolAt(s.dialSteps[i]) !== want && guard++ < 8) doIt('turn-dial', [i, 1]);
    assert.equal(dialSymbolAt(s.dialSteps[i]), want);
  });
  assert.equal(s.lock3, true);
  assert.equal(doIt('escape').event, 'ending-bloomed');
  assert.equal(endingOf(s), 'BLOOMED');
  // every one of the 14 items passed through the inventory
  assert.deepEqual([...seen].sort(), [...ITEM_IDS].sort());
  assert.equal(ITEM_IDS.length, 14);
});

test('wrong order is refused at every gate (no brute-force shortcuts)', () => {
  const s = freshState();
  const refused = (action, arg, why) => {
    const before = JSON.stringify(s);
    assert.equal(applyAction(s, action, arg).ok, false, why);
    assert.equal(JSON.stringify(s), before, why + ' must not mutate state');
  };
  refused('cut-vine-pot', undefined, 'vine pot needs shears');
  refused('unlock-seed-cabinet', undefined, 'cabinet needs seed key');
  refused('solve-keypad', KEYPAD_CODE, 'keypad is chained behind LOCK I and the note');
  refused('plant-seeds', undefined, 'planting needs seeds and pot');
  refused('fill-can', undefined, 'filling needs the watering can');
  refused('water-sprout', undefined, 'watering needs a planted pot');
  refused('feed-sprout', undefined, 'feeding needs water first');
  refused('pollinate-bloom', undefined, 'pollinating needs an open bloom');
  refused('turn-dial', [0, 1], 'dials need crank fitted');
  refused('escape', undefined, 'door needs all three locks');

  // mid-chain: left-to-right code, feed-before-water, dials before pollination
  for (const a of ['take-shears', 'cut-vine-pot', 'take-seed-key', 'unlock-seed-cabinet']) applyAction(s, a);
  refused('solve-keypad', '7249', 'left-to-right code is wrong');
  refused('solve-keypad', '0000', 'guessed code is wrong');
  applyAction(s, 'solve-keypad', KEYPAD_CODE);
  applyAction(s, 'plant-seeds');
  refused('feed-sprout', undefined, 'WATER before FEED — the poster is strict');
  refused('water-sprout', undefined, 'can must be filled at the tap first');
  applyAction(s, 'fill-can'); applyAction(s, 'water-sprout');
  applyAction(s, 'fit-crank');
  refused('turn-dial', [0, 1], 'the vine holds the dials until she is pollinated');
  refused('pollinate-bloom', undefined, 'no bloom to pollinate yet');
});

test('QUEEN BEE ending: 3 hidden glass bees, each collectible once', () => {
  const s = freshState();
  assert.equal(BEE_IDS.length, 3);
  for (const id of BEE_IDS) assert.equal(applyAction(s, 'collect-bee', id).ok, true);
  assert.equal(applyAction(s, 'collect-bee', BEE_IDS[0]).ok, false, 'no double-count');
  assert.equal(applyAction(s, 'collect-bee', 'bee-nope').ok, false);
  // grow the moonflower with all bees found
  for (const a of ['take-shears', 'cut-vine-pot', 'take-seed-key', 'unlock-seed-cabinet']) applyAction(s, a);
  applyAction(s, 'solve-keypad', KEYPAD_CODE);
  for (const a of ['plant-seeds', 'fill-can', 'water-sprout', 'feed-sprout', 'pollinate-bloom', 'fit-crank']) applyAction(s, a);
  DIAL_SOLUTION.forEach((want, i) => {
    while (dialSymbolAt(s.dialSteps[i]) !== want) applyAction(s, 'turn-dial', [i, 1]);
  });
  assert.equal(applyAction(s, 'escape').event, 'ending-queen-bee');
  assert.equal(endingOf(s), 'QUEEN BEE');
});
