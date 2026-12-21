// inventory.js — the ink-navy bar along the bottom of the room and the little
// painted icons of everything the night clerk can carry. Picked-up items fly
// here in an arc (main.js animates them); clicking a slot selects it, clicking
// the postmaster's letter or the route card reads it again.

import { ITEM_NAMES } from './puzzles.js';
import { roundRectPath } from './input.js';

export const INVENTORY_BAR = { x: 0, y: 638, w: 1280, h: 82 };
export const SLOT_COUNT = 6;
export const SLOT = { w: 104, h: 62, gap: 12, firstX: 262, y: 648 };

export function slotRect(index) {
  return { x: SLOT.firstX + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

// Diagonal airmail stripes — the room's signature, reused on the HUD and bar.
export function drawAirmailStripes(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#f6efdd';
  ctx.fillRect(x, y, w, h);
  const step = h * 2.4;
  for (let sx = x - h * 2; sx < x + w + h * 2; sx += step) {
    ctx.fillStyle = '#b3392e';
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + h, y);
    ctx.lineTo(sx + h * 1.8, y);
    ctx.lineTo(sx + h * 0.8, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#274b7a';
    ctx.beginPath();
    ctx.moveTo(sx + h * 1.2, y + h);
    ctx.lineTo(sx + h * 2.2, y);
    ctx.lineTo(sx + h * 3.0, y);
    ctx.lineTo(sx + h * 2.0, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state, registerHotspot) {
  const { y } = INVENTORY_BAR;
  const grad = ctx.createLinearGradient(0, y, 0, 720);
  grad.addColorStop(0, '#2c3d5c');
  grad.addColorStop(0.12, '#22304a');
  grad.addColorStop(1, '#141e30');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, 1280, 82);
  drawAirmailStripes(ctx, 0, y, 1280, 7);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 27px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#f6efdd';
  ctx.fillText('INVENTORY', 30, y + 36);
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillStyle = '#a9b8cf';
  ctx.fillText(state.selectedItem ? ITEM_NAMES[state.selectedItem] + ' in hand' : 'click an item to hold it', 32, y + 62);
  ctx.restore();

  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const item = state.inventory[i];
    const selected = item && item === state.selectedItem;
    ctx.save();
    // each slot is a little cream envelope
    const slotGrad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    slotGrad.addColorStop(0, selected ? '#fff8e6' : '#efe3c8');
    slotGrad.addColorStop(1, selected ? '#f3dfae' : '#ddcda6');
    ctx.fillStyle = slotGrad;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e05a4a' : 'rgba(39,75,122,0.65)';
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.stroke();
    // envelope flap lines
    ctx.strokeStyle = 'rgba(39,75,122,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(r.x + 3, r.y + 4);
    ctx.lineTo(r.x + r.w / 2, r.y + 20);
    ctx.lineTo(r.x + r.w - 3, r.y + 4);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 25, 1);
      const label = ITEM_NAMES[item].toUpperCase();
      let labelSize = 12;
      ctx.font = `700 ${labelSize}px Georgia, serif`;
      while (ctx.measureText(label).width > r.w - 8 && labelSize > 8) {
        labelSize -= 0.5;
        ctx.font = `700 ${labelSize}px Georgia, serif`;
      }
      ctx.fillStyle = '#22304a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, r.x + r.w / 2, r.y + 52);
      const readable = item === 'postmasters-letter' || item === 'route-card';
      registerHotspot('item:' + item, r.x, r.y, r.w, r.h,
        readable ? 'Read the ' + ITEM_NAMES[item] : ITEM_NAMES[item]);
    } else {
      ctx.strokeStyle = 'rgba(39,75,122,0.30)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 2, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(39,75,122,0.35)';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EMPTY', r.x + r.w / 2, r.y + r.h / 2 - 1);
    }
    ctx.restore();
  }
}

