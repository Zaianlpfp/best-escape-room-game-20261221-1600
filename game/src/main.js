// main.js — RED LIGHT: escape the last darkroom.
// One room, three locks, ten items, six plain-sight clues, two endings:
//   LOCK I   chemical cabinet (tongs -> film canister -> cabinet key)
//   LOCK II  keypad safe (note + hanging prints: exposure seconds in frame order)
//   LOCK III aperture dials (expose -> develop -> fix -> print shows moon·moth·eye)
// Plus 3 silver moths hidden in the red dark for the second ending.
// All rules live in puzzles.js (applyAction); this file is presentation:
// clicks, toasts, flying pickups, weighted dials, the door swinging open.
// Click to examine and use; hover names everything; H hints only once stuck.

import {
  freshState, applyAction, solveKeypadCode, dialsSolved, dialSymbolAt,
  ITEM_NAMES, endingOf,
} from './puzzles.js';
import {
  drawDarkroom, PRINTS, POSTER, ENLARGER, BENCH, CANISTER, CABINET, SAFE,
  DOOR, BLINDS, SHELF, TRAYS, SINK, JAR, SAFELIGHT, MOTH_SPOTS,
} from './room-art.js';
import { drawInventoryBar, drawItemIcon, drawFilmStrip, slotRect } from './inventory.js';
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
  if (!act('unlock-cabinet').ok) return wrong('Locked. The keyhole is brass — something in this room is brass too.');
  sfx.playLockClunk(); progress();
  collectItem('note', CABINET.x + 70, CABINET.y + 180);
  collectItem('developer', CABINET.x + 120, CABINET.y + 180);
  collectItem('blank-print', CABINET.x + 170, CABINET.y + 180);
  say('LOCK I clicks open: a photographer’s note, developer, and one blank print.', 5);
  setTimeout(() => { if (view === 'room' && !shot) { noteKind = 'note'; view = 'note'; } }, 700);
}

