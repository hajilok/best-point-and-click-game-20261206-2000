// Room IV painterly scene: The Sunken Bell-Chamber — sea-cave columns, caustics, diving-bell.

import {
  paintAtmosphericMotes,
  paintPaperGlazeAndVignette,
  paintVolumetricLightCone,
  paintWeatheredMasonry,
} from '../painter.js';

export function paintChamberScene(ctx, painter, worldState, time) {
  const cave = ctx.createRadialGradient(648, 250, 48, 648, 370, 800);
  cave.addColorStop(0, '#236b76');
  cave.addColorStop(0.46, '#103440');
  cave.addColorStop(1, '#051018');
  ctx.fillStyle = cave;
  ctx.fillRect(0, 0, 1280, 800);

  // Carved submerged basalt ribs, flanking stone piers & ruined sea-cave colonnade (zero empty flanks!)
  paintSubmergedColonnade(ctx, time);

  // Rippling turquoise light-caustics across wet rock walls
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 248, 230, 0.16)';
  ctx.lineWidth = 3;
  for (let c = 0; c < 7; c += 1) {
    const cy = 156 + c * 46;
    ctx.beginPath();
    ctx.moveTo(180, cy);
    ctx.bezierCurveTo(460, cy + Math.sin(time * 1.4 + c) * 20, 820, cy - Math.cos(time * 1.2 + c) * 20, 1100, cy);
    ctx.stroke();
  }
  ctx.restore();

  // Cathedral golden amber lighthouse shaft pouring from the ceiling oculus
  const oculus = ctx.createRadialGradient(648, 36, 16, 648, 36, 206);
  oculus.addColorStop(0, 'rgba(255, 244, 178, 0.98)');
  oculus.addColorStop(0.5, 'rgba(255, 198, 92, 0.36)');
  oculus.addColorStop(1, 'rgba(255, 198, 92, 0)');
  ctx.fillStyle = oculus;
  ctx.beginPath();
  ctx.arc(648, 36, 206, 0, Math.PI * 2);
  ctx.fill();
  paintVolumetricLightCone(
    ctx,
    648,
    0,
    72,
    648,
    588,
    210,
    'rgba(255, 234, 148, 0.66)',
    'rgba(182, 224, 184, 0.24)',
  );

  // Bioluminescent tidal pool & dry octagonal granite dais
  const pool = ctx.createLinearGradient(0, 534, 0, 800);
  pool.addColorStop(0, '#16525c');
  pool.addColorStop(0.36, '#0c2e39');
  pool.addColorStop(1, '#06121b');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 534, 1280, 266);

  for (let i = 0; i < 18; i += 1) {
    const ry = 544 + i * 11;
    const rx = 140 + ((i * 197) % 960) + Math.sin(time * 1.9 + i) * 14;
    ctx.fillStyle = 'rgba(126, 252, 232, 0.32)';
    ctx.fillRect(rx, ry, 74 - (i % 4) * 10, 2.5);
  }

  ctx.fillStyle = '#25404b';
  ctx.beginPath();
  ctx.roundRect(118, 536, 1034, 62, 14);
  ctx.fill();

  // Ascending mossy stone steps on far left
  for (let s = 0; s < 6; s += 1) {
    ctx.fillStyle = `rgba(42, 86, 96, ${0.95 - s * 0.08})`;
    ctx.beginPath();
    ctx.roundRect(72 + s * 8, 522 - s * 36, 134 - s * 10, 28, 3);
    ctx.fill();
  }

  paintMonumentalDivingBell(ctx, 648, 378, time);
  paintManifestPlinth(ctx, 415, 514, !worldState.inventory.includes('divers-ledger'));

  paintAtmosphericMotes(ctx, time, 30, 'rgba(138, 255, 236, 0.6)', 0, 560);
  paintAtmosphericMotes(ctx, time * 0.8 + 4, 22, 'rgba(255, 228, 144, 0.68)', 470, 550);
  paintPaperGlazeAndVignette(ctx, painter, 'sunken-vestibule');
}