// Painted icons, drawn around (cx, cy) at the given scale. The room reuses
// these for the opener on the desk and the key inside the parcel.
export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (item === 'letter-opener') {
    ctx.rotate(-0.45);
    // brass handle with a red enamel dot
    ctx.fillStyle = '#8a611f';
    roundRectPath(ctx, -30, -6, 24, 12, 6); ctx.fill();
    ctx.fillStyle = '#c9973f';
    roundRectPath(ctx, -29, -5, 22, 5, 3); ctx.fill();
    ctx.fillStyle = '#b3392e';
    ctx.beginPath(); ctx.arc(-19, 0, 3.4, 0, Math.PI * 2); ctx.fill();
    // steel blade
    const blade = ctx.createLinearGradient(0, -6, 0, 6);
    blade.addColorStop(0, '#e8edf3');
    blade.addColorStop(0.5, '#aeb9c6');
    blade.addColorStop(1, '#7e8a99');
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(24, -3.4);
    ctx.lineTo(33, 0);
    ctx.lineTo(24, 3.4);
    ctx.lineTo(-6, 5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(34,48,74,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (item === 'brass-key') {
    ctx.rotate(-0.35);
    ctx.strokeStyle = '#e3b34e';
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(-17, 0, 10.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c9973f';
    ctx.beginPath(); ctx.moveTo(-6.5, 0); ctx.lineTo(29, 0); ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(18, 0); ctx.lineTo(18, 10);
    ctx.moveTo(28, 0); ctx.lineTo(28, 13);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-17, 0, 10.5, Math.PI * 0.9, Math.PI * 1.55); ctx.stroke();
  } else if (item === 'postmasters-letter') {
    ctx.rotate(-0.07);
    // envelope with a red stamp and a broken wax seal
    ctx.fillStyle = '#fbf4df';
    roundRectPath(ctx, -26, -17, 52, 34, 3); ctx.fill();
    ctx.strokeStyle = '#274b7a';
    ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(39,75,122,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-26, -15); ctx.lineTo(0, 3); ctx.lineTo(26, -15);
    ctx.stroke();
    ctx.fillStyle = '#b3392e';
    ctx.fillRect(14, -14, 9, 11);
    ctx.fillStyle = '#f6efdd';
    ctx.font = '700 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('M', 18.5, -5.5);
    ctx.fillStyle = '#8c2f1d';
    ctx.beginPath(); ctx.arc(0, 6, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(-2, 4, 2, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'machine-oil') {
    ctx.fillStyle = '#2e5f5a';
    roundRectPath(ctx, -13, -3, 26, 23, 4); ctx.fill();
    ctx.fillStyle = '#3f7d76';
    roundRectPath(ctx, -13, -3, 26, 7, 3); ctx.fill();
    ctx.strokeStyle = '#c8d6d2';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(20, -21); ctx.stroke();
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(-6, -8, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6efdd';
    ctx.font = '700 10.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 13);
  } else if (item === 'crank') {
    ctx.rotate(0.3);
    ctx.strokeStyle = '#5a6b80';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-24, 12); ctx.lineTo(-6, 12); ctx.lineTo(-6, -8); ctx.lineTo(16, -8);
    ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    roundRectPath(ctx, 12, -14, 20, 12, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRectPath(ctx, 14, -13, 16, 4, 2); ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(-24, 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22304a';
    ctx.beginPath(); ctx.arc(-24, 12, 3, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'route-card') {
    ctx.rotate(0.05);
    ctx.fillStyle = '#fbf4df';
    roundRectPath(ctx, -27, -18, 54, 36, 3); ctx.fill();
    ctx.strokeStyle = '#b3392e';
    ctx.lineWidth = 1.8; ctx.stroke();
    // dashed delivery route with three stops
    ctx.strokeStyle = '#274b7a';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(-19, 9);
    ctx.quadraticCurveTo(-8, -11, 2, 2);
    ctx.quadraticCurveTo(10, 11, 19, -8);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [px, py, col] of [[-19, 9, '#b3392e'], [2, 2, '#c9973f'], [19, -8, '#2e5f5a']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fbf4df';
      ctx.beginPath(); ctx.arc(px, py, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#22304a';
    ctx.font = '700 7.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROUTE', 0, -12);
  }
  ctx.restore();
}
