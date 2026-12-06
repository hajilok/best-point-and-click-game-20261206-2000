// Procedural gouache brushwork engine, impasto clouds, weathered stonework, flames, and HUD.

export function createGouacheCanvas() {
  const paperTile = paintPaperGrainTexture(256, 256);
  return {
    paperPattern: null,
    paperTile,
    hudButtons: [
      { id: 'hotspots', label: 'H · Hotspots', x: 902, y: 14, w: 120, h: 32 },
      { id: 'ledger', label: 'L · Ledger', x: 1030, y: 14, w: 112, h: 32 },
      { id: 'sound', label: 'M · Sound', x: 1150, y: 14, w: 110, h: 32 },
    ],
  };
}

export function paintPaperGrainTexture(width, height) {
  const tile = document.createElement('canvas');
  tile.width = width;
  tile.height = height;
  const g = tile.getContext('2d');
  let s = 18940921;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  g.fillStyle = '#807a70';
  g.fillRect(0, 0, width, height);
  // Cold-press watercolor tooth, linen weave & soft pigment granulation
  for (let i = 0; i < 4200; i += 1) {
    const x = rnd() * width;
    const y = rnd() * height;
    const w = 1 + rnd() * 7;
    const h = 0.6 + rnd() * 2.2;
    g.fillStyle = rnd() > 0.48
      ? `rgba(255, 246, 226, ${0.045 + rnd() * 0.095})`
      : `rgba(18, 15, 14, ${0.045 + rnd() * 0.095})`;
    g.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 180; i += 1) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255, 238, 206, 0.045)' : 'rgba(14, 18, 28, 0.045)';
    g.beginPath();
    g.arc(rnd() * width, rnd() * height, 5 + rnd() * 22, 0, Math.PI * 2);
    g.fill();
  }
  return tile;
}

