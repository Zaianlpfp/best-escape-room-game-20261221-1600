// main.js — NIGHT BLOOM: escape the glasshouse.
// One room, three locks, fourteen items, twenty-six hotspots, nine
// plain-sight clues, two endings:
//   LOCK I   seed cabinet (shears -> vine pot -> brass seed key)
//   LOCK II  keypad safe (note + specimen cards: drops in bed order)
//   LOCK III bloom dials (plant -> water -> feed -> pollinate -> petals
//            show bee · drop · bloom; the vine loosens only then)
// Plus 3 glass bees hidden in the leaves for the second ending.
// All rules live in puzzles.js (applyAction); this file is presentation:
// clicks, toasts, flying pickups, weighted dials, the door swinging open.
// Click to examine and use; hover names everything; H hints only once stuck.

import {
  freshState, applyAction, solveKeypadCode, dialSymbolAt,
  ITEM_NAMES, endingOf, clueText,
} from './puzzles.js';
import {
  drawGlasshouse, CARDS, POSTER, GROW, BENCH, VINEPOT, CABINET, SAFE,
  DOOR, WINDOW, SHELF, TRAYS, SINK, TERRARIUM, MISTPIPE, ORCHIDS, VINE,
  THERMOMETER, RAINGAUGE, FLYTRAP, COMPOST, SOIL, BEE_SPOTS,
} from './room-art.js';
import { drawInventoryBar, drawItemIcon, drawVineStrip, slotRect } from './inventory.js';
import { drawKeypadOverlay, drawPinnedLetter, KEYPAD_DEVICE } from './keypad-panel.js';
import { drawDialOverlay, DIAL_CONSOLE } from './dial-lock.js';
import { createHotspotRegistry, canvasPoint, drawHoverHighlight, drawTooltip, roundRectPath } from './input.js';
import { requestHint, noteProgress } from './hints.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hotspots = createHotspotRegistry();
const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // cover | keypad | dials | escaped — deterministic stills

let state = freshState();
let view = 'room'; // room | keypad | dials | note | escaped
let noteKind = 'note';
let toast = { text: '', until: 0 };
let hovered = null;
let pointer = { x: 0, y: 0 };
let flying = [];
let dialRotations = state.dialSteps.map((s) => -s * Math.PI / 4);
let dialTargets = [...dialRotations];
let doorOpen01 = 0;
let keypadFlash = null;
let keypadShakeUntil = 0;
let frozenMs = null;

function now() { return frozenMs !== null ? frozenMs : performance.now(); }
function say(text, seconds = 4.5) { toast = { text, until: now() + seconds * 1000 }; }
function progress() { noteProgress(state, now()); }
function wrong(text) { state.wrongClicks++; say(text); }

function collectItem(item, fromX, fromY) {
  const slot = slotRect(Math.max(0, state.inventory.indexOf(item)));
  flying.push({ item, x0: fromX, y0: fromY, x1: slot.x + slot.w / 2, y1: slot.y + 24, t0: now() });
  sfx.playPickup();
}
function act(action, arg) { return applyAction(state, action, arg); }

function unlockCabinet() {
  if (!act('unlock-seed-cabinet').ok) return wrong('Locked. The keyhole is brass — something in this room is brass too.');
  sfx.playLockClunk(); progress();
  collectItem('note', CABINET.x + 60, CABINET.y + 180);
  collectItem('moonflower-seeds', CABINET.x + 110, CABINET.y + 180);
  collectItem('clay-pot', CABINET.x + 160, CABINET.y + 180);
  collectItem('watering-can', CABINET.x + 200, CABINET.y + 180);
  say('LOCK I clicks open: a gardener’s note, moonflower seeds, a clay pot, a watering can.', 5.5);
  setTimeout(() => { if (view === 'room' && !shot) { noteKind = 'note'; view = 'note'; } }, 700);
}

