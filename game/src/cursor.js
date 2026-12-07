// Handcrafted antique brass spyglass cursor with upright painted relic badge and dual-action parchment plaque.

import { getRelicIllustration } from './assets.js';

export function createContextCursor() {
  return {
    x: 640,
    y: 400,
    visible: true,
    mode: 'walk',
    verb: 'WALK',
    label: '',
    subLabel: '',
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
  cursor.label = feedback.label || '';
  cursor.subLabel = feedback.subLabel || '';
  cursor.anchorTopY = feedback.anchorTopY ?? null;
  cursor.selectedItemId = selectedItemId;
}

export function triggerCursorRipple(cursor, x, y) {
  cursor.rippleX = x;
  cursor.rippleY = y;
  cursor.clickRipple = 1.0;
}

export function renderBrassContextCursor(ctx, assets, cursor, time) {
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

  // 1. Handcrafted antique brass spyglass / compass reticle
  ctx.save();
  ctx.translate(x, y);
  const outerR = active ? 16 : 10.5;

  // Heavy dark sepia ink drop rim + machined brass ring
  ctx.fillStyle = 'rgba(18, 12, 7, 0.84)';
  ctx.beginPath();
  ctx.arc(0, 0, outerR + 2.4, 0, Math.PI * 2);
  ctx.fill();

  const ringGrad = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
  ringGrad.addColorStop(0, '#fff0b5');
  ringGrad.addColorStop(0.5, '#d69c3f');
  ringGrad.addColorStop(1, '#7a4d14');
  ctx.strokeStyle = cursor.mode === 'talk' ? '#8ce8dc' : ringGrad;
  ctx.lineWidth = active ? 2.8 : 2;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.stroke();

  // Four tiny cardinal brass compass ticks on active hover
  if (active) {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 4; k += 1) {
      const a = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (outerR - 2), Math.sin(a) * (outerR - 2));
      ctx.lineTo(Math.cos(a) * (outerR + 3.5), Math.sin(a) * (outerR + 3.5));
      ctx.stroke();
    }
  }

  if (cursor.mode === 'inspect') {
    ctx.strokeStyle = '#ffebb0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff5d4';
    ctx.beginPath();
    ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (cursor.mode === 'talk') {
    ctx.fillStyle = '#8ce8dc';
    ctx.beginPath();
    ctx.roundRect(-6.5, -5.5, 13, 8.5, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(-5, 7.5);
    ctx.lineTo(2.5, 3);
    ctx.fill();
  } else if (cursor.mode === 'exit') {
    ctx.fillStyle = '#ffe18c';
    ctx.beginPath();
    ctx.moveTo(7.5, 0);
    ctx.lineTo(-4.5, -6);
    ctx.lineTo(-1.5, 0);
    ctx.lineTo(-4.5, 6);
    ctx.closePath();
    ctx.fill();
  } else if (cursor.mode === 'interact' || cursor.mode === 'use-on') {
    // Crisp antique brass keyhole-gear / interactive compass hub
    ctx.save();
    ctx.rotate(time * 1.1);
    ctx.strokeStyle = '#ffebb0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff5cf';
    for (let k = 0; k < 6; k += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.fillRect(-1.4, -9.2, 2.8, 3.6);
    }
    ctx.restore();
    // Crisp brass pointer tip pointing upper-left so it reads instantly as an active pointer
    ctx.fillStyle = '#ffe9a4';
    ctx.strokeStyle = '#1b1109';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, -11);
    ctx.lineTo(-2, -9);
    ctx.lineTo(-9, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f8e9c4';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
  }

  // Upright hand-painted gouache carried-relic medallion floating beside cursor
  if (cursor.selectedItemId) {
    ctx.save();
    ctx.translate(-26, -24);
    ctx.fillStyle = '#f4e6c4';
    ctx.strokeStyle = '#1b1109';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c89238';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 17.6, 0, Math.PI * 2);
    ctx.stroke();
    const relicImg = getRelicIllustration(assets, cursor.selectedItemId);
    if (relicImg) {
      ctx.drawImage(relicImg, -16, -16, 32, 32);
    }
    ctx.restore();
  }
  ctx.restore();

  // 2. Hand-inked warm parchment dual-action verb ribbon (zero dark-navy pill!)
  if (active && cursor.label) {
    const hasSub = Boolean(cursor.subLabel);
    ctx.font = 'bold 17px Georgia, serif';
    const mainW = ctx.measureText(cursor.label).width;
    ctx.font = 'italic bold 12px Georgia, serif';
    const subW = hasSub ? ctx.measureText(cursor.subLabel).width : 0;
    const padX = 16;
    const pillW = Math.max(mainW, subW) + padX * 2;
    const pillH = hasSub ? 46 : 33;

    let px;
    let py;
    if (y > 460 && y < 626 && cursor.anchorTopY != null) {
      px = Math.max(18, Math.min(1262 - pillW, x - pillW * 0.62));
      py = Math.max(58, cursor.anchorTopY - pillH - 12);
    } else {
      const gap = cursor.selectedItemId ? 34 : 28;
      px = x + gap;
      py = y - pillH / 2;
      if (px + pillW > 1262) px = x - pillW - gap;
      if (py < 56) py = y + 26;
      if (py + pillH > 620) py = 620 - pillH;
    }

    // Grounded sepia ink shadow
    ctx.fillStyle = 'rgba(14, 9, 5, 0.62)';
    ctx.beginPath();
    ctx.roundRect(px + 2.5, py + 3, pillW, pillH, 6);
    ctx.fill();

    // Aged sea-vellum ribbon + dark sepia contour + brass inner frame
    const vellum = ctx.createLinearGradient(px, py, px, py + pillH);
    vellum.addColorStop(0, '#faf0d6');
    vellum.addColorStop(0.6, '#ead7ae');
    vellum.addColorStop(1, '#d7bc88');
    ctx.fillStyle = vellum;
    ctx.strokeStyle = '#1b1109';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(104, 66, 26, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px + 3, py + 3, pillW - 6, pillH - 6, 4);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = '#1a1109';
    ctx.fillText(cursor.label, px + padX, hasSub ? py + 16 : py + pillH / 2 + 0.5);

    if (hasSub) {
      ctx.font = 'italic bold 12px Georgia, serif';
      ctx.fillStyle = '#6f2217';
      ctx.fillText(cursor.subLabel, px + padX, py + 34);
    }
  }
  ctx.restore();
}
