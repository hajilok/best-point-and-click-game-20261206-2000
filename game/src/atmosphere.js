// Live atmospheric lighting, volumetric weather, interactive room-state mutations, and top parchment scroll.

import { getRoomBackdrop } from './assets.js';

export function createAtmosphereRenderer() {
  return {
    paperPattern: null,
  };
}

export function renderRoomAtmosphere(ctx, assets, room, worldState, time) {
  const backdrop = getRoomBackdrop(assets, room.id);
  if (backdrop) {
    ctx.drawImage(backdrop, 0, 0, 1280, 800);
  } else {
    ctx.fillStyle = '#0e1624';
    ctx.fillRect(0, 0, 1280, 800);
  }

  renderStateMutations(ctx, room.id, worldState, time);
  renderAnimatedLightsAndWeather(ctx, room.id, worldState, time);

  // Subtle cohesive dark edge vignette framing the painted world
  const vig = ctx.createRadialGradient(640, 330, 420, 640, 380, 870);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(10, 8, 6, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 800);
}

export function renderStateMutations(ctx, roomId, worldState, time) {
  ctx.save();
  if (roomId === 'causeway-pier') {
    if (worldState.sluiceDrained) {
      for (let i = 0; i < 6; i += 1) {
        const fx = 224 + i * 18 + Math.sin(time * 5 + i) * 4;
        const fy = 602 + Math.cos(time * 4 + i * 1.4) * 3;
        ctx.fillStyle = 'rgba(202, 238, 246, 0.4)';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 12, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (worldState.lockboxOpened) {
      paintGlowHalo(ctx, 508, 492, 68, 'rgba(255, 232, 152, 0.7)');
    }
    if (worldState.sluiceDrained && worldState.bellRung && worldState.beaconAligned) {
      const p = 0.76 + 0.24 * Math.sin(time * 3.1);
      const tg = ctx.createRadialGradient(1198, 496, 10, 1198, 496, 128 * p);
      tg.addColorStop(0, 'rgba(128, 255, 236, 0.78)');
      tg.addColorStop(0.5, 'rgba(42, 196, 180, 0.34)');
      tg.addColorStop(1, 'rgba(42, 196, 180, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(1198, 496, 128 * p, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (roomId === 'bell-foundry') {
    if (worldState.bellSealed) {
      ctx.strokeStyle = '#ffdf78';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ffbe42';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(656, 246);
      ctx.lineTo(632, 308);
      ctx.lineTo(618, 360);
      ctx.lineTo(598, 412);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    if (worldState.bellRung) {
      for (let r = 0; r < 3; r += 1) {
        const prog = (time * 0.52 + r * 0.33) % 1;
        ctx.strokeStyle = `rgba(255, 232, 146, ${(1 - prog) * 0.65})`;
        ctx.lineWidth = 3 * (1 - prog) + 1;
        ctx.beginPath();
        ctx.arc(668, 344, 96 + prog * 175, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else if (roomId === 'lantern-loft') {
    ctx.save();
    ctx.translate(784, 218);
    ctx.rotate(worldState.beaconAligned ? 0.22 : Math.sin(time * 0.65) * 0.14);
    const colA = worldState.prismFitted ? 'rgba(255, 224, 128, 0.42)' : 'rgba(182, 224, 255, 0.24)';
    for (const dir of [1, -1]) {
      const beam = ctx.createLinearGradient(0, 0, dir * 640, 0);
      beam.addColorStop(0, colA);
      beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(dir * 640, -160);
      ctx.lineTo(dir * 640, 160);
      ctx.lineTo(0, 48);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (roomId === 'sunken-vestibule') {
    if (!worldState.inventory.includes('divers-ledger')) {
      paintPlinthLedgerBook(ctx, 444, 404, time);
    }
  }
  ctx.restore();
}

export function renderTopChapterScroll(ctx, room, worldState) {
  ctx.save();
  const x = 18;
  const y = 14;
  const w = 474;
  const h = 34;

  // Grounded drop shadow
  ctx.fillStyle = 'rgba(10, 7, 4, 0.5)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 3, w, h, 5);
  ctx.fill();

  // Warm hand-inked sea-vellum scroll plaque (leaves entire top-right sky completely clean!)
  const vellum = ctx.createLinearGradient(x, y, x, y + h);
  vellum.addColorStop(0, '#f4e8ca');
  vellum.addColorStop(0.55, '#e4ce9f');
  vellum.addColorStop(1, '#cfb27d');
  ctx.fillStyle = vellum;
  ctx.strokeStyle = '#1d120a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();

  // Antique brass inner hairline & corner rivets
  ctx.strokeStyle = 'rgba(84, 52, 24, 0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, 3);
  ctx.stroke();

  // Title in bold oxblood-sepia ink
  ctx.fillStyle = '#6f2117';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SALT & BRASS', x + 15, y + h / 2 + 0.5);

  ctx.fillStyle = '#8b6532';
  ctx.fillText('◆', x + 123, y + h / 2);

  ctx.fillStyle = '#1e140b';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`${room.chapter}. ${room.title.toUpperCase()}`, x + 141, y + h / 2 + 0.5);

  // Three inlaid burnished-gold Harbor Restoration Seal pips (bright gold filled vs dark hollow rings)
  const seals = [worldState.sluiceDrained, worldState.bellRung, worldState.beaconAligned];
  for (let i = 0; i < seals.length; i += 1) {
    const sx = x + w - 66 + i * 22;
    const sy = y + h / 2;
    if (seals[i]) {
      const gold = ctx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, 8);
      gold.addColorStop(0, '#fff4b8');
      gold.addColorStop(0.55, '#f0b83e');
      gold.addColorStop(1, '#a96e14');
      ctx.fillStyle = gold;
      ctx.strokeStyle = '#1c120a';
      ctx.lineWidth = 1.8;
    } else {
      ctx.fillStyle = 'rgba(46, 30, 14, 0.16)';
      ctx.strokeStyle = '#472e17';
      ctx.lineWidth = 1.6;
    }
    ctx.beginPath();
    ctx.arc(sx, sy, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (seals[i]) {
      ctx.fillStyle = '#1b1109';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', sx, sy + 0.5);
    }
  }
  ctx.restore();
}

export function renderActionPulses(ctx, pulses) {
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

function renderAnimatedLightsAndWeather(ctx, roomId, worldState, time) {
  ctx.save();
  if (roomId === 'causeway-pier') {
    const flick = 0.88 + 0.12 * Math.sin(time * 7.8);
    // Warm storm-break sunset shimmer kissing the bay horizon behind the schooner
    paintGlowHalo(ctx, 184, 294, 190, 'rgba(255, 206, 128, 0.16)');
    paintGlowHalo(ctx, 754, 300, 92 * flick, 'rgba(255, 224, 134, 0.34)');
    paintGlowHalo(ctx, 1046, 464, 118 * flick, 'rgba(255, 168, 66, 0.36)');
    paintGlowHalo(ctx, 1160, 96, 62 * (0.85 + 0.15 * Math.sin(time * 2.4)), 'rgba(255, 224, 136, 0.42)');

    paintDriftingMotes(ctx, time, 18, 'rgba(255, 206, 112, 0.56)', 995, 1100, 320, 470);
    paintDriftingMotes(ctx, time * 0.7, 22, 'rgba(255, 226, 182, 0.24)', 40, 1220, 80, 540);
  } else if (roomId === 'bell-foundry') {
    const boost = worldState.sluiceDrained ? 1.25 : 0.82;
    const flick = (0.88 + 0.12 * Math.sin(time * 8.6)) * boost;
    paintGlowHalo(ctx, 396, 424, 180 * flick, 'rgba(255, 152, 52, 0.32)');
    paintDriftingMotes(ctx, time * 1.3, 30, 'rgba(255, 198, 92, 0.72)', 240, 620, 160, 540);
  } else if (roomId === 'lantern-loft') {
    const flick = 0.92 + 0.08 * Math.sin(time * 6.5);
    paintGlowHalo(ctx, 316, 326, 76 * flick, 'rgba(255, 218, 124, 0.36)');
    ctx.strokeStyle = 'rgba(202, 232, 255, 0.22)';
    ctx.lineWidth = 1.3;
    for (let r = 0; r < 40; r += 1) {
      const rx = (r * 83 + time * 110) % 1280;
      const ry = ((r * 57 + time * 210) % 410) + 46;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 12, ry + 30);
      ctx.stroke();
    }
  } else if (roomId === 'sunken-vestibule') {
    const pulse = 0.88 + 0.12 * Math.sin(time * 2.4);
    paintGlowHalo(ctx, 710, 368, 96 * pulse, 'rgba(255, 228, 144, 0.28)');
    paintDriftingMotes(ctx, time * 0.8, 26, 'rgba(136, 255, 238, 0.56)', 60, 1220, 120, 560);
    paintDriftingMotes(ctx, time * 0.6 + 2, 18, 'rgba(255, 232, 150, 0.62)', 580, 840, 60, 500);
  }
  ctx.restore();
}

function paintGlowHalo(ctx, cx, cy, r, innerRgba) {
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  g.addColorStop(0, innerRgba);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function paintDriftingMotes(ctx, time, count, color, minX, maxX, minY, maxY) {
  ctx.fillStyle = color;
  const spanX = Math.max(20, maxX - minX);
  const spanY = Math.max(20, maxY - minY);
  for (let i = 0; i < count; i += 1) {
    const seed = i * 73.1;
    const x = minX + ((seed * 17 + time * (8 + (i % 4) * 3)) % spanX);
    const y = minY + (((seed * 13 - time * (14 + (i % 5) * 4)) % spanY) + spanY) % spanY;
    ctx.globalAlpha = 0.28 + 0.6 * (0.5 + 0.5 * Math.sin(time * 2.5 + i));
    ctx.beginPath();
    ctx.arc(x, y, 1.3 + (i % 3) * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintPlinthLedgerBook(ctx, cx, cy, time) {
  const pulse = 0.7 + 0.3 * Math.sin(time * 3.1);
  paintGlowHalo(ctx, cx, cy, 48 * pulse, 'rgba(255, 224, 134, 0.45)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#1f4454';
  ctx.strokeStyle = '#0c161e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, 6);
  ctx.lineTo(-14, -12);
  ctx.lineTo(34, -8);
  ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e5b65c';
  ctx.fillRect(-4, -8, 12, 16);
  ctx.restore();
}
