// hints.js — help that stays silent until the player is actually stuck:
// a hint unlocks only after 45 seconds without progress, or 3 wrong clicks
// since the last progress. Asking early just gets a patient refusal.

import { STAGE_HINTS, stageOf } from './puzzles.js';

export const STALL_MS = 45000;
export const WRONG_CLICK_LIMIT = 3;

export function noteProgress(state, now) {
  state.lastProgressAt = now;
  state.wrongClicks = 0;
}

export function hintUnlocked(state, now) {
  return now - state.lastProgressAt >= STALL_MS || state.wrongClicks >= WRONG_CLICK_LIMIT;
}

export function requestHint(state, now) {
  if (state.escaped) return 'You are already out. The glasshouse keeps blooming without you.';
  if (!hintUnlocked(state, now)) {
    const wait = Math.max(0, Math.ceil((STALL_MS - (now - state.lastProgressAt)) / 1000));
    return `The leaves keep their counsel a little longer… (hint in ${wait}s, or after ${WRONG_CLICK_LIMIT} wrong tries)`;
  }
  state.hintsUsed++;
  state.lastProgressAt = now; // next hint must be earned again
  state.wrongClicks = 0;
  return STAGE_HINTS[Math.min(stageOf(state), STAGE_HINTS.length - 1)];
}
