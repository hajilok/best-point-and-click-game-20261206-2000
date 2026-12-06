// Room III painterly scene: Watch-Tower Lantern Room — stormy cobalt cupola, Fresnel beam, telegraph.

import {
  paintAtmosphericMotes,
  paintBillowingClouds,
  paintPaperGlazeAndVignette,
  paintVolumetricLightCone,
} from '../painter.js';
import { paintSpiralStairAlcove } from './foundry.js';

export function paintWatchtowerScene(ctx, painter, worldState, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 456);
  sky.addColorStop(0, '#070f20');
  sky.addColorStop(0.4, '#132646');
  sky.addColorStop(0.76, '#26446b');
  sky.addColorStop(1, '#182c46');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 470);

  // Luminous silver moon breaking through billowing storm cumulus
  const moon = ctx.createRadialGradient(990, 148, 12, 990, 148, 190);
  moon.addColorStop(0, 'rgba(238, 249, 255, 0.96)');
  moon.addColorStop(0.32, 'rgba(130, 184, 236, 0.36)');
  moon.addColorStop(1, 'rgba(20, 40, 72, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(990, 148, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f9ff';
  ctx.beginPath();
  ctx.arc(990, 148, 27, 0, Math.PI * 2);
  ctx.fill();

  paintBillowingClouds(ctx, [
    { x: 245, y: 174, w: 340, h: 58, top: '#0c182e', mid: '#1f3558', rim: '#7498bf', seed: 51 },
    { x: 925, y: 204, w: 380, h: 62, top: '#0c1a32', mid: '#233b60', rim: '#8fb4da', seed: 67 },
    { x: 580, y: 120, w: 310, h: 48, top: '#0a1428', mid: '#1a2f4f', rim: '#5b7ea4', seed: 83 },
  ]);

  // Storm-tossed moonlit sea + North Shoal reef + 3 rigged night-fleet ships
  ctx.fillStyle = '#0c1b30';
  ctx.fillRect(0, 336, 1280, 118);
  for (let i = 0; i < 20; i += 1) {
    const wy = 344 + i * 5.6;
    ctx.strokeStyle = 'rgba(168, 214, 250, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(840 + Math.sin(time * 2 + i) * 14, wy);
    ctx.quadraticCurveTo(960, wy + 2.5, 1120 - i * 4, wy);
    ctx.stroke();
  }
  for (let s = 0; s < 3; s += 1) {
    const sx = 975 + s * 66;
    const sy = 356 + (s % 2) * 8 + Math.sin(time * 1.8 + s) * 1.5;
    ctx.fillStyle = '#08101c';
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy);
    ctx.lineTo(sx + 16, sy);
    ctx.lineTo(sx + 10, sy + 6);
    ctx.lineTo(sx - 10, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#08101c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy - 18);
    ctx.stroke();
    ctx.fillStyle = '#ffe590';
    ctx.beginPath();
    ctx.arc(sx, sy - 14, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping feathered volumetric Fresnel lens beams cutting diagonally across storm glass
  ctx.save();
  ctx.translate(640, 256);
  ctx.rotate(worldState.beaconAligned ? 0.24 : Math.sin(time * 0.7) * 0.14);
  const inCol = worldState.prismFitted ? 'rgba(255, 224, 124, 0.56)' : 'rgba(184, 226, 255, 0.34)';
  const midCol = worldState.prismFitted ? 'rgba(248, 174, 68, 0.22)' : 'rgba(130, 184, 228, 0.12)';
  for (const dir of [1, -1]) {
    ctx.save();
    ctx.rotate(dir === 1 ? -Math.PI / 2 : Math.PI / 2);
    paintVolumetricLightCone(ctx, 0, 0, 42, 0, 660, 165, inCol, midCol);
    ctx.restore();
  }
  ctx.restore();

  // Arched wrought-iron lighthouse cupola mullions, diagonal wind-braces & rain streaks
  ctx.strokeStyle = '#131d2d';
  ctx.lineWidth = 9;
  for (let m = 0; m < 7; m += 1) {
    const mx = 80 + m * 186;
    ctx.beginPath();
    ctx.moveTo(mx, 44);
    ctx.lineTo(mx, 444);
    ctx.stroke();
  }
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.lineTo(1280, 118);
  ctx.moveTo(0, 440);
  ctx.lineTo(1280, 440);
  ctx.stroke();
  // Arched iron transom braces at top of cupola windows
  ctx.lineWidth = 3.5;
  for (let m = 0; m < 6; m += 1) {
    const ax = 173 + m * 186;
    ctx.beginPath();
    ctx.arc(ax, 122, 86, Math.PI, 0);
    ctx.stroke();
  }

  // Rain streaks glistening across curved storm glass
  ctx.strokeStyle = 'rgba(202, 232, 255, 0.22)';
  ctx.lineWidth = 1.4;
  for (let r = 0; r < 42; r += 1) {
    const rx = (r * 79 + time * 95) % 1280;
    const ry = ((r * 53 + time * 190) % 372) + 52;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 11, ry + 28);
    ctx.stroke();
  }

  // Riveted iron parapet gallery, brass safety rail & warm planked observatory floor
  ctx.fillStyle = '#1b2637';
  ctx.fillRect(0, 440, 1280, 108);
  ctx.strokeStyle = '#d9a854';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 456);
  ctx.lineTo(1280, 456);
  ctx.stroke();

  const deck = ctx.createLinearGradient(0, 546, 0, 800);
  deck.addColorStop(0, '#3d2a1e');
  deck.addColorStop(0.32, '#201713');
  deck.addColorStop(1, '#0d0b0d');
  ctx.fillStyle = deck;
  ctx.fillRect(0, 546, 1280, 254);

  paintFresnelLens(ctx, 640, 256, worldState, time);
  paintSpiralStairAlcove(ctx, 146, 434, 'left');
  paintChartTable(ctx, 328, 506, time);
  paintBearingTelegraph(ctx, 840, 492, worldState);

  paintAtmosphericMotes(ctx, time, 28, 'rgba(255, 228, 148, 0.45)', 180, 560);
  paintPaperGlazeAndVignette(ctx, painter, 'lantern-loft');
}

