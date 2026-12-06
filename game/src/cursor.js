// Responsive context-sensitive brass compass cursor and verb-target callout badge.

import { paintItemIllustration } from './inventory.js';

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

export function updateCursorFeedback(cursor, x, y, feedback, selectedItemId) {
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

export function paintContextCursor(ctx, cursor, time) {
  if (!cursor.visible) return;

  ctx.save();
  // Instant click-confirm expanding ripple on floor/hotspot
  if (cursor.clickRipple > 0.02) {
    const r = 8 + (1 - cursor.clickRipple) * 30;
    ctx.strokeStyle = `rgba(255, 224, 138, ${cursor.clickRipple * 0.85})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cursor.rippleX, cursor.rippleY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const x = cursor.x;
  const y = cursor.y;
  const active = cursor.mode !== 'walk';

  // Painted brass reticle cursor icon
  ctx.save();
  ctx.translate(x, y);

  // Drop shadow for clarity over bright amber or dark indigo
  ctx.fillStyle = 'rgba(8, 11, 18, 0.72)';
  ctx.beginPath();
  ctx.arc(2, 2, active ? 14 : 10, 0, Math.PI * 2);
  ctx.fill();

  const ringColor = cursor.mode === 'talk' ? '#8ce8dc' : cursor.mode === 'exit' ? '#ffd980' : '#f4c76e';
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = active ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, active ? 13 : 9, 0, Math.PI * 2);
  ctx.stroke();

  if (cursor.mode === 'inspect') {
    // Brass spyglass / eye glyph
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (cursor.mode === 'talk') {
    // Speech bubble nib glyph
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
    // Brass compass arrow
    ctx.fillStyle = '#ffd980';
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -5.5);
    ctx.lineTo(-1.5, 0);
    ctx.lineTo(-4, 5.5);
    ctx.closePath();
    ctx.fill();
  } else if (cursor.mode === 'interact' || cursor.mode === 'use-on') {
    // Rotating brass gear / pointer diamond (isolated transform so carried-item badge stays upright!)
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
    // Crisp brass compass pointer for walking
    ctx.fillStyle = '#f6e8c8';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
  }

  // If carrying a selected inventory item, float a crisp mini emblem beside the cursor
  if (cursor.selectedItemId) {
    ctx.save();
    ctx.translate(-22, -20);
    ctx.fillStyle = 'rgba(13, 19, 30, 0.92)';
    ctx.strokeStyle = '#f4c76e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    paintItemIllustration(ctx, cursor.selectedItemId, 0, 0, 11);
    ctx.restore();
  }

  ctx.restore();

  // High-contrast context verb-target callout pill cleanly positioned without overlapping characters
  if (active && cursor.label) {
    ctx.font = 'bold 15.5px Georgia, serif';
    const textW = ctx.measureText(cursor.label).width;
    const padX = 13;
    const pillW = textW + padX * 2;
    const pillH = 30;
    let px;
    let py;
    if (y > 465 && y < 590) {
      // Lower-stage props: float callout cleanly ABOVE the hovered hotspot bezel/brackets!
      px = Math.max(18, Math.min(1262 - pillW, x - pillW / 2));
      py = Math.max(66, cursor.anchorTopY != null ? cursor.anchorTopY - pillH - 12 : y - 78);
    } else {
      px = x + 20;
      py = y - 15;
      if (px + pillW > 1262) px = x - pillW - 20;
      if (py < 64) py = y + 20;
      if (py + pillH > 590) py = 590 - pillH;
    }

    // Dark hand-inked parchment badge with antique gold trim
    ctx.fillStyle = 'rgba(11, 16, 26, 0.94)';
    ctx.strokeStyle = cursor.mode === 'talk' ? '#7ce5d6' : '#f2c46d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 7);
    ctx.fill();
    ctx.stroke();

    // Subtle inner rule
    ctx.strokeStyle = 'rgba(242, 196, 109, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px + 2.5, py + 2.5, pillW - 5, pillH - 5, 5);
    ctx.stroke();

    ctx.fillStyle = '#fdf3d8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cursor.label, px + padX, py + pillH / 2 + 0.5);
  }
  ctx.restore();
}
