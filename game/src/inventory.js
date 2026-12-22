// inventory.js — the black bar along the bottom of the darkroom and the
// painted icons of the 10 things you can carry (8 slots: prints transform
// blank -> exposed -> developed in place). Pickups fly here in an arc;
// clicking the note or the developed print reads it again.

import { ITEM_NAMES } from './puzzles.js';
import { roundRectPath } from './input.js';

export const INVENTORY_BAR = { x: 0, y: 638, w: 1280, h: 82 };
export const SLOT_COUNT = 8;
export const SLOT = { w: 88, h: 62, gap: 8, firstX: 238, y: 648 };
export function slotRect(i) { return { x: SLOT.firstX + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h }; }

// Film-strip perforations — the room's signature, reused on HUD and bar.
export function drawFilmStrip(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#0a0505'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8dcc8';
  const step = 34;
  for (let sx = x + 8; sx < x + w - 14; sx += step) {
    roundRectPath(ctx, sx, y + h / 2 - 3, 16, 6, 2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state, registerHotspot) {
  const { y } = INVENTORY_BAR;
  const g = ctx.createLinearGradient(0, y, 0, 720);
  g.addColorStop(0, '#2a0d0d'); g.addColorStop(1, '#0d0404');
  ctx.fillStyle = g; ctx.fillRect(0, y, 1280, 82);
  drawFilmStrip(ctx, 0, y, 1280, 9);
  ctx.save();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 27px Georgia, serif'; ctx.fillStyle = '#f3e7d3';
  ctx.fillText('INVENTORY', 28, y + 38);
  ctx.font = 'italic 14.5px Georgia, serif'; ctx.fillStyle = '#c98a7a';
  ctx.fillText(state.selectedItem ? ITEM_NAMES[state.selectedItem] + ' in hand' : 'click an item to hold it', 30, y + 63);
  // silver moth counter, far right
  ctx.textAlign = 'right';
  ctx.font = '700 19px Georgia, serif'; ctx.fillStyle = '#dfe6ee';
  ctx.fillText('SILVER MOTHS  ' + state.moths.length + ' / 3', 1252, y + 38);
  ctx.font = 'italic 13.5px Georgia, serif'; ctx.fillStyle = '#9a7a72';
  ctx.fillText(state.moths.length === 3 ? 'they know the way out' : 'three hide in the red dark', 1252, y + 63);
  ctx.restore();

  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const item = state.inventory[i];
    const selected = item && item === state.selectedItem;
    ctx.save();
    const sg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    sg.addColorStop(0, selected ? '#fff6e0' : '#efe0c8');
    sg.addColorStop(1, selected ? '#f0d9a8' : '#d8c49c');
    ctx.fillStyle = sg;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = selected ? '#ff5a3c' : 'rgba(120,40,30,0.7)';
    ctx.lineWidth = selected ? 3 : 1.6; ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 24, 0.92);
      const label = ITEM_NAMES[item].toUpperCase();
      let size = 11.5;
      ctx.font = `700 ${size}px Georgia, serif`;
      while (ctx.measureText(label).width > r.w - 6 && size > 7.5) { size -= 0.5; ctx.font = `700 ${size}px Georgia, serif`; }
      ctx.fillStyle = '#2a1408'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, r.x + r.w / 2, r.y + 52);
      const readable = item === 'note' || item === 'developed-print';
      registerHotspot('item:' + item, r.x, r.y, r.w, r.h, readable ? 'Read the ' + ITEM_NAMES[item] : ITEM_NAMES[item]);
    } else {
      ctx.strokeStyle = 'rgba(120,40,30,0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 2, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(120,40,30,0.45)';
      ctx.font = '700 10.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('EMPTY', r.x + r.w / 2, r.y + r.h / 2 - 1);
    }
    ctx.restore();
  }
}

