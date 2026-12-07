// Context-sensitive antique brass spyglass/gear/speech cursor and non-overlapping verb plaque.

import { renderRelicIcon } from './inventory.js';

export function createContextCursor() {
  return {
    x: 640,
    y: 400,
    visible: true,
    mode: 'walk',
    verb: 'WALK',
    label: 'WALK',
    anchorTopY: null,
    selectedItemId: null,
    clickRipple: 0,
    rippleX: 640,
    rippleY: 400,
  };
}

export function formatCursorVerbFeedback(cursor, x, y, feedback, selectedItemId) {
  cursor.x = x;
  cursor.y = y;
  cursor.visible = true;
  cursor.mode = feedback.mode;
  cursor.verb = feedback.verb;
  cursor.label = feedback.label;
  cursor.anchorTopY = feedback.anchorTopY ?? null;
  cursor.selectedItemId = selectedItemId;
}

export function triggerCursorRipple(cursor, x, y) {
  cursor.rippleX = x;
  cursor.rippleY = y;
  cursor.clickRipple = 1.0;
}

export function renderBrassContextCursor(ctx, cursor, time) {
  if (!cursor.visible) return;

  ctx.save();
  if (cursor.clickRipple > 0.02) {
    const r = 8 + (1 - cursor.clickRipple) * 28;
    ctx.strokeStyle = `rgba(255, 224, 138, ${cursor.clickRipple * 0.85})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cursor.rippleX, cursor.rippleY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const x = cursor.x;
  const y = cursor.y;
  const active = cursor.mode !== 'walk';

  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(7, 10, 17, 0.78)';
  ctx.beginPath();
  ctx.arc(2, 2, active ? 15 : 10, 0, Math.PI * 2);
  ctx.fill();

  const ringColor = cursor.mode === 'talk' ? '#8ce8dc' : cursor.mode === 'exit' ? '#ffd980' : '#f4c76e';
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = active ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, active ? 14 : 9, 0, Math.PI * 2);
  ctx.stroke();

  if (cursor.mode === 'inspect') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 4.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (cursor.mode === 'talk') {
    ctx.fillStyle = '#8ce8dc';
    ctx.beginPath();
    ctx.roundRect(-6, -5, 12, 8, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(-5, 7);
    ctx.lineTo(2, 3);
    ctx.fill();
  } else if (cursor.mode === 'exit') {
    ctx.fillStyle = '#ffd980';
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -5.5);
    ctx.lineTo(-1.5, 0);
    ctx.lineTo(-4, 5.5);
    ctx.closePath();
    ctx.fill();
  } else if (cursor.mode === 'interact' || cursor.mode === 'use-on') {
    ctx.save();
    ctx.rotate(time * 1.4);
    ctx.fillStyle = '#fff1c1';
    for (let k = 0; k < 4; k += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(2.4, -3);
      ctx.lineTo(-2.4, -3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#f6e8c8';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
  }

  // Upright painted carried-relic medallion floating beside cursor
  if (cursor.selectedItemId) {
    ctx.save();
    ctx.translate(-24, -22);
    ctx.fillStyle = 'rgba(13, 19, 30, 0.94)';
    ctx.strokeStyle = '#f4c76e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    renderRelicIcon(ctx, cursor.selectedItemId, 0, 0, 12.5);
    ctx.restore();
  }
  ctx.restore();

  // High-contrast engraved brass-vellum verb plaque (oversized for razor-sharp 382×238 readability!)
  if (active && cursor.label) {
    ctx.font = 'bold 17.5px Georgia, serif';
    const textW = ctx.measureText(cursor.label).width;
    const padX = 16;
    const pillW = textW + padX * 2;
    const pillH = 35;
    let px;
    let py;
    if (y > 460 && y < 622 && cursor.anchorTopY != null) {
      // Float cleanly above lower-stage props (shifted left if needed to avoid adjacent noticeboards/NPCs)
      px = Math.max(18, Math.min(1262 - pillW, x - pillW * 0.72));
      py = Math.max(60, cursor.anchorTopY - pillH - 12);
    } else {
      px = x + 22;
      py = y - 16;
      if (px + pillW > 1262) px = x - pillW - 22;
      if (py < 56) py = y + 22;
      if (py + pillH > 618) py = 618 - pillH;
    }

    ctx.fillStyle = 'rgba(10, 15, 25, 0.95)';
    ctx.strokeStyle = cursor.mode === 'talk' ? '#7ce5d6' : '#e6b862';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(242, 196, 109, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px + 2.5, py + 2.5, pillW - 5, pillH - 5, 4);
    ctx.stroke();

    ctx.fillStyle = '#fdf4db';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cursor.label, px + padX, py + pillH / 2 + 0.5);
  }
  ctx.restore();
}