export function paintBillowingClouds(ctx, banks) {
  for (let b = 0; b < banks.length; b += 1) {
    const { x, y, w, h, top, mid, rim, seed } = banks[b];
    ctx.save();
    let s = (seed * 9301 + 49297) >>> 0;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    // Soft luminous atmospheric back-glow behind cloud belly
    const haze = ctx.createRadialGradient(x, y + h * 0.25, h * 0.2, x, y + h * 0.25, w * 0.55);
    haze.addColorStop(0, rim);
    haze.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = haze;
    ctx.fillRect(x - w * 0.65, y - h, w * 1.3, h * 1.8);

    // Build organic multi-tiered cumulus puff cluster via soft feathered radial dabs
    const puffs = 20;
    for (let i = 0; i < puffs; i += 1) {
      const t = i / (puffs - 1) - 0.5;
      const arch = Math.cos(t * Math.PI);
      const px = x + t * w * (0.85 + rnd() * 0.22);
      const py = y - arch * h * (0.25 + rnd() * 0.55) + (rnd() - 0.5) * h * 0.22;
      const rx = w * (0.1 + rnd() * 0.12) * (0.6 + arch * 0.5);
      const ry = h * (0.28 + rnd() * 0.34) * (0.55 + arch * 0.55);

      const g = ctx.createRadialGradient(px, py + ry * 0.48, ry * 0.12, px, py - ry * 0.1, Math.max(rx, ry) * 1.15);
      g.addColorStop(0, rim);
      g.addColorStop(0.45, mid);
      g.addColorStop(1, top);
      ctx.globalAlpha = 0.38 + arch * 0.28;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, (rnd() - 0.5) * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate wispy sunlit cloud base strokes
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = rim;
    for (let k = 0; k < 6; k += 1) {
      const wx = x + (k / 5 - 0.5) * w * 0.72;
      ctx.beginPath();
      ctx.ellipse(wx, y + h * 0.08 + (k % 2) * 3, w * 0.14, 3.8, -0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function paintWeatheredMasonry(ctx, rect, seed, warmSideX) {
  ctx.save();
  let s = (seed * 2654435761) >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const rowH = rect.rowH || 26;
  const rows = Math.ceil(rect.h / rowH);
  for (let r = 0; r < rows; r += 1) {
    const sy = rect.y + r * rowH;
    let sx = rect.x - (r % 2) * 22;
    while (sx < rect.x + rect.w) {
      const bw = 34 + Math.floor(rnd() * 34);
      const bh = rowH - 2;
      if (rect.cutout && sx + bw > rect.cutout.x && sx < rect.cutout.x + rect.cutout.w && sy + bh > rect.cutout.y) {
        sx += bw + 2;
        continue;
      }
      const distWarm = Math.abs(sx + bw * 0.5 - warmSideX);
      const warm = Math.max(0, 1 - distWarm / 320);
      const v = rnd();
      ctx.fillStyle =
        v < 0.22 ? `rgba(52, 92, 84, ${0.22 + rnd() * 0.14})`
        : v < 0.52 ? `rgba(${64 + warm * 75}, ${74 + warm * 46}, ${92 + warm * 10}, ${0.2 + rnd() * 0.14})`
        : `rgba(14, 19, 30, ${0.2 + rnd() * 0.16})`;
      ctx.beginPath();
      ctx.roundRect(sx, sy, bw, bh, 2.5);
      ctx.fill();

      // Broken woodcut ink crevice along bottom/right edge only (hand-inked, not uniform grid)
      ctx.strokeStyle = `rgba(9, 13, 21, ${0.32 + rnd() * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 2, sy + bh);
      ctx.lineTo(sx + bw, sy + bh);
      ctx.lineTo(sx + bw, sy + 3);
      ctx.stroke();

      if (warm > 0.22) {
        ctx.strokeStyle = `rgba(255, 206, 128, ${warm * 0.34})`;
        ctx.beginPath();
        ctx.moveTo(sx + 2, sy + 1);
        ctx.lineTo(sx + bw - 3, sy + 1);
        ctx.stroke();
      }
      sx += bw + 2;
    }
  }
  // Organic damp sea-moss & salt-streak washes
  for (let m = 0; m < 10; m += 1) {
    const mx = rect.x + rnd() * rect.w;
    const my = rect.y + rnd() * rect.h;
    ctx.fillStyle = m % 2 === 0 ? 'rgba(42, 86, 76, 0.16)' : 'rgba(12, 16, 26, 0.18)';
    ctx.beginPath();
    ctx.ellipse(mx, my, 12 + rnd() * 24, 6 + rnd() * 14, rnd() * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintVolumetricLightCone(ctx, topX, topY, halfTop, botX, botY, halfBot, innerColor, midColor) {
  ctx.save();
  // Soft layered outer + inner light scatter so cone edges dissolve naturally into mist
  const layers = [
    { spread: 1.32, alpha: 0.34 },
    { spread: 1.0, alpha: 0.64 },
    { spread: 0.62, alpha: 0.55 },
  ];
  for (const l of layers) {
    const g = ctx.createLinearGradient(topX, topY, botX, botY);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.48, midColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(topX - halfTop * l.spread, topY);
    ctx.lineTo(topX + halfTop * l.spread, topY);
    ctx.lineTo(botX + halfBot * l.spread, botY);
    ctx.lineTo(botX - halfBot * l.spread, botY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function paintFlamePlume(ctx, cx, cy, scale, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Curling smoky wisps rising above the embers
  for (let s = 0; s < 4; s += 1) {
    const p = (time * 0.45 + s * 0.25) % 1;
    ctx.fillStyle = `rgba(180, 168, 162, ${(1 - p) * 0.2})`;
    ctx.beginPath();
    ctx.arc(Math.sin(time * 2.2 + s * 2) * 8 + p * 10, -26 - p * 44, 5 + p * 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tapered organic tongues of ember-orange, molten gold, and cream fire
  const tongues = [
    { dx: -10, h: 24, w: 9, col: '#e85a1c', spd: 7.4 },
    { dx: 10, h: 22, w: 8.5, col: '#f26d21', spd: 8.1 },
    { dx: 0, h: 34, w: 12, col: '#ff9d2e', spd: 6.8 },
    { dx: 0, h: 21, w: 7, col: '#fff1a8', spd: 9.2 },
  ];
  for (const t of tongues) {
    const sway = Math.sin(time * t.spd + t.dx) * 3.2;
    const tip = -t.h * (0.9 + 0.14 * Math.cos(time * t.spd * 1.1));
    ctx.fillStyle = t.col;
    ctx.beginPath();
    ctx.moveTo(t.dx - t.w, 2);
    ctx.quadraticCurveTo(t.dx - t.w * 0.7, tip * 0.55, t.dx + sway, tip);
    ctx.quadraticCurveTo(t.dx + t.w * 0.7, tip * 0.55, t.dx + t.w, 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function paintPaperGlazeAndVignette(ctx, painter, roomId) {
  if (!painter.paperPattern) {
    painter.paperPattern = ctx.createPattern(painter.paperTile, 'repeat');
  }
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = painter.paperPattern;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.restore();

  ctx.save();
  const vig = ctx.createRadialGradient(640, 345, 350, 640, 385, 835);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, roomId === 'bell-foundry' ? 'rgba(14, 6, 4, 0.56)' : 'rgba(5, 9, 17, 0.54)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.restore();
}

export function paintAtmosphericMotes(ctx, time, count, color, minX, maxY) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const seed = i * 97.3;
    const x = minX + ((seed * 19 + time * (9 + (i % 5) * 3)) % (1280 - minX));
    const span = Math.max(60, maxY - 68);
    const y = 68 + (((seed * 11 - time * (11 + (i % 4) * 4)) % span) + span) % span;
    ctx.globalAlpha = 0.24 + 0.56 * (0.5 + 0.5 * Math.sin(time * 2.1 + i));
    ctx.beginPath();
    ctx.arc(x, y, 1.3 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintTopHudRibbon(ctx, painter, room, worldState, memory, flags, hoveredButtonId) {
  ctx.save();
  const leftGrad = ctx.createLinearGradient(18, 12, 18, 48);
  leftGrad.addColorStop(0, 'rgba(13, 20, 33, 0.9)');
  leftGrad.addColorStop(1, 'rgba(8, 13, 22, 0.94)');
  ctx.fillStyle = leftGrad;
  ctx.strokeStyle = 'rgba(223, 176, 98, 0.74)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(18, 14, 496, 32, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5cb75';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SALT & BRASS', 32, 30.5);
  ctx.fillStyle = 'rgba(229, 183, 105, 0.5)';
  ctx.fillText('·', 142, 30.5);
  ctx.fillStyle = '#f6ebd2';
  ctx.fillText(`${room.chapter}. ${room.title.toUpperCase()}`, 156, 30.5);

  const seals = [worldState.sluiceDrained, worldState.bellRung, worldState.beaconAligned];
  for (let i = 0; i < seals.length; i += 1) {
    const sx = 446 + i * 22;
    const sy = 30;
    ctx.fillStyle = seals[i] ? '#ffd670' : 'rgba(255, 255, 255, 0.08)';
    ctx.strokeStyle = seals[i] ? '#fff3bf' : 'rgba(223, 176, 98, 0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (seals[i]) {
      ctx.fillStyle = '#231607';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', sx, sy + 0.5);
    }
  }

  for (const btn of painter.hudButtons) {
    const isHover = hoveredButtonId === btn.id;
    const isActive =
      (btn.id === 'hotspots' && flags.revealHotspots) ||
      (btn.id === 'ledger' && flags.ledgerOpen) ||
      (btn.id === 'sound' && !flags.muted);
    ctx.fillStyle = isHover ? 'rgba(66, 49, 22, 0.94)' : 'rgba(13, 20, 33, 0.88)';
    ctx.strokeStyle = isHover || isActive ? '#f5cb75' : 'rgba(216, 172, 98, 0.55)';
    ctx.lineWidth = isHover ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 7);
    ctx.fill();
    ctx.stroke();

    let text = btn.label;
    if (btn.id === 'ledger') text = `L · Ledger (${memory.notes.length})`;
    if (btn.id === 'sound') text = flags.muted ? 'M · Muted' : 'M · Sound';
    ctx.fillStyle = isHover ? '#fff4d1' : '#f1e5c8';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);
  }
  ctx.restore();
}

export function paintActionPulses(ctx, pulses) {
  for (let i = 0; i < pulses.length; i += 1) {
    const p = pulses[i];
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = p.life * 0.85;
    ctx.lineWidth = 3 * p.life + 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 16 + (1 - p.life) * 84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