function paintFresnelLens(ctx, cx, cy, worldState, time) {
  ctx.save();
  const ped = ctx.createLinearGradient(cx - 88, cy + 120, cx + 88, cy + 294);
  ped.addColorStop(0, '#3e4e63');
  ped.addColorStop(1, '#141c28');
  ctx.fillStyle = ped;
  ctx.beginPath();
  ctx.moveTo(cx - 66, cy + 120);
  ctx.lineTo(cx + 66, cy + 120);
  ctx.lineTo(cx + 98, cy + 294);
  ctx.lineTo(cx - 98, cy + 294);
  ctx.closePath();
  ctx.fill();

  // Exposed brass clockwork drive gears
  ctx.strokeStyle = '#d49d46';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy + 196, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy + 196, 8, 0, Math.PI * 2);
  ctx.stroke();

  const glowR = worldState.prismFitted ? 186 : 122;
  const core = ctx.createRadialGradient(cx, cy, 14, cx, cy, glowR);
  if (worldState.prismFitted) {
    core.addColorStop(0, 'rgba(255, 252, 214, 0.98)');
    core.addColorStop(0.36, 'rgba(255, 198, 84, 0.78)');
    core.addColorStop(1, 'rgba(255, 162, 46, 0)');
  } else {
    core.addColorStop(0, 'rgba(222, 246, 255, 0.88)');
    core.addColorStop(0.42, 'rgba(136, 192, 236, 0.36)');
    core.addColorStop(1, 'rgba(100, 152, 204, 0)');
  }
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Verdigris copper cupola crown
  ctx.fillStyle = '#3c6e68';
  ctx.beginPath();
  ctx.arc(cx, cy - 114, 72, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  const cage = ctx.createLinearGradient(cx - 84, cy - 116, cx + 84, cy + 116);
  cage.addColorStop(0, worldState.prismFitted ? '#ffec9f' : '#bfdcf2');
  cage.addColorStop(0.5, worldState.prismFitted ? '#f2a838' : '#6c9ec4');
  cage.addColorStop(1, '#2b3f57');
  ctx.fillStyle = cage;
  ctx.beginPath();
  ctx.roundRect(cx - 78, cy - 116, 156, 232, 22);
  ctx.fill();

  ctx.strokeStyle = worldState.prismFitted ? 'rgba(255, 248, 212, 0.78)' : 'rgba(225, 242, 255, 0.65)';
  ctx.lineWidth = 2;
  for (let row = -4; row <= 4; row += 1) {
    if (Math.abs(row) >= 3) {
      ctx.beginPath();
      ctx.moveTo(cx - 74, cy + row * 24);
      ctx.lineTo(cx + 74, cy + row * 24);
      ctx.stroke();
    }
  }
  for (let r = 1; r <= 4; r += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d8a24c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 82, cy - 114);
  ctx.lineTo(cx + 82, cy - 114);
  ctx.moveTo(cx - 82, cy + 114);
  ctx.lineTo(cx + 82, cy + 114);
  ctx.moveTo(cx - 50, cy - 114);
  ctx.lineTo(cx - 50, cy + 114);
  ctx.moveTo(cx + 50, cy - 114);
  ctx.lineTo(cx + 50, cy + 114);
  ctx.stroke();

  const glintY = cy + Math.sin(time * 2.2) * 32;
  ctx.fillStyle = 'rgba(255, 255, 242, 0.82)';
  ctx.beginPath();
  ctx.ellipse(cx - 24, glintY, 8, 22, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintChartTable(ctx, cx, cy, time) {
  ctx.save();
  ctx.fillStyle = '#4e2c1a';
  ctx.beginPath();
  ctx.roundRect(cx - 82, cy - 30, 164, 80, 5);
  ctx.fill();
  ctx.fillStyle = '#d9a44c';
  ctx.fillRect(cx - 54, cy + 8, 18, 4);
  ctx.fillRect(cx + 36, cy + 8, 18, 4);

  ctx.fillStyle = '#683e26';
  ctx.beginPath();
  ctx.moveTo(cx - 92, cy - 28);
  ctx.lineTo(cx + 92, cy - 28);
  ctx.lineTo(cx + 78, cy - 54);
  ctx.lineTo(cx - 78, cy - 54);
  ctx.closePath();
  ctx.fill();

  // Unrolled nautical sea-chart draped over desk corner + brass spyglass + open ledger
  ctx.fillStyle = '#ebd6aa';
  ctx.beginPath();
  ctx.moveTo(cx - 70, cy - 42);
  ctx.lineTo(cx - 32, cy - 42);
  ctx.lineTo(cx - 26, cy - 6);
  ctx.quadraticCurveTo(cx - 48, cy, cx - 72, cy - 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f5e7c4';
  ctx.fillRect(cx - 18, cy - 50, 56, 22);
  ctx.strokeStyle = '#3d2814';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + 10, cy - 50);
  ctx.lineTo(cx + 10, cy - 28);
  ctx.stroke();

  const flick = 0.92 + Math.sin(time * 6.5) * 0.08;
  const halo = ctx.createRadialGradient(cx + 54, cy - 66, 4, cx + 54, cy - 66, 92 * flick);
  halo.addColorStop(0, 'rgba(255, 234, 156, 0.9)');
  halo.addColorStop(1, 'rgba(255, 190, 88, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx + 54, cy - 66, 92 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a44c';
  ctx.fillRect(cx + 46, cy - 58, 16, 16);
  ctx.fillStyle = '#fff5c8';
  ctx.beginPath();
  ctx.ellipse(cx + 54, cy - 70, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBearingTelegraph(ctx, cx, cy, worldState) {
  ctx.save();
  const col = ctx.createLinearGradient(cx - 20, 0, cx + 20, 0);
  col.addColorStop(0, '#f2c872');
  col.addColorStop(0.5, '#b67e32');
  col.addColorStop(1, '#5e3b12');
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy - 16);
  ctx.lineTo(cx + 14, cy - 16);
  ctx.lineTo(cx + 24, cy + 68);
  ctx.lineTo(cx - 24, cy + 68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#eab962';
  ctx.beginPath();
  ctx.arc(cx, cy - 38, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#142030';
  ctx.beginPath();
  ctx.arc(cx, cy - 38, 36, 0, Math.PI * 2);
  ctx.fill();

  const angles = [-2.35, -Math.PI / 2, -0.78];
  const labels = ['I', 'II', 'III'];
  const idx = Math.max(0, Math.min(2, (worldState.bearingMark || 1) - 1));
  for (let i = 0; i < 3; i += 1) {
    const ax = cx + Math.cos(angles[i]) * 24;
    const ay = cy - 38 + Math.sin(angles[i]) * 24;
    ctx.fillStyle = i === idx ? '#ffe28a' : '#8da2ba';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labels[i], ax, ay);
  }
  const activeA = angles[idx];
  ctx.strokeStyle = worldState.beaconAligned ? '#7ef5e2' : '#ffd573';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 38);
  ctx.lineTo(cx + Math.cos(activeA) * 32, cy - 38 + Math.sin(activeA) * 32);
  ctx.stroke();
  ctx.fillStyle = '#ffe599';
  ctx.beginPath();
  ctx.arc(cx, cy - 38, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