function solveKeypad() {
  act('solve-keypad', state.keypadEntry);
  keypadFlash = 'good'; sfx.playLockClunk(); progress();
  setTimeout(() => {
    if (shot) return;
    view = 'room'; keypadFlash = null;
    collectItem('fixer', SAFE.x + 60, SAFE.y + 150);
    collectItem('crank', SAFE.x + 120, SAFE.y + 150);
    collectItem('glass-negative', SAFE.x + 180, SAFE.y + 150);
    say('LOCK II opens — fixer, an aperture crank, and a glass negative.', 5);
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
  if (!res.ok) return;
  dialTargets[index] -= direction * Math.PI / 4;
  sfx.playRatchet();
  if (res.event === 'lock3') {
    progress();
    setTimeout(() => {
      if (shot) return;
      view = 'room'; sfx.playMorning(); sfx.playLockClunk();
      say('Moon, moth, eye — LOCK III turns. Morning is on the other side.', 6);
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
  say('The safelight is on. Someone locked you in with their last print. Get out.', 5.5);
}

// ---- click actions: 16 room hotspots + 3 hidden moths = 19 ----------------

const actions = {
  prints() {
    sfx.playClick();
    say(state.hasNote
      ? 'FOX 8s frame 3 · OWL 3s frame 1 · MOTH 6s frame 4 · HARE 5s frame 2. In frame order…'
      : 'Four prints drying: a fox, an owl, a moth, a hare. Each marked with seconds and a frame number.');
  },
  poster() { sfx.playClick(); say('“DEVELOPER BEFORE FIXER — or the image dies. NO WHITE LIGHT.”'); },
  enlarger() {
    if (state.exposed) return say('The print is exposed. Now it wants the trays — developer first.');
    const res = act('expose-print');
    if (res.ok) {
      sfx.playShutter(); progress();
      collectItem('exposed-print', ENLARGER.x + 80, ENLARGER.y + 100);
      say('Shutter. The glass negative burns its secret into the blank print.', 5);
    } else if (res.event === 'need-negative') wrong('An enlarger with nothing to enlarge. It wants a glass negative.');
    else wrong('No blank print under the lens. The cabinet keeps the paper.');
  },
  tongs() {
    if (!act('take-tongs').ok) return;
    collectItem('tongs', BENCH.x + 120, BENCH.y - 14); progress();
    say('Taken: print tongs, stiff with age. They could pry something rusted.');
  },
  canister() {
    if (state.hasKey) return say('The film canister is empty. 1962, and whatever it held is yours now.');
    if (state.canisterOpen) {
      act('take-key');
      collectItem('cabinet-key', CANISTER.x + CANISTER.w / 2, CANISTER.y + 8); progress();
      return say('A brass cabinet key, hidden where the film should be. LOCK I is brass, too.');
    }
    const res = act('open-canister');
    if (res.ok) { sfx.playPryLid(); progress(); say('The tongs bite, the rust gives. Something brass glints inside…'); }
    else wrong('Rusted shut since 1962. You need leverage — print tongs.');
  },
  bench() { sfx.playClick(); say('The work bench: test strips, chemical stains, and whatever the canister hides.'); },
  cabinet() {
    if (state.lock1) return say('The chemical cabinet stands open: note read, developer and blank print taken.');
    unlockCabinet();
  },
  keypad() {
    if (state.lock2) return say('LOCK II is open. The display rests at OPEN.');
    view = 'keypad'; sfx.playClick();
    if (!state.hasNote) say('Four digits. Something hanging in this room must know them.');
  },
  door() {
    sfx.playClick();
    const left = [!state.lock1 && 'I · chemical cabinet', !state.lock2 && 'II · keypad safe', !state.lock3 && 'III · aperture dials'].filter(Boolean);
    say(left.length ? `The darkroom door. Still locked: ${left.join('  ·  ')}.` : 'The door stands open.');
  },
  dials() {
    if (state.lock3) return say('LOCK III is open. The dials rest at moon, moth, eye.');
    if (!state.crankFitted) {
      const res = act('fit-crank');
      if (res.ok) { sfx.playRatchet(); progress(); say('The aperture crank seats with a clunk. Click the dials to turn them.'); }
      else wrong('Three aperture dials, no handle. An aperture crank would fit that socket.');
      return;
    }
    view = 'dials'; sfx.playClick();
    if (!state.hasDeveloped) say('Moon? Moth? Eye? Guessing is for people who never develop anything.');
  },
  trays() {
    if (state.hasDeveloped) { noteKind = 'developed'; view = 'note'; sfx.playClick(); return; }
    if (state.inDeveloper) {
      const res = act('fix-print');
      if (res.ok) {
        sfx.playPour(); progress();
        collectItem('developed-print', TRAYS.x + 180, TRAYS.y + 70);
        say('Fixed. The image holds: MOON · MOTH · EYE. The print knew the door.', 6);
        setTimeout(() => { if (view === 'room' && !shot) { noteKind = 'developed'; view = 'note'; } }, 800);
      } else wrong('It is surfacing in the developer — but you have no fixer to hold it. The safe…');
      return;
    }
    if (state.exposed && state.devPoured) {
      act('develop-print'); sfx.playPour(); progress();
      say('The exposed print slides into the developer. Something is surfacing… click the trays to fix it.', 6);
      return;
    }
    if (!state.devPoured && state.hasDeveloper) {
      act('pour-developer'); sfx.playPour(); progress();
      say(state.exposed ? 'Developer poured. Slide the exposed print in.' : 'Developer poured, amber and patient. It wants an exposed print.');
      return;
    }
    if (!state.hasDeveloper) return wrong('Two empty trays, labelled 1 DEVELOPER and 2 FIXER. The cabinet keeps the chemicals.');
    wrong('Developer is ready. Expose a print under the enlarger first — negative, blank paper, shutter.');
  },
  blinds() { sfx.playClick(); say('Blackout blinds. Morning presses its face to the slits, patient as water.'); },
  shelf() { sfx.playClick(); say('DEV · FIX · STOP · H₂O. The working bottles are locked away — these are dregs.'); },
  sink() { sfx.playClick(); say('“Wash prints, not hands.” The tap drips in a rhythm almost like counting.'); },
  jar() { sfx.playClick(); say('A specimen jar, labelled “V. — 1962”. Whatever was in it left long ago.'); },
  safelight() { sfx.playClick(); say('The red safelight. Everything you can see, you see by its mercy.'); },
  hint() { say(requestHint(state, now()), 6); sfx.playClick(); },
  reset() { resetGame(); },
};

function collectMoth(id) {
  const res = act('collect-moth', id);
  if (!res.ok) return false;
  sfx.playMoth(); progress();
  say(state.moths.length === 3
    ? 'The third silver moth. They circle once, together, toward the door.'
    : `A silver moth, alive in the red dark. ${state.moths.length} of 3 found.`, 5);
  return true;
}

function handleHotspot(spot, event) {
  state.clicks++;
  sfx.ensureAudio();
  const id = spot.id;
  if (id.startsWith('key:')) return pressKeypadKey(id.slice(4));
  if (id.startsWith('dial:')) return turnDial(Number(id.slice(5)), event && event.button === 2 ? -1 : 1);
  if (id.startsWith('moth-')) return collectMoth(id);
  if (id.startsWith('item:')) {
    const item = id.slice(5);
    if (item === 'note') { noteKind = 'note'; view = 'note'; sfx.playClick(); return; }
    if (item === 'developed-print') { noteKind = 'developed'; view = 'note'; sfx.playClick(); return; }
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
  add('prints', PRINTS, 'Prints hanging to dry — read the seconds');
  add('poster', POSTER, 'Poster: DEVELOPER BEFORE FIXER');
  add('enlarger', ENLARGER, state.exposed ? 'Enlarger — print exposed' : 'Enlarger — expose a print');
  if (!state.hasTongs) add('tongs', { x: BENCH.x + 70, y: BENCH.y - 48, w: 104, h: 46 }, 'Take the print tongs');
  add('canister', { x: CANISTER.x - 6, y: CANISTER.y - 14, w: CANISTER.w + 12, h: CANISTER.h + 20 },
    state.canisterOpen && !state.hasKey ? 'Take the brass key' : 'Rusted film canister · 1962');
  add('bench', BENCH, 'The work bench');
  add('cabinet', CABINET, state.lock1 ? 'Chemical cabinet — open' : 'Chemical cabinet — LOCK I');
  add('keypad', KEYPAD_DEVICE, state.lock2 ? 'Keypad safe — OPEN' : 'Keypad safe — LOCK II');
  add('door', { x: DOOR.x + 12, y: DOOR.y + 12, w: DOOR.w - 24, h: 240 }, 'Darkroom door — three locks');
  add('dials', DIAL_CONSOLE, state.lock3 ? 'Aperture dials — OPEN' : 'Aperture dials — LOCK III');
  add('blinds', BLINDS, 'Blackout blinds');
  add('shelf', { x: SHELF.x, y: SHELF.y - 34, w: SHELF.w, h: 70 }, 'Chemical shelf');
  add('trays', TRAYS, state.inDeveloper ? 'Trays — fix the print!' : 'Developing trays — DEV then FIX');
  add('sink', SINK, 'Sink — wash prints, not hands');
  add('jar', JAR, 'Specimen jar · V. 1962');
  add('safelight', { x: SAFELIGHT.x - 8, y: SAFELIGHT.y - 6, w: 50, h: 50 }, 'The red safelight');
  // hidden moths last: topmost, small, easy to miss — that is the game
  for (const [id, r] of Object.entries(MOTH_SPOTS)) {
    if (!state.moths.includes(id)) add(id, r, 'Something silver stirs…');
  }
}

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

function drawHud(timeMs) {
  const g = ctx.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, '#33120e'); g.addColorStop(1, '#1c0a08');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 56);
  drawFilmStrip(ctx, 0, 47, 1280, 9);
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillStyle = '#fbf0d8';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('RED LIGHT', 28, 20);
  ctx.font = 'italic 14.5px Georgia, serif'; ctx.fillStyle = '#d8a08a';
  ctx.fillText('escape the last darkroom', 30, 40);
  [['I', state.lock1], ['II', state.lock2], ['III', state.lock3]].forEach(([label, open], i) => {
    const x = 470 + i * 86;
    ctx.fillStyle = open ? '#1d4a2e' : '#3d1410';
    roundRectPath(ctx, x, 9, 74, 32, 8); ctx.fill();
    ctx.strokeStyle = open ? '#7dd87d' : '#ff5a3c'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = open ? '#9fe89f' : '#ffb8a0';
    ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText((open ? '✓ ' : '✕ ') + label, x + 37, 26);
  });
  const elapsed = state.escaped ? state.finishedInMs : timeMs - state.startedAt;
  ctx.textAlign = 'right'; ctx.fillStyle = '#fbf0d8';
  ctx.font = '700 24px "Courier New", monospace';
  ctx.fillText(formatTime(elapsed), 952, 26);
  ctx.font = '600 16px Georgia, serif'; ctx.fillStyle = '#d8a08a';
  ctx.fillText(state.clicks + ' clicks', 1052, 26);
  for (const [id, x, label] of [['hint', 1072, 'HINT'], ['reset', 1148, 'RESET']]) {
    const bg = ctx.createLinearGradient(x, 9, x, 41);
    bg.addColorStop(0, '#fbf0d8'); bg.addColorStop(1, '#d8c49c');
    ctx.fillStyle = bg; roundRectPath(ctx, x, 9, 68, 32, 8); ctx.fill();
    ctx.strokeStyle = '#a03a28'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#2a1408'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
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
  ctx.fillStyle = 'rgba(28,10,8,0.95)';
  roundRectPath(ctx, x, y, w, 38, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,176,58,0.9)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#fbf0d8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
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
    ctx.save(); ctx.shadowColor = 'rgba(255,200,130,0.95)'; ctx.shadowBlur = 16;
    drawItemIcon(ctx, f.item, x, y, 1.15 - t * 0.15);
    ctx.restore();
  }
}

function drawNoteView() {
  ctx.fillStyle = 'rgba(12,4,4,0.78)'; ctx.fillRect(0, 56, 1280, 582);
  drawPinnedLetter(ctx, 500, 118, -0.02, noteKind);
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'italic 18px Georgia, serif'; ctx.fillStyle = '#e8cdb8';
  ctx.fillText('Click anywhere, or press Esc, to put it away.', 640, 560);
  ctx.restore();
  hotspots.add('close-overlay', 0, 56, 1280, 582, 'Put it away');
}

function drawEscapedView() {
  const ending = endingOf(state) || 'DEVELOPED';
  ctx.save();
  ctx.fillStyle = 'rgba(28,10,8,0.93)';
  roundRectPath(ctx, 270, 88, 740, 110, 16); ctx.fill();
  ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#fbf0d8';
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText('YOU ESCAPED', 640, 146);
  ctx.font = 'italic 24px Georgia, serif'; ctx.fillStyle = '#ffb03a';
  ctx.fillText('— RED LIGHT · ' + ending + ' ENDING —', 640, 182);
  ctx.save(); ctx.translate(640, 302); ctx.rotate(-0.12);
  ctx.strokeStyle = 'rgba(255,90,60,0.94)'; ctx.lineWidth = 6;
  roundRectPath(ctx, -200, -46, 400, 92, 10); ctx.stroke();
  ctx.lineWidth = 2.4; roundRectPath(ctx, -188, -35, 376, 70, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,90,60,0.94)'; ctx.font = '700 54px Georgia, serif'; ctx.textBaseline = 'middle';
  ctx.fillText(ending === 'SILVER MOTH' ? 'SILVER MOTH' : 'DEVELOPED', 0, 3);
  ctx.restore();
  ctx.fillStyle = 'rgba(28,10,8,0.93)';
  roundRectPath(ctx, 370, 446, 540, 138, 16); ctx.fill();
  ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 2.5; ctx.stroke();
  const stars = state.hintsUsed === 0 && state.finishedInMs < 360000 ? 3 : state.hintsUsed <= 1 ? 2 : 1;
  ctx.font = '40px Georgia, serif'; ctx.fillStyle = '#ffd777';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 494);
  ctx.font = '600 22px Georgia, serif'; ctx.fillStyle = '#fbf0d8';
  ctx.fillText(`Out in ${formatTime(state.finishedInMs)}  ·  ${state.clicks} clicks  ·  ${state.hintsUsed} hints  ·  moths ${state.moths.length}/3`, 640, 532);
  ctx.font = 'italic 18px Georgia, serif'; ctx.fillStyle = '#d8a08a';
  ctx.fillText(ending === 'SILVER MOTH'
    ? 'Three silver moths rise with you into the morning.'
    : 'The last print stays behind, still looking back. (3 moths hide a second ending.)', 640, 562);
  const bg = ctx.createLinearGradient(545, 592, 545, 634);
  bg.addColorStop(0, '#c4453a'); bg.addColorStop(1, '#7a1e12');
  ctx.fillStyle = bg; roundRectPath(ctx, 545, 592, 190, 42, 10); ctx.fill();
  ctx.strokeStyle = '#fbf0d8'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fbf0d8'; ctx.font = '700 20px Georgia, serif';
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
  drawDarkroom(ctx, state, timeMs, { doorOpen01, dialRotations });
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
// Deterministic mid-game states: the whole room with LOCK I open and a moth
// found, the keypad with note + prints, the dials with the developed print,
// and the open door with the SILVER MOTH ending.

function setupShot(name) {
  frozenMs = 2600;
  state = freshState();
  state.startedAt = frozenMs - 112000;
  state.lastProgressAt = frozenMs;
  // play the real chain through the reducer — stills can never lie
  act('take-tongs'); act('open-canister'); act('take-key'); act('unlock-cabinet');
  act('collect-moth', 'moth-blinds');
  state.clicks = 11;
  if (name === 'cover') {
    say('LOCK I is open. The note mentions the hanging prints…', 999);
    hovered = { id: 'keypad', x: KEYPAD_DEVICE.x, y: KEYPAD_DEVICE.y, w: KEYPAD_DEVICE.w, h: KEYPAD_DEVICE.h, label: '' };
    pointer = { x: 612, y: 495 };
  } else if (name === 'keypad') {
    state.keypadEntry = '35';
    state.clicks = 16; state.startedAt = frozenMs - 158000;
    view = 'keypad';
  } else if (name === 'dials' || name === 'escaped') {
    act('solve-keypad', '3586');
    act('expose-print'); act('pour-developer'); act('develop-print'); act('fix-print');
    act('fit-crank');
    state.dialSteps = [0, 1, 3]; // moon ✓ moth ✓ key — one turn from eye
    state.clicks = 27; state.startedAt = frozenMs - 264000;
    if (name === 'dials') view = 'dials';
    else {
      act('collect-moth', 'moth-enlarger'); act('collect-moth', 'moth-jar');
      state.dialSteps = [0, 1, 2];
      state.lock3 = true; act('escape');
      state.clicks = 31; state.finishedInMs = 288000;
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
  say('The safelight is on. Someone locked you in with their last print. Get out.', 6);
}
frame();
