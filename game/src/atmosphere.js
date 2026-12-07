// Live real-time atmosphere, volumetric lighting, interactive world-state mutations, and top HUD cartouche.

import { getRoomBackdrop } from './assets.js';

export function createAtmosphereRenderer() {
  return {
    hudButtons: [
      { id: 'hotspots', label: 'H · Hotspots', x: 912, y: 14, w: 116, h: 30 },
      { id: 'ledger', label: 'L · Ledger', x: 1036, y: 14, w: 112, h: 30 },
      { id: 'sound', label: 'M · Sound', x: 1156, y: 14, w: 104, h: 30 },
    ],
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
  const vig = ctx.createRadialGradient(640, 340, 400, 640, 380, 860);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(6, 10, 18, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 800);
}

export function renderStateMutations(ctx, roomId, worldState, time) {
  ctx.save();
  if (roomId === 'causeway-pier') {
    // 1. Drained outer sluice: foaming sea-spray swirling around tide-wheel base
    if (worldState.sluiceDrained) {
      for (let i = 0; i < 6; i += 1) {
        const fx = 224 + i * 18 + Math.sin(time * 5 + i) * 4;
        const fy = 610 + Math.cos(time * 4 + i * 1.4) * 3;
        ctx.fillStyle = 'rgba(186, 234, 244, 0.38)';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 12, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // 2. Unlocked Salvage Lockbox: golden amber glow leaking beneath lid seam
    if (worldState.lockboxOpened) {
      const g = ctx.createRadialGradient(508, 492, 4, 508, 492, 68);
      g.addColorStop(0, 'rgba(255, 234, 152, 0.72)');
      g.addColorStop(1, 'rgba(255, 198, 92, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(508, 492, 68, 0, Math.PI * 2);
      ctx.fill();
    }
    // 3. All 3 Seals Broken: pulsing bioluminescent teal light beckoning from Sunken Sea-Gate!
    if (worldState.sluiceDrained && worldState.bellRung && worldState.beaconAligned) {
      const p = 0.74 + 0.26 * Math.sin(time * 3.1);
      const tg = ctx.createRadialGradient(1198, 496, 10, 1198, 496, 126 * p);
      tg.addColorStop(0, 'rgba(128, 255, 236, 0.78)');
      tg.addColorStop(0.5, 'rgba(42, 196, 180, 0.34)');
      tg.addColorStop(1, 'rgba(42, 196, 180, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(1198, 496, 126 * p, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (roomId === 'bell-foundry') {
    // 1. Sealed Bell Fissure: glowing cured golden rosin inlaid cleanly down the hairline crack!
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
    // 2. Bell Rung in D-Minor: expanding golden harmonic resonance waves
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
    // Active Fresnel Lens Sweeping Beam (silver-blue -> blazing golden amber once prism fitted!)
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
    // Render the pickupable Iron-Bound Bell-Diver's Ledger right on top of the flat stone plinth until taken!
    if (!worldState.inventory.includes('divers-ledger')) {
      paintPlinthLedgerBook(ctx, 444, 404, time);
    }
  }
  ctx.restore();
}

export function renderTopBrassCartouche(ctx, atmo, room, worldState, memory, flags, hoveredId) {
  ctx.save();
  // Compact left antique brass-and-vellum location plaque
  const leftBg = ctx.createLinearGradient(16, 12, 16, 46);
  leftBg.addColorStop(0, 'rgba(12, 18, 30, 0.88)');
  leftBg.addColorStop(1, 'rgba(8, 12, 20, 0.94)');
  ctx.fillStyle = leftBg;
  ctx.strokeStyle = 'rgba(222, 176, 98, 0.74)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(16, 14, 482, 30, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5cb75';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SALT & BRASS', 30, 29.5);
  ctx.fillStyle = 'rgba(229, 183, 105, 0.5)';
  ctx.fillText('·', 136, 29.5);
  ctx.fillStyle = '#f5ebd3';
  ctx.fillText(`${room.chapter}. ${room.title.toUpperCase()}`, 148, 29.5);

  const seals = [worldState.sluiceDrained, worldState.bellRung, worldState.beaconAligned];
  for (let i = 0; i < seals.length; i += 1) {
    const sx = 434 + i * 21;
    const sy = 29;
    ctx.fillStyle = seals[i] ? '#ffd670' : 'rgba(255, 255, 255, 0.08)';
    ctx.strokeStyle = seals[i] ? '#fff4c4' : 'rgba(223, 176, 98, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (seals[i]) {
      ctx.fillStyle = '#231607';
      ctx.font = 'bold 8.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', sx, sy + 0.5);
    }
  }

  for (const btn of atmo.hudButtons) {
    const isHover = hoveredId === btn.id;
    const isActive =
      (btn.id === 'hotspots' && flags.revealHotspots) ||
      (btn.id === 'ledger' && flags.ledgerOpen) ||
      (btn.id === 'sound' && !flags.muted);
    ctx.fillStyle = isHover ? 'rgba(68, 50, 22, 0.94)' : 'rgba(12, 18, 30, 0.86)';
    ctx.strokeStyle = isHover || isActive ? '#f5cb75' : 'rgba(216, 172, 98, 0.52)';
    ctx.lineWidth = isHover ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.stroke();

    let text = btn.label;
    if (btn.id === 'ledger') text = `L · Ledger (${memory.notes.length})`;
    if (btn.id === 'sound') text = flags.muted ? 'M · Muted' : 'M · Sound';
    ctx.fillStyle = isHover ? '#fff4d1' : '#f1e5c8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);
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
    // Warm belfry lantern halo & brazier fire glow breathing live over the painted stonework
    paintGlowHalo(ctx, 754, 300, 92 * flick, 'rgba(255, 224, 134, 0.34)');
    paintGlowHalo(ctx, 1046, 464, 118 * flick, 'rgba(255, 168, 66, 0.36)');
    paintGlowHalo(ctx, 1160, 96, 62 * (0.85 + 0.15 * Math.sin(time * 2.4)), 'rgba(255, 224, 136, 0.42)');

    // Subtle rising orange brazier sparks & drifting sea-mist motes
    paintDriftingMotes(ctx, time, 18, 'rgba(255, 206, 112, 0.56)', 995, 1100, 320, 470);
    paintDriftingMotes(ctx, time * 0.7, 22, 'rgba(210, 228, 248, 0.24)', 40, 1220, 80, 560);
  } else if (roomId === 'bell-foundry') {
    const boost = worldState.sluiceDrained ? 1.25 : 0.82;
    const flick = (0.88 + 0.12 * Math.sin(time * 8.6)) * boost;
    paintGlowHalo(ctx, 396, 424, 180 * flick, 'rgba(255, 152, 52, 0.32)');
    paintDriftingMotes(ctx, time * 1.3, 30, 'rgba(255, 198, 92, 0.72)', 240, 620, 160, 540);
  } else if (roomId === 'lantern-loft') {
    const flick = 0.92 + 0.08 * Math.sin(time * 6.5);
    paintGlowHalo(ctx, 316, 326, 76 * flick, 'rgba(255, 218, 124, 0.36)');
    // Diagonal wind-driven storm rain streaking across cupola panes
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
    paintDriftingMotes(ctx, time * 0.8, 26, 'rgba(136, 255, 238, 0.56)', 60, 1220, 120, 580);
    paintDriftingMotes(ctx, time * 0.6 + 2, 18, 'rgba(255, 232, 150, 0.62)', 580, 840, 60, 520);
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
  ctx.fillStyle = '#1f3e4d';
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
