// Room II painterly scene: The Drowned Bell-Foundry — vaulted soot brick, molten hearth, bronze bell.

import {
  paintAtmosphericMotes,
  paintFlamePlume,
  paintPaperGlazeAndVignette,
  paintVolumetricLightCone,
  paintWeatheredMasonry,
} from '../painter.js';

export function paintFoundryScene(ctx, painter, worldState, time) {
  const bg = ctx.createRadialGradient(310, 440, 40, 640, 320, 860);
  bg.addColorStop(0, '#803416');
  bg.addColorStop(0.42, '#2d1c18');
  bg.addColorStop(1, '#0d1018');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  paintWeatheredMasonry(ctx, { x: 0, y: 60, w: 1280, h: 496, rowH: 30 }, 2048, 310);

  // Receding cathedral brick arches & cool twilight clerestory shaft contrasting the molten furnace
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = i === 1 ? '#294846' : '#232026';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.arc(260 + i * 380, 370, 296, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 178, 96, 0.2)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // High mullioned twilight window casting cool sea-blue counter-shaft across upper arches
  ctx.fillStyle = '#33577d';
  ctx.beginPath();
  ctx.arc(886, 152, 42, Math.PI, 0);
  ctx.lineTo(928, 214);
  ctx.lineTo(844, 214);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#12151c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(886, 110);
  ctx.lineTo(886, 214);
  ctx.moveTo(844, 166);
  ctx.lineTo(928, 166);
  ctx.stroke();
  paintVolumetricLightCone(ctx, 886, 180, 28, 790, 560, 115, 'rgba(128, 182, 232, 0.22)', 'rgba(92, 146, 200, 0.08)');

  // Far-left stone-voussoir doorway opening back to dusk Causeway
  const exitGrad = ctx.createLinearGradient(72, 290, 185, 558);
  exitGrad.addColorStop(0, '#364d75');
  exitGrad.addColorStop(0.56, '#d08158');
  exitGrad.addColorStop(1, '#26344a');
  ctx.fillStyle = exitGrad;
  ctx.beginPath();
  ctx.arc(124, 368, 54, Math.PI, 0);
  ctx.lineTo(178, 556);
  ctx.lineTo(70, 556);
  ctx.closePath();
  ctx.fill();
  for (let v = 0; v < 7; v += 1) {
    const a0 = Math.PI + (v / 7) * Math.PI;
    const a1 = Math.PI + ((v + 1) / 7) * Math.PI;
    ctx.fillStyle = v % 2 === 0 ? '#3e3638' : '#2a2427';
    ctx.beginPath();
    ctx.arc(124, 368, 66, a0, a1);
    ctx.arc(124, 368, 54, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }

  // Wet cast-iron & soot-stone foundry floor with glowing molten hearth reflection
  const floor = ctx.createLinearGradient(0, 548, 0, 800);
  floor.addColorStop(0, '#4c2d1f');
  floor.addColorStop(0.24, '#241715');
  floor.addColorStop(1, '#0d0b0f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 548, 1280, 252);

  const hearthBounce = ctx.createRadialGradient(310, 568, 14, 310, 578, 250);
  hearthBounce.addColorStop(0, 'rgba(255, 194, 92, 0.44)');
  hearthBounce.addColorStop(1, 'rgba(255, 130, 42, 0)');
  ctx.fillStyle = hearthBounce;
  ctx.fillRect(80, 548, 480, 120);

  // Sculpted brick casting hearth, roaring flames & steaming copper Rosin Wax Basin
  paintCastingHearth(ctx, 308, 484, worldState.sluiceDrained, time);
  paintColossalBell(ctx, 642, 114, worldState, time);
  paintChimePipeRack(ctx, 830, 362, worldState, time);
  paintSpiralStairAlcove(ctx, 1144, 412, 'right');

  // Foreground storytelling silhouette: iron casting crucible tucked cleanly beside furnace base
  ctx.fillStyle = '#1d191c';
  ctx.beginPath();
  ctx.moveTo(398, 558);
  ctx.lineTo(404, 534);
  ctx.lineTo(432, 534);
  ctx.lineTo(438, 558);
  ctx.closePath();
  ctx.fill();

  paintAtmosphericMotes(ctx, time * 1.4, 36, 'rgba(255, 202, 98, 0.78)', 60, 552);
  paintPaperGlazeAndVignette(ctx, painter, 'bell-foundry');
}

function paintCastingHearth(ctx, cx, cy, sluiceDrained, time) {
  const boost = sluiceDrained ? 1.38 : 0.72;
  const flick = (0.9 + 0.1 * Math.sin(time * 8.4)) * boost;
  const fireGlow = ctx.createRadialGradient(cx, cy - 16, 14, cx, cy - 16, 280 * flick);
  fireGlow.addColorStop(0, 'rgba(255, 240, 152, 0.94)');
  fireGlow.addColorStop(0.35, 'rgba(255, 132, 40, 0.5)');
  fireGlow.addColorStop(0.75, 'rgba(182, 54, 16, 0.14)');
  fireGlow.addColorStop(1, 'rgba(182, 54, 16, 0)');
  ctx.fillStyle = fireGlow;
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 280 * flick, 0, Math.PI * 2);
  ctx.fill();

  // Tapered brick hood & forge masonry
  const hood = ctx.createLinearGradient(cx - 90, 60, cx + 90, 556);
  hood.addColorStop(0, '#3a221a');
  hood.addColorStop(1, '#1d1210');
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 54);
  ctx.lineTo(cx + 52, 54);
  ctx.lineTo(cx + 90, 354);
  ctx.lineTo(cx + 90, 556);
  ctx.lineTo(cx - 90, 556);
  ctx.lineTo(cx - 90, 354);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#17181d';
  ctx.fillRect(cx - 72, 272, 144, 10);
  ctx.fillRect(cx - 90, 348, 180, 12);

  // Firebox mouth & roaring leaping flame plume
  const coals = ctx.createRadialGradient(cx, cy - 14, 8, cx, cy - 14, 68);
  coals.addColorStop(0, '#fff9c4');
  coals.addColorStop(0.45, '#ff982b');
  coals.addColorStop(1, '#7a200a');
  ctx.fillStyle = coals;
  ctx.beginPath();
  ctx.arc(cx, cy - 8, 56, Math.PI, 0);
  ctx.lineTo(cx + 56, cy + 22);
  ctx.lineTo(cx - 56, cy + 22);
  ctx.closePath();
  ctx.fill();
  paintFlamePlume(ctx, cx, cy + 16, sluiceDrained ? 1.55 : 0.9, time);

  // Hammered copper Rosin Wax Basin resting on hearth lip
  ctx.fillStyle = '#c47c34';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 32, 48, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sluiceDrained ? '#ffde6b' : '#8a622a';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 29, 37, 11, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintColossalBell(ctx, cx, topY, worldState, time) {
  ctx.save();
  ctx.fillStyle = '#241812';
  ctx.fillRect(cx - 196, topY - 12, 392, 22);
  ctx.strokeStyle = '#3b3330';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(cx + 70, topY + 46, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#4c2d1b';
  ctx.beginPath();
  ctx.roundRect(cx - 56, topY + 26, 112, 32, 6);
  ctx.fill();

  if (worldState.bellRung) {
    for (let ring = 0; ring < 3; ring += 1) {
      const prog = (time * 0.55 + ring * 0.33) % 1;
      ctx.strokeStyle = `rgba(255, 226, 134, ${(1 - prog) * 0.68})`;
      ctx.lineWidth = 3.2 * (1 - prog) + 1;
      ctx.beginPath();
      ctx.arc(cx, topY + 196, 94 + prog * 158, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.translate(cx, topY + 56);
  ctx.rotate(worldState.bellRung ? Math.sin(time * 3.8) * 0.045 : 0);
  const bellGrad = ctx.createLinearGradient(-116, 0, 116, 226);
  bellGrad.addColorStop(0, '#ffd886');
  bellGrad.addColorStop(0.24, '#cc8838');
  bellGrad.addColorStop(0.56, '#567668');
  bellGrad.addColorStop(0.86, '#343b37');
  bellGrad.addColorStop(1, '#1a1a1a');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-45, 6);
  ctx.quadraticCurveTo(-58, 78, -90, 158);
  ctx.quadraticCurveTo(-108, 198, -118, 222);
  ctx.lineTo(118, 222);
  ctx.quadraticCurveTo(108, 198, 90, 158);
  ctx.quadraticCurveTo(58, 78, 45, 6);
  ctx.closePath();
  ctx.fill();

  // Warm left molten sheen highlight & embossed relief rings
  ctx.fillStyle = 'rgba(255, 234, 170, 0.28)';
  ctx.beginPath();
  ctx.moveTo(-36, 14);
  ctx.quadraticCurveTo(-50, 90, -88, 204);
  ctx.lineTo(-56, 204);
  ctx.quadraticCurveTo(-28, 94, -16, 14);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 228, 152, 0.62)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-60, 72);
  ctx.quadraticCurveTo(0, 84, 60, 72);
  ctx.moveTo(-96, 180);
  ctx.quadraticCurveTo(0, 196, 96, 180);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 234, 174, 0.65)';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OAKHAVEN · 1841', 0, 64);

  ctx.fillStyle = '#22170f';
  ctx.beginPath();
  ctx.ellipse(0, 222, 108, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dfa34e';
  ctx.beginPath();
  ctx.arc(0, 230, 18, 0, Math.PI * 2);
  ctx.fill();

  // Jagged glowing hairline fissure (or gleaming cured rosin gold inlay!)
  ctx.strokeStyle = worldState.bellSealed ? '#ffe482' : '#160906';
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(-14, 104);
  ctx.lineTo(-3, 138);
  ctx.lineTo(-19, 170);
  ctx.lineTo(-6, 206);
  ctx.stroke();
  ctx.strokeStyle = worldState.bellSealed ? '#fff8d4' : '#ff7228';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function paintChimePipeRack(ctx, cx, cy, worldState, time) {
  ctx.save();
  ctx.fillStyle = '#241711';
  ctx.beginPath();
  ctx.roundRect(cx - 54, cy - 98, 108, 196, 7);
  ctx.fill();
  const heights = [122, 146, 172];
  const labels = ['A', 'C', 'D'];
  for (let i = 0; i < 3; i += 1) {
    const px = cx - 30 + i * 30;
    const h = heights[i];
    const active = i === 2;
    const pipe = ctx.createLinearGradient(px - 9, 0, px + 9, 0);
    pipe.addColorStop(0, active ? '#ffe8a2' : '#cf9c56');
    pipe.addColorStop(0.5, active ? '#d68f36' : '#855d2c');
    pipe.addColorStop(1, '#3b2410');
    ctx.fillStyle = pipe;
    ctx.beginPath();
    ctx.roundRect(px - 9, cy + 78 - h, 18, h, 4);
    ctx.fill();
    ctx.fillStyle = active ? '#ffe9a4' : '#cbb694';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], px, cy + 91);
  }
  if (worldState.chimePipeIndex > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    ctx.strokeStyle = `rgba(255, 224, 132, ${0.42 + pulse * 0.4})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx + 30, cy - 10, 16 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintSpiralStairAlcove(ctx, cx, cy, side) {
  ctx.save();
  const shaft = ctx.createLinearGradient(cx, cy - 160, cx, cy + 150);
  shaft.addColorStop(0, 'rgba(136, 188, 240, 0.54)');
  shaft.addColorStop(0.55, 'rgba(42, 68, 102, 0.34)');
  shaft.addColorStop(1, 'rgba(16, 24, 38, 0.24)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.arc(cx, cy - 86, 66, Math.PI, 0);
  ctx.lineTo(cx + 66, cy + 144);
  ctx.lineTo(cx - 66, cy + 144);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#18202c';
  ctx.fillRect(cx - 8, cy - 134, 16, 278);
  for (let i = 0; i < 8; i += 1) {
    const sy = cy + 124 - i * 31;
    const phase = (i / 7) * Math.PI * 1.45 + (side === 'left' ? 0.6 : 0);
    const dir = Math.cos(phase);
    const w = 18 + Math.abs(dir) * 44;
    const x0 = dir >= 0 ? cx : cx - w;
    ctx.fillStyle = dir >= 0 ? '#35475c' : '#1e2836';
    ctx.beginPath();
    ctx.moveTo(cx, sy);
    ctx.lineTo(x0 + (dir >= 0 ? w : 0), sy - 8);
    ctx.lineTo(x0 + (dir >= 0 ? w : 0), sy + 6);
    ctx.lineTo(cx, sy + 11);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#cf9f54';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - 50, cy + 118);
  ctx.bezierCurveTo(cx + 58, cy + 52, cx - 58, cy - 20, cx + 48, cy - 92);
  ctx.stroke();
  ctx.restore();
}