function solveKeypad() {
  act('solve-keypad', state.keypadEntry);
  keypadFlash = 'good'; sfx.playLockClunk(); progress();
  setTimeout(() => {
    if (shot) return;
    view = 'room'; keypadFlash = null;
    collectItem('pollen-brush', SAFE.x + 60, SAFE.y + 150);
    collectItem('iron-crank', SAFE.x + 120, SAFE.y + 150);
    collectItem('plant-feed', SAFE.x + 180, SAFE.y + 150);
    say('LOCK II opens — a pollen brush, an iron crank, and a vial of plant feed.', 5.5);
  }, 950);
}

function pressKeypadKey(label) {
  if (state.lock2) return;
  if (label === 'C') { state.keypadEntry = ''; sfx.playClick(); return; }
  if (label === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.playClick(); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += label;
  sfx.playKeypadBeep(label);
  if (state.keypadEntry.length === 4) {
    if (solveKeypadCode(state.keypadEntry)) solveKeypad();
    else {
      keypadFlash = 'bad'; keypadShakeUntil = now() + 450; state.wrongClicks++;
      sfx.playKeypadReject();
      setTimeout(() => { state.keypadEntry = ''; keypadFlash = null; }, 650);
    }
  }
}

function turnDial(index, direction = 1) {
  const res = act('turn-dial', [index, direction]);
  if (!res.ok) {
    if (res.event === 'vine-holds-dials') wrong('The living vine holds the dials fast. She must bloom and be pollinated first.');
    return;
  }
  dialTargets[index] -= direction * Math.PI / 4;
  sfx.playRatchet();
  if (res.event === 'lock3') {
    progress();
    setTimeout(() => {
      if (shot) return;
      view = 'room'; sfx.playMorning(); sfx.playLockClunk();
      say('Bee, drop, bloom — LOCK III turns. Dawn is on the other side of the glass.', 6);
    }, 700);
  }
}

function finishEscape() {
  act('escape');
  state.finishedInMs = now() - state.startedAt;
  view = 'escaped';
  sfx.playDoorThump(); sfx.playEscapeChime();
}

function resetGame() {
  state = freshState();
  state.startedAt = now(); state.lastProgressAt = now();
  view = 'room'; flying = []; doorOpen01 = 0; keypadFlash = null;
  dialRotations = state.dialSteps.map((s) => -s * Math.PI / 4);
  dialTargets = [...dialRotations];
  say('The glass is sweating. Someone locked you in with her moonflower. Get out.', 5.5);
}

// ---- click actions: 23 room hotspots + 3 hidden bees = 26 -----------------

const actions = {
  cards() { sfx.playClick(); say(clueText('specimen-cards'), 5.5); },
  poster() { sfx.playClick(); say(clueText('poster'), 5); },
  grow() {
    if (state.pollinated) { noteKind = 'bloom'; view = 'note'; sfx.playClick(); return; }
    if (state.bloomed) {
      const res = act('pollinate-bloom');
      if (res.ok) {
        sfx.playBloom(); progress();
        collectItem('pollinated-bloom', GROW.x + 78, GROW.y + 40);
        say('Pollen wakes the pattern: BEE · DROP · BLOOM. The vine loosens its grip…', 6);
        setTimeout(() => { if (view === 'room' && !shot) { noteKind = 'bloom'; view = 'note'; } }, 800);
      } else wrong('She is open and waiting — but bare fingers will not do. A pollen brush…');
      return;
    }
    if (state.watered) {
      const res = act('feed-sprout');
      if (res.ok) {
        sfx.playBloom(); progress();
        collectItem('night-bloom', GROW.x + 78, GROW.y + 40);
        say('Fed after watering, she opens in one held breath — white, huge, watching.', 6);
      } else wrong('Watered and hungry. The vial of plant feed is in the keypad safe — LOCK II.');
      return;
    }
    if (state.planted) {
      const res = act('water-sprout');
      if (res.ok) {
        sfx.playPour(); progress();
        collectItem('watered-sprout', GROW.x + 78, GROW.y + 60);
        say('Water first, as the poster demands. She drinks. Now she wants feeding.', 5.5);
      } else if (res.event === 'need-filled-can') wrong('Planted, but dry. Fill the watering can at the tap — WATER before FEED.');
      return;
    }
    const res = act('plant-seeds');
    if (res.ok) {
      sfx.playClick(); progress();
      collectItem('planted-pot', GROW.x + 78, GROW.y + 70);
      say('Moonflower seeds pressed into the clay pot. One night only — water her.', 5.5);
    } else if (res.event === 'need-seeds') wrong('The grow bench waits for moonflower seeds. The seed cabinet keeps them — LOCK I.');
    else wrong('Seeds with nowhere to sleep. A clay pot, from the seed cabinet.');
  },
  shears() {
    if (!act('take-shears').ok) return;
    collectItem('shears', BENCH.x + 120, BENCH.y - 14); progress();
    say('Taken: pruning shears, pink-handled and sharp. They could cut a living vine.');
  },
  vinepot() {
    if (state.hasSeedKey) return say('The terracotta pot is empty. The vine already grows back over the rim.');
    if (state.vineCut) {
      act('take-seed-key');
      collectItem('seed-key', VINEPOT.x + VINEPOT.w / 2, VINEPOT.y + 4); progress();
      return say('A brass seed key, hidden where the roots should be. LOCK I is brass, too.');
    }
    const res = act('cut-vine-pot');
    if (res.ok) { sfx.playSnip(); progress(); say('Snip, snip. The vine sighs and lets go. Something brass glints inside…'); }
    else wrong('A living vine seals this pot shut. You need pruning shears.');
  },
  bench() { sfx.playClick(); say('The potting bench: seed trays, soil under every nail, and whatever the vine pot hides.'); },
  cabinet() {
    if (state.lock1) return say('The seed cabinet stands open: note read, seeds, pot and can taken.');
    unlockCabinet();
  },
  keypad() {
    if (state.lock2) return say('LOCK II is open. The display rests at OPEN.');
    if (!state.lock1) { wrong('The keypad is dark. Something must explain its code first — LOCK I, perhaps.'); return; }
    view = 'keypad'; sfx.playClick();
    say('Four digits. The specimen cards already told you.', 4);
  },
  door() {
    sfx.playClick();
    const left = [!state.lock1 && 'I · seed cabinet', !state.lock2 && 'II · keypad safe', !state.lock3 && 'III · bloom dials'].filter(Boolean);
    say(left.length ? `The glasshouse door. Still locked: ${left.join('  ·  ')}.` : 'The door stands open.');
  },
  dials() {
    if (state.lock3) return say('LOCK III is open. The dials rest at bee, drop, bloom.');
    if (!state.crankFitted) {
      const res = act('fit-crank');
      if (res.ok) { sfx.playRatchet(); progress(); say(state.pollinated
        ? 'The iron crank seats with a clunk. Click the dials to turn them.'
        : 'The iron crank seats — but the vine still holds the dials. Grow her first.'); }
      else wrong('Three bloom dials, no handle. An iron crank would fit that socket.');
      return;
    }
    view = 'dials'; sfx.playClick();
    if (!state.pollinated) say('Bee? Drop? Bloom? Guessing is for people who never grow anything.');
  },
  window() { sfx.playClick(); say('Rain on glass, moon behind it. The leaves outside press close, listening.'); },
  shelf() { sfx.playClick(); say('H₂O · pH · MIST. The working feed is locked in the safe — these are dregs.'); },
  trays() { sfx.playClick(); say(clueText('germination-trays'), 5.5); },
  sink() {
    const res = act('fill-can');
    if (res.ok) {
      sfx.playPour(); progress();
      collectItem('filled-can', SINK.x + SINK.w / 2, SINK.y + 60);
      say('The watering can fills, cold and clear. Water before feed — always.');
    } else if (res.event === 'already-full') say('The can is already full. The planted pot is thirsty.');
    else wrong('A tap, dripping rainwater. It wants a watering can to fill — LOCK I keeps one.');
  },
  terrarium() { sfx.playClick(); say(clueText('terrarium'), 5.5); },
  thermometer() { sfx.playClick(); say(clueText('thermometer'), 5); },
  raingauge() { sfx.playClick(); say(clueText('rain-gauge'), 5); },
  flytrap() {
    state.flytrapSnaps++;
    sfx.playSnap();
    say(state.flytrapSnaps % 3 === 0
      ? 'SNAP. She counts to three, exactly as the sign said. Your finger survives.'
      : clueText('flytrap'), 5);
  },
  compost() { sfx.playClick(); say('Compost: warm, sweet, quietly working. Everything here feeds something.'); },
  soil() { sfx.playClick(); say(clueText('soil-sacks'), 5.5); },
  orchids() { sfx.playClick(); say('Hanging orchids, magenta as a warning. They turn toward you as you pass.'); },
  mistpipe() { sfx.playClick(); say('The mist pipe sighs every few minutes. The whole room breathes with it.'); },
  vine() { sfx.playClick(); say(clueText('moonflower-vine'), 5.5); },
  hint() { say(requestHint(state, now()), 6); sfx.playClick(); },
  reset() { resetGame(); },
};

function collectBee(id) {
  const res = act('collect-bee', id);
  if (!res.ok) return false;
  sfx.playBee(); progress();
  say(state.bees.length === 3
    ? 'The third glass bee. They circle once, together, toward the door.'
    : `A glass bee, alive in the leaves. ${state.bees.length} of 3 found.`, 5);
  return true;
}

function handleHotspot(spot, event) {
  state.clicks++;
  sfx.ensureAudio();
  const id = spot.id;
  if (id.startsWith('key:')) return pressKeypadKey(id.slice(4));
  if (id.startsWith('dial:')) return turnDial(Number(id.slice(5)), event && event.button === 2 ? -1 : 1);
  if (id.startsWith('bee-')) return collectBee(id);
  if (id.startsWith('item:')) {
    const item = id.slice(5);
    if (item === 'note') { noteKind = 'note'; view = 'note'; sfx.playClick(); return; }
    if (item === 'pollinated-bloom') { noteKind = 'bloom'; view = 'note'; sfx.playClick(); return; }
    state.selectedItem = state.selectedItem === item ? null : item;
    sfx.playClick();
    say(state.selectedItem ? `Holding the ${ITEM_NAMES[item]}. Now click where it belongs.` : 'Put away.');
    return;
  }
  if (id === 'close-overlay') { view = 'room'; sfx.playClick(); return; }
  if (actions[id]) return actions[id]();
}

canvas.addEventListener('pointermove', (event) => {
  pointer = canvasPoint(canvas, event);
  hovered = hotspots.at(pointer.x, pointer.y);
  canvas.style.cursor = hovered ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => {
  pointer = canvasPoint(canvas, event);
  const spot = hotspots.at(pointer.x, pointer.y);
  if (spot) handleHotspot(spot, event);
  else if (view === 'room') { state.clicks++; state.wrongClicks++; }
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
window.addEventListener('keydown', (event) => {
  sfx.ensureAudio();
  if (event.key === 'Escape' && view !== 'room' && view !== 'escaped') view = 'room';
  else if (view === 'keypad' && /^[0-9]$/.test(event.key)) pressKeypadKey(event.key);
  else if (view === 'keypad' && event.key === 'Backspace') pressKeypadKey('⌫');
  else if (event.key.toLowerCase() === 'h') actions.hint();
});

// ---- drawing -------------------------------------------------------------

function registerRoomHotspots() {
  const add = (id, r, label) => hotspots.add(id, r.x, r.y, r.w, r.h, label);
  add('mistpipe', MISTPIPE, 'Mist pipe — the room breathes');
  add('cards', CARDS, 'Specimen cards — read the drops');
  add('poster', POSTER, 'Poster: WATER BEFORE FEED');
  add('grow', GROW, state.bloomed && !state.pollinated ? 'Grow bench — pollinate her!'
    : state.watered && !state.bloomed ? 'Grow bench — feed her'
    : state.planted && !state.watered ? 'Grow bench — water her'
    : 'Grow bench — plant the moonflower');
  add('flytrap', FLYTRAP, 'Venus flytrap — she counts to three');
  if (!state.hasShears) add('shears', { x: BENCH.x + 70, y: BENCH.y - 48, w: 104, h: 46 }, 'Take the pruning shears');
  add('vinepot', { x: VINEPOT.x - 6, y: VINEPOT.y - 14, w: VINEPOT.w + 12, h: VINEPOT.h + 20 },
    state.vineCut && !state.hasSeedKey ? 'Take the brass seed key' : 'Terracotta pot sealed by a vine');
  add('bench', BENCH, 'The potting bench');
  add('compost', COMPOST, 'Compost bin');
  add('soil', SOIL, 'Soil sacks — moonflower stamp');
  add('cabinet', CABINET, state.lock1 ? 'Seed cabinet — open' : 'Seed cabinet — LOCK I');
  add('keypad', KEYPAD_DEVICE, state.lock2 ? 'Keypad safe — OPEN' : 'Keypad safe — LOCK II');
  add('door', { x: DOOR.x + 12, y: DOOR.y + 54, w: DOOR.w - 24, h: 240 }, 'Glasshouse door — three locks');
  add('orchids', ORCHIDS, 'Hanging orchids');
  add('vine', VINE, 'Moonflower vine — read the tag');
  add('dials', DIAL_CONSOLE, state.lock3 ? 'Bloom dials — OPEN' : 'Bloom dials — LOCK III');
  add('window', WINDOW, 'Rain on glass');
  add('thermometer', THERMOMETER, 'Thermometer — 21°');
  add('shelf', { x: SHELF.x, y: SHELF.y - 40, w: 196, h: 76 }, 'Shelf of dregs');
  add('raingauge', RAINGAUGE, 'Rain gauge');
  add('trays', TRAYS, 'Germination trays — the order');
  add('sink', SINK, state.hasCan && !state.canFilled ? 'Tap — fill the watering can' : 'Tap & sink');
  add('terrarium', TERRARIUM, 'Terrarium — glass bees');
  // hidden bees last: topmost, small, easy to miss — that is the game
  for (const [id, r] of Object.entries(BEE_SPOTS)) {
    if (!state.bees.includes(id)) add(id, r, 'Something glassy stirs…');
  }
}

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

function drawHud(timeMs) {
  const g = ctx.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, '#0f4234'); g.addColorStop(1, '#06231c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 56);
  drawVineStrip(ctx, 0, 47, 1280, 9);
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillStyle = '#fdf6e0';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('NIGHT BLOOM', 28, 20);
  ctx.font = 'italic 14.5px Georgia, serif'; ctx.fillStyle = '#a8d8c0';
  ctx.fillText('escape the glasshouse', 30, 40);
  [['I', state.lock1], ['II', state.lock2], ['III', state.lock3]].forEach(([label, open], i) => {
    const x = 470 + i * 86;
    ctx.fillStyle = open ? '#1d4a2e' : '#0a2e26';
    roundRectPath(ctx, x, 9, 74, 32, 8); ctx.fill();
    ctx.strokeStyle = open ? '#7dd87d' : '#ffd23f'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = open ? '#9fe89f' : '#ffe9a8';
    ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText((open ? '✓ ' : '✕ ') + label, x + 37, 26);
  });
  const elapsed = state.escaped ? state.finishedInMs : timeMs - state.startedAt;
  ctx.textAlign = 'right'; ctx.fillStyle = '#fdf6e0';
  ctx.font = '700 24px "Courier New", monospace';
  ctx.fillText(formatTime(elapsed), 952, 26);
  ctx.font = '600 16px Georgia, serif'; ctx.fillStyle = '#a8d8c0';
  ctx.fillText(state.clicks + ' clicks', 1052, 26);
  for (const [id, x, label] of [['hint', 1072, 'HINT'], ['reset', 1148, 'RESET']]) {
    const bg = ctx.createLinearGradient(x, 9, x, 41);
    bg.addColorStop(0, '#fdf6e0'); bg.addColorStop(1, '#d9d2ae');
    ctx.fillStyle = bg; roundRectPath(ctx, x, 9, 68, 32, 8); ctx.fill();
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#14342a'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x + 34, 26);
    hotspots.add(id, x, 9, 68, 32, id === 'hint' ? 'Hint (only once you are stuck)' : 'Start over');
  }
  ctx.restore();
}

function drawToast(timeMs) {
  if (!toast.text || timeMs > toast.until) return;
  ctx.save();
  ctx.font = '600 19px Georgia, serif';
  const w = Math.min(1140, ctx.measureText(toast.text).width + 44);
  const x = 640 - w / 2, y = 592;
  ctx.fillStyle = 'rgba(6,35,28,0.96)';
  roundRectPath(ctx, x, y, w, 38, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.9)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#fdf6e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(toast.text, 640, y + 20);
  ctx.restore();
}

function drawFlyingItems(timeMs) {
  flying = flying.filter((f) => timeMs - f.t0 < 620);
  for (const f of flying) {
    const t = Math.min(1, (timeMs - f.t0) / 620);
    const ease = 1 - Math.pow(1 - t, 3);
    const x = f.x0 + (f.x1 - f.x0) * ease;
    const y = f.y0 + (f.y1 - f.y0) * ease - Math.sin(t * Math.PI) * 90;
    ctx.save(); ctx.shadowColor = 'rgba(255,240,190,0.95)'; ctx.shadowBlur = 16;
    drawItemIcon(ctx, f.item, x, y, 1.15 - t * 0.15);
    ctx.restore();
  }
}

function drawNoteView() {
  ctx.fillStyle = 'rgba(4,26,21,0.8)'; ctx.fillRect(0, 56, 1280, 582);
  drawPinnedLetter(ctx, 500, 118, -0.02, noteKind);
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'italic 18px Georgia, serif'; ctx.fillStyle = '#c8ecd8';
  ctx.fillText('Click anywhere, or press Esc, to put it away.', 640, 560);
  ctx.restore();
  hotspots.add('close-overlay', 0, 56, 1280, 582, 'Put it away');
}

function drawEscapedView() {
  const ending = endingOf(state) || 'BLOOMED';
  ctx.save();
  ctx.fillStyle = 'rgba(6,35,28,0.94)';
  roundRectPath(ctx, 270, 88, 740, 110, 16); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#fdf6e0';
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText('YOU ESCAPED', 640, 146);
  ctx.font = 'italic 24px Georgia, serif'; ctx.fillStyle = '#ffd23f';
  ctx.fillText('— NIGHT BLOOM · ' + ending + ' ENDING —', 640, 182);
  ctx.save(); ctx.translate(640, 302); ctx.rotate(-0.12);
  ctx.strokeStyle = 'rgba(232,74,138,0.94)'; ctx.lineWidth = 6;
  roundRectPath(ctx, -200, -46, 400, 92, 10); ctx.stroke();
  ctx.lineWidth = 2.4; roundRectPath(ctx, -188, -35, 376, 70, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(232,74,138,0.94)'; ctx.font = '700 54px Georgia, serif'; ctx.textBaseline = 'middle';
  ctx.fillText(ending, 0, 3);
  ctx.restore();
  ctx.fillStyle = 'rgba(6,35,28,0.94)';
  roundRectPath(ctx, 370, 446, 540, 138, 16); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.stroke();
  const stars = state.hintsUsed === 0 && state.finishedInMs < 360000 ? 3 : state.hintsUsed <= 1 ? 2 : 1;
  ctx.font = '40px Georgia, serif'; ctx.fillStyle = '#ffd777';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 494);
  ctx.font = '600 22px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText(`Out in ${formatTime(state.finishedInMs)}  ·  ${state.clicks} clicks  ·  ${state.hintsUsed} hints  ·  bees ${state.bees.length}/3`, 640, 532);
  ctx.font = 'italic 18px Georgia, serif'; ctx.fillStyle = '#a8d8c0';
  ctx.fillText(ending === 'QUEEN BEE'
    ? 'Three glass bees rise with you into the dawn.'
    : 'She stays behind, still blooming. (3 glass bees hide a second ending.)', 640, 562);
  const bg = ctx.createLinearGradient(545, 592, 545, 634);
  bg.addColorStop(0, '#2e8a5b'); bg.addColorStop(1, '#17452c');
  ctx.fillStyle = bg; roundRectPath(ctx, 545, 592, 190, 42, 10); ctx.fill();
  ctx.strokeStyle = '#fdf6e0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fdf6e0'; ctx.font = '700 20px Georgia, serif';
  ctx.fillText('PLAY AGAIN', 640, 620);
  hotspots.add('reset', 545, 592, 190, 42, 'Play again');
  ctx.restore();
}

function frame() {
  const timeMs = now();
  dialRotations = dialRotations.map((r, i) => r + (dialTargets[i] - r) * (shot ? 1 : 0.22));
  if (state.lock3 && !shot) {
    doorOpen01 = Math.min(1, doorOpen01 + 0.008);
    if (doorOpen01 >= 1 && !state.escaped) finishEscape();
  }
  hotspots.clear();
  drawGlasshouse(ctx, state, timeMs, { doorOpen01, dialRotations });
  registerRoomHotspots();
  drawInventoryBar(ctx, state, (id, x, y, w, h, label) => hotspots.add(id, x, y, w, h, label));
  drawHud(timeMs);
  if (view === 'keypad') {
    const shakeX = timeMs < keypadShakeUntil ? Math.sin(timeMs / 28) * 7 : 0;
    drawKeypadOverlay(ctx, state, shakeX, keypadFlash,
      (id, x, y, w, h, label) => hotspots.add(id, x, y, w, h, label));
  } else if (view === 'dials') {
    drawDialOverlay(ctx, state, dialRotations,
      (id, x, y, w, h, label) => hotspots.add(id, x, y, w, h, label));
  } else if (view === 'note') drawNoteView();
  else if (view === 'escaped') drawEscapedView();
  drawFlyingItems(timeMs);
  drawToast(timeMs);
  if (hovered && view === 'room') {
    drawHoverHighlight(ctx, hovered, timeMs);
    drawTooltip(ctx, hovered, pointer.x, pointer.y);
  }
  requestAnimationFrame(frame);
}

// ---- screenshot stills (?shot=cover|keypad|dials|escaped) ----------------
// Deterministic mid-game states: the whole room with LOCK I open and a bee
// found, the keypad with note + specimen cards, the dials with the
// pollinated bloom, and the open door with the QUEEN BEE ending.

function setupShot(name) {
  frozenMs = 2600;
  state = freshState();
  state.startedAt = frozenMs - 112000;
  state.lastProgressAt = frozenMs;
  // play the real chain through the reducer — stills can never lie
  act('take-shears'); act('cut-vine-pot'); act('take-seed-key'); act('unlock-seed-cabinet');
  act('collect-bee', 'bee-window');
  state.clicks = 11;
  if (name === 'cover') {
    say('LOCK I is open. The note mentions the specimen cards…', 999);
    hovered = { id: 'keypad', x: KEYPAD_DEVICE.x, y: KEYPAD_DEVICE.y, w: KEYPAD_DEVICE.w, h: KEYPAD_DEVICE.h, label: '' };
    pointer = { x: 612, y: 495 };
  } else if (name === 'keypad') {
    state.keypadEntry = '24';
    state.clicks = 16; state.startedAt = frozenMs - 158000;
    view = 'keypad';
  } else if (name === 'dials' || name === 'escaped') {
    act('solve-keypad', '2479');
    act('plant-seeds'); act('fill-can'); act('water-sprout');
    act('feed-sprout'); act('pollinate-bloom'); act('fit-crank');
    state.dialSteps = [0, 1, 1]; // bee ✓ drop ✓ drop — one turn from bloom
    state.clicks = 29; state.startedAt = frozenMs - 264000;
    if (name === 'dials') view = 'dials';
    else {
      act('collect-bee', 'bee-grow'); act('collect-bee', 'bee-terrarium');
      state.dialSteps = [0, 1, 2];
      state.lock3 = true; act('escape');
      state.clicks = 34; state.finishedInMs = 288000;
      doorOpen01 = 1; view = 'escaped';
    }
  }
  dialRotations = state.dialSteps.map((s) => -s * Math.PI / 4);
  dialTargets = [...dialRotations];
}

if (shot) setupShot(shot);
else {
  state.startedAt = performance.now();
  state.lastProgressAt = state.startedAt;
  say('The glass is sweating. Someone locked you in with her moonflower. Get out.', 6);
}
frame();
