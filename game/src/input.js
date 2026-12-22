// input.js — pointer and keyboard plumbing. The room is one canvas; every
// clickable thing registers a hotspot rectangle with a label and an action.
// Hover shows an acid-yellow outline plus a tooltip; clicks dispatch to
// the topmost hotspot under the pointer.

export function createHotspotRegistry() {
  const spots = [];
  return {
    clear() { spots.length = 0; },
    add(id, x, y, w, h, label, action) {
      spots.push({ id, x, y, w, h, label, action });
    },
    at(px, py) {
      for (let i = spots.length - 1; i >= 0; i--) {
        const s = spots[i];
        if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return s;
      }
      return null;
    },
  };
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function drawHoverHighlight(ctx, spot, timeMs) {
  if (!spot) return;
  const pulse = 0.65 + 0.35 * Math.sin(timeMs / 220);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 210, 63, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255, 210, 63, 0.8)';
  ctx.shadowBlur = 12;
  roundRectPath(ctx, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawTooltip(ctx, spot, px, py) {
  if (!spot || !spot.label) return;
  ctx.save();
  ctx.font = '600 16px Georgia, "Times New Roman", serif';
  const w = ctx.measureText(spot.label).width + 22;
  const x = Math.min(Math.max(8, px + 16), 1280 - w - 8);
  const y = Math.max(62, py - 44);
  ctx.fillStyle = 'rgba(8, 34, 28, 0.96)';
  ctx.strokeStyle = 'rgba(255, 210, 63, 0.95)';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x, y, w, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fdf6e0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spot.label, x + w / 2, y + 16);
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