export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bottle = (color, label) => {
    ctx.fillStyle = color; roundRectPath(ctx, -13, -8, 26, 30, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRectPath(ctx, -13, -8, 26, 8, 4); ctx.fill();
    ctx.fillStyle = '#1c0d08'; ctx.fillRect(-6, -17, 12, 9);
    ctx.fillStyle = '#f3e7d3'; roundRectPath(ctx, -11, 2, 22, 15, 2); ctx.fill();
    ctx.fillStyle = '#7a1e12'; ctx.font = '700 8.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, 0, 13);
  };
  const paper = (fill, draw) => {
    ctx.fillStyle = fill; roundRectPath(ctx, -24, -18, 48, 36, 3); ctx.fill();
    ctx.strokeStyle = '#7a1e12'; ctx.lineWidth = 1.8; ctx.stroke(); draw();
  };
  if (item === 'tongs') {
    ctx.rotate(-0.35); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-28, -8); ctx.lineTo(24, 2); ctx.moveTo(-28, 10); ctx.lineTo(24, 2); ctx.stroke();
    ctx.fillStyle = '#8a2a1a'; roundRectPath(ctx, 18, -4, 14, 12, 3); ctx.fill();
    ctx.fillStyle = '#5a6068'; ctx.beginPath(); ctx.arc(-24, 1, 5, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'cabinet-key') {
    ctx.rotate(-0.35); ctx.strokeStyle = '#e3b34e'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(-17, 0, 10.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6.5, 0); ctx.lineTo(29, 0); ctx.stroke();
    ctx.lineWidth = 4.5; ctx.beginPath();
    ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.moveTo(28, 0); ctx.lineTo(28, 13); ctx.stroke();
  } else if (item === 'note') {
    paper('#fbf0d8', () => {
      ctx.strokeStyle = 'rgba(90,40,30,0.7)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-17, -8 + i * 8); ctx.lineTo(17 - i * 5, -8 + i * 8); ctx.stroke(); }
      ctx.fillStyle = '#b3392e'; ctx.beginPath(); ctx.arc(16, -13, 4.5, 0, Math.PI * 2); ctx.fill();
    });
  } else if (item === 'developer') bottle('#7a1e12', 'DEV');
  else if (item === 'fixer') bottle('#14505a', 'FIX');
  else if (item === 'blank-print') {
    paper('#fdfaf2', () => { ctx.fillStyle = 'rgba(180,160,130,0.5)'; ctx.font = 'italic 9px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('blank', 0, 3); });
  } else if (item === 'exposed-print') {
    paper('#e8d9b8', () => {
      ctx.fillStyle = 'rgba(120,60,40,0.35)';
      ctx.beginPath(); ctx.arc(-8, -4, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, 4, 9, 5, 0.4, 0, Math.PI * 2); ctx.fill();
    });
  } else if (item === 'developed-print') {
    paper('#14100e', () => {
      ctx.fillStyle = '#f3e7d3';
      ctx.beginPath(); ctx.arc(-13, -5, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#14100e'; ctx.beginPath(); ctx.arc(-10, -7, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dfe6ee';
      ctx.beginPath(); ctx.ellipse(2, 2, 9, 4.5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(2, 2, 9, 4.5, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f3e7d3'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(16, -6, 7, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(16, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    });
  } else if (item === 'glass-negative') {
    ctx.fillStyle = 'rgba(90,140,150,0.55)'; roundRectPath(ctx, -22, -17, 44, 34, 3); ctx.fill();
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(240,248,255,0.9)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-8, -4, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(9, 5, 9, 4.5, 0.4, 0, Math.PI * 2); ctx.stroke();
  } else if (item === 'crank') {
    ctx.rotate(0.3); ctx.strokeStyle = '#9aa2ae'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(-24, 12); ctx.lineTo(-6, 12); ctx.lineTo(-6, -8); ctx.lineTo(16, -8); ctx.stroke();
    ctx.fillStyle = '#7a2a1a'; roundRectPath(ctx, 12, -14, 20, 12, 5); ctx.fill();
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(-24, 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.arc(-24, 12, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// A silver moth, wings up — hidden three times in the room.
export function drawMoth(ctx, cx, cy, s, alpha = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = alpha;
  ctx.fillStyle = '#dfe6ee'; ctx.strokeStyle = 'rgba(90,110,130,0.8)'; ctx.lineWidth = 1.2;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(dir * s * 0.55, -s * 0.25, s * 0.62, s * 0.34, dir * -0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(dir * s * 0.45, s * 0.3, s * 0.48, s * 0.27, dir * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#8a97a8'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.16, s * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.quadraticCurveTo(-s * 0.4, -s * 0.95, -s * 0.65, -s * 0.85);
  ctx.moveTo(0, -s * 0.5); ctx.quadraticCurveTo(s * 0.4, -s * 0.95, s * 0.65, -s * 0.85); ctx.stroke();
  ctx.restore();
}
