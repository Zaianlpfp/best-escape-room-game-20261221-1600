// inventory.js — the brass-bound bar along the bottom of the room and the
// little painted icons of everything the player can carry. Picked-up items
// fly here in an arc (main.js animates them); clicking a slot selects it,
// clicking the torn note reads it again.

import { ITEM_NAMES } from './puzzles.js';
import { roundRectPath } from './input.js';

export const INVENTORY_BAR = { x: 0, y: 638, w: 1280, h: 82 };
export const SLOT_COUNT = 6;
export const SLOT = { w: 86, h: 62, gap: 12, firstX: 252, y: 648 };

export function slotRect(index) {
  return { x: SLOT.firstX + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

export function drawInventoryBar(ctx, state, registerHotspot) {
  const { y } = INVENTORY_BAR;
  const grad = ctx.createLinearGradient(0, y, 0, 720);
  grad.addColorStop(0, '#2b1d10');
  grad.addColorStop(0.12, '#3d2812');
  grad.addColorStop(1, '#170e05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, 1280, 82);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(0, y, 1280, 3);
  ctx.fillStyle = 'rgba(255,220,150,0.25)';
  ctx.fillRect(0, y + 3, 1280, 1);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 25px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#e8c476';
  ctx.fillText('INVENTORY', 34, y + 34);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#b39a68';
  ctx.fillText(state.selectedItem ? ITEM_NAMES[state.selectedItem] + ' in hand' : 'click an item to hold it', 34, y + 60);
  ctx.restore();

  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const item = state.inventory[i];
    const selected = item && item === state.selectedItem;
    ctx.save();
    const slotGrad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    slotGrad.addColorStop(0, selected ? '#5a3d16' : '#241708');
    slotGrad.addColorStop(1, selected ? '#3a2708' : '#120a03');
    ctx.fillStyle = slotGrad;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd777' : 'rgba(201,151,63,0.55)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 24, 1);
      ctx.font = '600 12.5px Georgia, serif';
      ctx.fillStyle = '#f0d9a0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ITEM_NAMES[item], r.x + r.w / 2, r.y + 51);
      registerHotspot('item:' + item, r.x, r.y, r.w, r.h,
        item === 'torn-note' ? 'Read the Torn Note' : ITEM_NAMES[item]);
    } else {
      ctx.strokeStyle = 'rgba(201,151,63,0.16)';
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 13, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Painted icons, drawn around (cx, cy) at the given scale. The room reuses
// these for the screwdriver on the desk and the key inside the vent.
export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (item === 'screwdriver') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8c2f1d';
    roundRectPath(ctx, -26, -6, 26, 12, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRectPath(ctx, -24, -5, 22, 4, 2); ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(0, -5, 6, 10);
    ctx.strokeStyle = '#d9dee6';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.strokeStyle = '#8d97a5';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(30, 2); ctx.stroke();
  } else if (item === 'brass-key') {
    ctx.rotate(-0.35);
    ctx.strokeStyle = '#e3b34e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-16, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c9973f';
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(28, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(18, 0); ctx.lineTo(18, 10);
    ctx.moveTo(27, 0); ctx.lineTo(27, 13);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-16, 0, 10, Math.PI * 0.9, Math.PI * 1.5); ctx.stroke();
  } else if (item === 'torn-note') {
    ctx.rotate(-0.08);
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.moveTo(-17, -20); ctx.lineTo(12, -20); ctx.lineTo(19, -12);
    ctx.lineTo(15, 20); ctx.lineTo(-8, 16); ctx.lineTo(-18, 20);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b39a68'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,64,32,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-12, -11 + i * 8);
      ctx.lineTo(10 - (i % 2) * 5, -11 + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#8c2f1d';
    ctx.beginPath(); ctx.arc(9, 12, 5, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'oil-can') {
    ctx.fillStyle = '#5d707c';
    roundRectPath(ctx, -13, -4, 26, 24, 4); ctx.fill();
    ctx.fillStyle = '#7e95a3';
    roundRectPath(ctx, -13, -4, 26, 7, 3); ctx.fill();
    ctx.strokeStyle = '#aebfca';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(20, -22); ctx.stroke();
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(-6, -9, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c476';
    ctx.font = '700 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 12);
  } else if (item === 'crank') {
    ctx.rotate(0.3);
    ctx.strokeStyle = '#9aa7b4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-24, 12); ctx.lineTo(-6, 12); ctx.lineTo(-6, -8); ctx.lineTo(16, -8);
    ctx.stroke();
    ctx.fillStyle = '#6d4a1f';
    roundRectPath(ctx, 12, -14, 20, 12, 5); ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(-24, 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3d16';
    ctx.beginPath(); ctx.arc(-24, 12, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