function paintSubmergedColonnade(ctx, time) {
  ctx.save();
  // Carved vault ribs
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = i === 1 ? '#184e58' : '#0e2d38';
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.arc(220 + i * 420, 380, 316, Math.PI, 0);
    ctx.stroke();
  }
  // Flanking weathered carved stone columns with glowing kelp drapes (fills left & right edges richly!)
  const cols = [
    { x: 18, w: 68 },
    { x: 248, w: 54 },
    { x: 992, w: 56 },
    { x: 1188, w: 78 },
  ];
  for (let i = 0; i < cols.length; i += 1) {
    const c = cols[i];
    ctx.save();
    ctx.beginPath();
    ctx.rect(c.x, 42, c.w, 502);
    ctx.fillStyle = i === 0 || i === 3 ? '#0a202a' : '#12333f';
    ctx.fill();
    ctx.clip();
    paintWeatheredMasonry(ctx, { x: c.x, y: 42, w: c.w, h: 502, rowH: 34 }, 900 + i * 17, 648);
    ctx.restore();

    // Swaying bioluminescent sea-kelp ribbons draped from column capitals
    ctx.strokeStyle = 'rgba(62, 168, 152, 0.48)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(c.x + c.w * 0.6, 84);
    ctx.quadraticCurveTo(c.x + c.w * 0.6 + Math.sin(time * 1.4 + i) * 14, 190, c.x + c.w * 0.45, 290);
    ctx.stroke();
  }
  // Jagged limestone stalactites across ceiling
  ctx.fillStyle = '#081922';
  const spikes = [84, 174, 296, 422, 878, 1020, 1146, 1236];
  for (let i = 0; i < spikes.length; i += 1) {
    const sx = spikes[i];
    const len = 62 + (i % 3) * 34;
    ctx.beginPath();
    ctx.moveTo(sx - 30, 0);
    ctx.lineTo(sx, len);
    ctx.lineTo(sx + 28, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintMonumentalDivingBell(ctx, cx, cy, time) {
  ctx.save();
  // Heavy iron hoist chains descending from oculus
  ctx.strokeStyle = '#1f2828';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, cy - 148);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 224, 146, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 48, 0);
  ctx.lineTo(cx - 48, cy - 92);
  ctx.moveTo(cx + 48, 0);
  ctx.lineTo(cx + 48, cy - 92);
  ctx.stroke();

  const bell = ctx.createLinearGradient(cx - 114, cy - 140, cx + 114, cy + 148);
  bell.addColorStop(0, '#ffe89e');
  bell.addColorStop(0.28, '#cf903a');
  bell.addColorStop(0.64, '#3b7e74');
  bell.addColorStop(1, '#183638');
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.arc(cx, cy - 42, 94, Math.PI, 0);
  ctx.lineTo(cx + 116, cy + 150);
  ctx.lineTo(cx - 116, cy + 150);
  ctx.closePath();
  ctx.fill();

  // Riveted panel seams & verdigris barnacle skirt
  ctx.strokeStyle = 'rgba(18, 28, 26, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy - 122);
  ctx.lineTo(cx - 62, cy + 148);
  ctx.moveTo(cx + 48, cy - 122);
  ctx.lineTo(cx + 62, cy + 148);
  ctx.stroke();

  ctx.fillStyle = '#e2ab50';
  ctx.fillRect(cx - 108, cy - 22, 216, 16);
  for (let r = -96; r <= 96; r += 24) {
    ctx.fillStyle = '#fff2be';
    ctx.beginPath();
    ctx.arc(cx + r, cy - 14, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#241a0d';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 148, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#192628';
  ctx.strokeStyle = '#e5b762';
  ctx.lineWidth = 1.4;
  ctx.fillRect(cx - 42, cy - 64, 84, 18);
  ctx.strokeRect(cx - 42, cy - 64, 84, 18);
  ctx.fillStyle = '#ffe599';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VANE · 1894', cx, cy - 54.5);

  const pulse = 0.84 + 0.16 * Math.sin(time * 2.8);
  const pg = ctx.createRadialGradient(cx, cy + 44, 6, cx, cy + 44, 56 * pulse);
  pg.addColorStop(0, 'rgba(255, 246, 186, 0.96)');
  pg.addColorStop(0.6, 'rgba(116, 238, 220, 0.5)');
  pg.addColorStop(1, 'rgba(116, 238, 220, 0)');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(cx, cy + 44, 56 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e8ba62';
  ctx.beginPath();
  ctx.arc(cx, cy + 44, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8f8ec';
  ctx.beginPath();
  ctx.arc(cx, cy + 44, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#262018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 25, cy + 44);
  ctx.lineTo(cx + 25, cy + 44);
  ctx.moveTo(cx, cy + 19);
  ctx.lineTo(cx, cy + 69);
  ctx.stroke();
  ctx.restore();
}

function paintManifestPlinth(ctx, cx, cy, hasLedger) {
  ctx.save();
  ctx.fillStyle = '#2c505a';
  ctx.beginPath();
  ctx.roundRect(cx - 46, cy - 30, 92, 62, 6);
  ctx.fill();
  ctx.fillStyle = '#3f6a76';
  ctx.fillRect(cx - 54, cy - 38, 108, 12);
  if (hasLedger) {
    ctx.fillStyle = '#234252';
    ctx.beginPath();
    ctx.roundRect(cx - 32, cy - 56, 64, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#ffdf7e';
    ctx.fillRect(cx - 8, cy - 56, 16, 20);
  }
  ctx.restore();
}
