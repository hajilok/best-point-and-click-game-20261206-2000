// Room I painterly scene: The Low-Tide Causeway — golden-apricot dusk, belfry arch, wet cobbles.

import {
  paintAtmosphericMotes,
  paintBillowingClouds,
  paintFlamePlume,
  paintPaperGlazeAndVignette,
  paintVolumetricLightCone,
  paintWeatheredMasonry,
} from '../painter.js';

export function paintCausewayScene(ctx, painter, worldState, time) {
  paintTwilightSkyAndBay(ctx, worldState, time);
  paintBelfryFoundryFacade(ctx, worldState, time);
  paintWetCausewayQuay(ctx, worldState, time);
  paintCausewayProps(ctx, worldState, time);

  // Soft feathered lantern light scatter dissolving onto the wet flagstones
  paintVolumetricLightCone(
    ctx,
    756,
    228,
    14,
    756,
    592,
    185,
    'rgba(255, 234, 156, 0.56)',
    'rgba(246, 176, 84, 0.22)',
  );
  paintAtmosphericMotes(ctx, time, 28, 'rgba(255, 224, 152, 0.5)', 0, 580);
  paintPaperGlazeAndVignette(ctx, painter, 'causeway-pier');
}

function paintTwilightSkyAndBay(ctx, worldState, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 426);
  sky.addColorStop(0, '#0a1324');
  sky.addColorStop(0.24, '#1b2d4c');
  sky.addColorStop(0.5, '#544e6a');
  sky.addColorStop(0.74, '#c77150');
  sky.addColorStop(0.91, '#f4b064');
  sky.addColorStop(1, '#ffe4a2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 440);

  // Crepuscular sunset glow behind the western headland
  const sun = ctx.createRadialGradient(318, 358, 12, 318, 358, 380);
  sun.addColorStop(0, 'rgba(255, 244, 194, 0.96)');
  sun.addColorStop(0.26, 'rgba(248, 168, 92, 0.55)');
  sun.addColorStop(0.62, 'rgba(184, 88, 68, 0.16)');
  sun.addColorStop(1, 'rgba(20, 32, 52, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 880, 440);

  // Organic billowing coastal cumulus banks (varied silhouettes, zero pill repeats!)
  paintBillowingClouds(ctx, [
    { x: 185, y: 126, w: 340, h: 68, top: '#182540', mid: '#484764', rim: '#ea9b66', seed: 3 },
    { x: 560, y: 88, w: 420, h: 74, top: '#152038', mid: '#3c405c', rim: '#d9885c', seed: 11 },
    { x: 1055, y: 114, w: 360, h: 66, top: '#121d33', mid: '#313a54', rim: '#bd7558', seed: 19 },
    { x: 292, y: 234, w: 280, h: 42, top: '#4a4762', mid: '#986364', rim: '#f8c37c', seed: 29 },
    { x: 1140, y: 224, w: 290, h: 44, top: '#25304a', mid: '#5a4d62', rim: '#df9164', seed: 41 },
  ]);

  // Layered misty headlands (far violet-slate bluff + nearer rocky headland & varied Oakhaven harbor town)
  ctx.fillStyle = '#334057';
  ctx.beginPath();
  ctx.moveTo(0, 386);
  ctx.bezierCurveTo(95, 310, 210, 326, 330, 354);
  ctx.bezierCurveTo(395, 368, 455, 372, 520, 386);
  ctx.lineTo(520, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();

  // Rocky eastern headland + terraced organic coastal town roofline (varied chimneys, gables, warm windows)
  ctx.fillStyle = '#182334';
  ctx.beginPath();
  ctx.moveTo(860, 388);
  ctx.bezierCurveTo(960, 336, 1050, 322, 1142, 314);
  ctx.bezierCurveTo(1205, 308, 1248, 294, 1280, 286);
  ctx.lineTo(1280, 430);
  ctx.lineTo(860, 430);
  ctx.closePath();
  ctx.fill();

  paintMistyHarborRoofline(ctx, 945, 352);
  paintHeadlandLighthouse(ctx, 1172, 306, worldState, time);

  // Coastal gulls wheeling softly across the apricot sky
  paintGull(ctx, 206 + Math.sin(time * 0.4) * 14, 168 + Math.cos(time * 0.9) * 4, 12, time);
  paintGull(ctx, 258 + Math.sin(time * 0.4 + 1.1) * 12, 148 + Math.cos(time * 1.1) * 4, 9, time + 1.3);
  paintGull(ctx, 962 + Math.sin(time * 0.35) * 14, 152 + Math.cos(time * 0.8) * 4, 10, time + 2.2);

  // Oil-painted twilight harbor tidewater
  const seaTop = 380 + (worldState.sluiceDrained ? 8 : 0);
  const sea = ctx.createLinearGradient(0, seaTop, 0, 580);
  sea.addColorStop(0, '#3e4e68');
  sea.addColorStop(0.2, '#223650');
  sea.addColorStop(0.65, '#142336');
  sea.addColorStop(1, '#0c1522');
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaTop, 1280, 200);

  // Soft apricot reflection glaze on the bay surface
  const sheen = ctx.createRadialGradient(318, seaTop + 16, 10, 318, seaTop + 52, 240);
  sheen.addColorStop(0, 'rgba(255, 206, 124, 0.52)');
  sheen.addColorStop(0.48, 'rgba(214, 126, 82, 0.22)');
  sheen.addColorStop(1, 'rgba(20, 34, 54, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(20, seaTop, 560, 170);

  // Painterly curved wave shimmer strokes
  for (let i = 0; i < 38; i += 1) {
    const wy = seaTop + 6 + i * 4.4;
    const warm = i % 2 === 0;
    const bx = warm ? 318 + Math.sin(i * 1.7 + time * 1.4) * 46 : ((i * 173) % 1180) + 40;
    const span = warm ? Math.max(24, 136 - i * 2.5) : 32 + (i % 4) * 16;
    ctx.strokeStyle = warm
      ? `rgba(255, 208, 128, ${Math.max(0.1, 0.48 - i * 0.01)})`
      : 'rgba(130, 170, 204, 0.14)';
    ctx.lineWidth = warm ? 2.1 : 1.3;
    ctx.beginPath();
    ctx.moveTo(bx - span * 0.5, wy);
    ctx.quadraticCurveTo(bx, wy + Math.sin(time * 2.1 + i) * 2.4, bx + span * 0.5, wy);
    ctx.stroke();
  }

  paintMooredSalvageKetch(ctx, 356, seaTop + 22 + Math.sin(time * 1.3) * 2);
  paintBarnaclePilings(ctx, [52, 246, 444, 1068], seaTop + 66, worldState.sluiceDrained);
}

function paintMistyHarborRoofline(ctx, startX, baseY) {
  ctx.save();
  // Varied organic hillside village silhouettes with sloped gables, chimneys, and tiny amber hearth-lights
  const roofs = [
    { x: 0, w: 32, h: 24, p: 11, chim: true },
    { x: 26, w: 42, h: 32, p: 16, chim: false },
    { x: 64, w: 28, h: 20, p: 9, chim: true },
    { x: 88, w: 46, h: 36, p: 14, chim: true },
    { x: 128, w: 36, h: 26, p: 12, chim: false },
  ];
  for (let i = 0; i < roofs.length; i += 1) {
    const r = roofs[i];
    const rx = startX + r.x;
    const ry = baseY - r.h - i * 4;
    ctx.fillStyle = i % 2 === 0 ? '#141d2d' : '#1b273a';
    ctx.beginPath();
    ctx.moveTo(rx, baseY + 14);
    ctx.lineTo(rx, ry);
    ctx.lineTo(rx + r.w * 0.45, ry - r.p);
    ctx.lineTo(rx + r.w, ry + 2);
    ctx.lineTo(rx + r.w, baseY + 14);
    ctx.closePath();
    ctx.fill();
    if (r.chim) ctx.fillRect(rx + r.w * 0.72, ry - r.p + 1, 5, 11);
    // Warm flickering dusk windows (irregular organic spacing)
    ctx.fillStyle = 'rgba(255, 204, 116, 0.82)';
    ctx.fillRect(rx + 8, ry + 8, 4, 5);
    if (r.w > 34) ctx.fillRect(rx + r.w - 14, ry + 11, 4, 5);
  }
  ctx.restore();
}

function paintHeadlandLighthouse(ctx, cx, baseY, worldState, time) {
  ctx.save();
  ctx.fillStyle = '#111926';
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY);
  ctx.lineTo(cx - 12, baseY - 102);
  ctx.lineTo(cx + 12, baseY - 102);
  ctx.lineTo(cx + 18, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e2c40';
  ctx.fillRect(cx - 14, baseY - 120, 28, 18);
  ctx.fillStyle = '#111926';
  ctx.beginPath();
  ctx.arc(cx, baseY - 120, 16, Math.PI, 0);
  ctx.fill();

  const lit = worldState.beaconAligned;
  const glow = ctx.createRadialGradient(cx, baseY - 111, 2, cx, baseY - 111, lit ? 48 : 22);
  glow.addColorStop(0, 'rgba(255, 240, 174, 0.96)');
  glow.addColorStop(1, 'rgba(255, 198, 96, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, baseY - 111, lit ? 48 : 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff5be' : `rgba(255, 214, 122, ${0.55 + 0.25 * Math.sin(time * 2.4)})`;
  ctx.fillRect(cx - 9, baseY - 117, 18, 12);

  if (lit) {
    paintVolumetricLightCone(
      ctx,
      cx,
      baseY - 110,
      7,
      1170,
      542,
      74,
      'rgba(255, 232, 140, 0.62)',
      'rgba(116, 244, 224, 0.3)',
    );
  }
  ctx.restore();
}

function paintMooredSalvageKetch(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 20, 34, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 54, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#172030';
  ctx.beginPath();
  ctx.moveTo(x - 56, y - 4);
  ctx.quadraticCurveTo(x - 4, y + 3, x + 52, y - 6);
  ctx.lineTo(x + 40, y + 12);
  ctx.quadraticCurveTo(x, y + 16, x - 40, y + 12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#cf8446';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 46, y + 2);
  ctx.quadraticCurveTo(x, y + 7, x + 44, y + 1);
  ctx.stroke();

  ctx.strokeStyle = '#151e2e';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(x - 48, y - 3);
  ctx.lineTo(x - 76, y - 16);
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x - 10, y - 82);
  ctx.moveTo(x + 22, y - 1);
  ctx.lineTo(x + 22, y - 56);
  ctx.stroke();

  // Furled tanbark sails & fine rigging stays
  ctx.fillStyle = '#5e4338';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 64);
  ctx.quadraticCurveTo(x + 8, y - 42, x + 16, y - 14);
  ctx.lineTo(x - 9, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 23, y - 44);
  ctx.quadraticCurveTo(x + 36, y - 30, x + 44, y - 12);
  ctx.lineTo(x + 23, y - 14);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(24, 34, 52, 0.72)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 74, y - 15);
  ctx.lineTo(x - 10, y - 78);
  ctx.lineTo(x + 22, y - 52);
  ctx.lineTo(x + 48, y - 5);
  ctx.stroke();

  ctx.fillStyle = '#ffe594';
  ctx.beginPath();
  ctx.arc(x - 10, y - 82, 3, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 4, 2.2, 0, Math.PI * 2);
  ctx.arc(x + 20, y + 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBarnaclePilings(ctx, xs, baseY, drained) {
  for (const px of xs) {
    const h = drained ? 96 : 80;
    const g = ctx.createLinearGradient(px - 10, 0, px + 10, 0);
    g.addColorStop(0, '#5a4838');
    g.addColorStop(0.55, '#2b241f');
    g.addColorStop(1, '#141418');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(px - 9, baseY, 18, h, 3);
    ctx.fill();
    ctx.fillStyle = '#2d5c4f';
    ctx.beginPath();
    ctx.ellipse(px, baseY + h * 0.42, 11, 5, 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBelfryFoundryFacade(ctx, worldState, time) {
  ctx.save();
  // Soft drifting woodsmoke curling from the foundry stone chimney
  for (let s = 0; s < 6; s += 1) {
    const p = (time * 0.25 + s * 0.17) % 1;
    ctx.fillStyle = `rgba(196, 182, 180, ${(1 - p) * 0.24})`;
    ctx.beginPath();
    ctx.arc(556 + Math.sin(time + s) * 8 + p * 52, 152 - p * 98, 9 + p * 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#263347';
  ctx.fillRect(540, 154, 34, 66);
  ctx.fillRect(534, 148, 46, 10);

  // Main coastal masonry belfry & stepped granite buttresses (clipped for painterly masonry)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(486, 558);
  ctx.lineTo(506, 346);
  ctx.lineTo(524, 336);
  ctx.lineTo(526, 214);
  ctx.lineTo(638, 210);
  ctx.lineTo(646, 130);
  ctx.lineTo(756, 68);
  ctx.lineTo(866, 130);
  ctx.lineTo(874, 210);
  ctx.lineTo(932, 226);
  ctx.lineTo(938, 338);
  ctx.lineTo(958, 350);
  ctx.lineTo(972, 558);
  ctx.closePath();
  const wallGrad = ctx.createLinearGradient(488, 140, 970, 558);
  wallGrad.addColorStop(0, '#48576d');
  wallGrad.addColorStop(0.38, '#2b394e');
  wallGrad.addColorStop(0.84, '#1a2436');
  wallGrad.addColorStop(1, '#121a28');
  ctx.fillStyle = wallGrad;
  ctx.fill();
  ctx.clip();

  paintWeatheredMasonry(
    ctx,
    { x: 486, y: 120, w: 486, h: 440, rowH: 27, cutout: { x: 676, y: 318, w: 162, h: 245 } },
    1894,
    520,
  );
  // Warm damp waterline moss along the stone base
  const damp = ctx.createLinearGradient(0, 480, 0, 558);
  damp.addColorStop(0, 'rgba(32, 68, 62, 0)');
  damp.addColorStop(1, 'rgba(20, 48, 44, 0.56)');
  ctx.fillStyle = damp;
  ctx.fillRect(486, 480, 486, 78);
  ctx.restore();

  // Warm sunset rim-light grazing the left stone buttress & gable edge
  ctx.strokeStyle = 'rgba(248, 190, 114, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(526, 214);
  ctx.lineTo(524, 336);
  ctx.lineTo(506, 346);
  ctx.lineTo(488, 554);
  ctx.stroke();

  // Overlapping slate-shingled belfry roof gable + wrought-iron weathervane
  ctx.fillStyle = '#1b2638';
  ctx.beginPath();
  ctx.moveTo(620, 136);
  ctx.lineTo(756, 54);
  ctx.lineTo(892, 136);
  ctx.lineTo(870, 149);
  ctx.lineTo(756, 80);
  ctx.lineTo(642, 149);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8be72';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(621, 135);
  ctx.lineTo(756, 55);
  ctx.stroke();
  ctx.strokeStyle = '#121926';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(756, 54);
  ctx.lineTo(756, 28);
  ctx.moveTo(741, 38);
  ctx.lineTo(771, 38);
  ctx.stroke();

  // Open belfry arch + swaying weathered verdigris bronze bell
  ctx.fillStyle = '#3c4f6e';
  ctx.beginPath();
  ctx.arc(756, 164, 54, Math.PI, 0);
  ctx.lineTo(810, 224);
  ctx.lineTo(702, 224);
  ctx.closePath();
  ctx.fill();

  const sway = worldState.bellRung ? Math.sin(time * 4.2) * 0.08 : Math.sin(time * 0.9) * 0.015;
  ctx.save();
  ctx.translate(756, 130);
  ctx.rotate(sway);
  const bg = ctx.createLinearGradient(-32, 12, 32, 72);
  bg.addColorStop(0, '#f5c776');
  bg.addColorStop(0.35, '#9d793b');
  bg.addColorStop(0.75, '#4c7569');
  bg.addColorStop(1, '#242924');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-13, 14);
  ctx.quadraticCurveTo(-24, 42, -34, 66);
  ctx.lineTo(34, 66);
  ctx.quadraticCurveTo(24, 42, 13, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c36b';
  ctx.beginPath();
  ctx.arc(0, 69, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Blazing brass harbor lantern beneath belfry sill
  const flick = 0.88 + Math.sin(time * 7.3) * 0.12;
  const lamp = ctx.createRadialGradient(756, 228, 4, 756, 228, 108 * flick);
  lamp.addColorStop(0, 'rgba(255, 246, 192, 0.96)');
  lamp.addColorStop(0.34, 'rgba(255, 190, 88, 0.48)');
  lamp.addColorStop(1, 'rgba(255, 148, 52, 0)');
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(756, 228, 108 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5c8';
  ctx.fillRect(745, 216, 22, 25);
  ctx.fillStyle = '#9e6c2a';
  ctx.beginPath();
  ctx.moveTo(739, 216);
  ctx.lineTo(756, 203);
  ctx.lineTo(773, 216);
  ctx.closePath();
  ctx.fill();

  // Grand stone-voussoir Foundry Archway spilling molten light onto the wet stones
  const archX = 756;
  const archY = 368;
  const archGrad = ctx.createRadialGradient(archX, 456, 12, archX, 462, 162);
  archGrad.addColorStop(0, '#ffe9a4');
  archGrad.addColorStop(0.38, '#df7d2e');
  archGrad.addColorStop(0.76, '#6e2812');
  archGrad.addColorStop(1, '#240f09');
  ctx.fillStyle = archGrad;
  ctx.beginPath();
  ctx.arc(archX, archY, 70, Math.PI, 0);
  ctx.lineTo(archX + 70, 556);
  ctx.lineTo(archX - 70, 556);
  ctx.closePath();
  ctx.fill();

  // Interior foundry bell silhouette & chains glimpsed inside open arch
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(46, 18, 10, 0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(archX + 12, 300);
  ctx.lineTo(archX + 12, 438);
  ctx.moveTo(archX + 28, 300);
  ctx.lineTo(archX + 28, 438);
  ctx.stroke();
  ctx.fillStyle = 'rgba(56, 20, 10, 0.34)';
  ctx.beginPath();
  ctx.moveTo(archX - 10, 436);
  ctx.lineTo(archX + 48, 436);
  ctx.lineTo(archX + 36, 400);
  ctx.lineTo(archX + 2, 400);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Radiating weathered granite voussoir arch stones
  for (let v = 0; v < 9; v += 1) {
    const a0 = Math.PI + (v / 9) * Math.PI;
    const a1 = Math.PI + ((v + 1) / 9) * Math.PI;
    ctx.fillStyle = v % 2 === 0 ? '#405269' : '#2c3b50';
    ctx.strokeStyle = 'rgba(11, 16, 26, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(archX, archY, 82, a0, a1);
    ctx.arc(archX, archY, 68, a1, a0, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Heavy half-open timber foundry door with iron hinges
  ctx.fillStyle = '#3b2112';
  ctx.beginPath();
  ctx.moveTo(archX - 68, 368);
  ctx.lineTo(archX - 30, 380);
  ctx.lineTo(archX - 30, 554);
  ctx.lineTo(archX - 68, 556);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#191d26';
  ctx.fillRect(archX - 68, 412, 34, 6);
  ctx.fillRect(archX - 68, 494, 34, 6);

  // Brass transom plaque: BELL-FOUNDRY
  ctx.fillStyle = '#182130';
  ctx.strokeStyle = '#dfb062';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(692, 254, 128, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8d27c';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BELL-FOUNDRY', 756, 265.5);
  ctx.restore();
}

function paintWetCausewayQuay(ctx, worldState, time) {
  ctx.save();
  // Perspective wet stone causeway quay (y = 548..800) with glistening puddles & warm doorway reflections
  const deck = ctx.createLinearGradient(0, 546, 0, 800);
  deck.addColorStop(0, '#3d4e66');
  deck.addColorStop(0.18, '#233044');
  deck.addColorStop(0.45, '#151e2c');
  deck.addColorStop(1, '#0a0f18');
  ctx.fillStyle = deck;
  ctx.fillRect(0, 548, 1280, 252);

  // Warm amber doorway & sunset wet puddle reflections painted across the stone deck!
  const puddle1 = ctx.createRadialGradient(756, 574, 14, 756, 586, 280);
  puddle1.addColorStop(0, 'rgba(255, 212, 114, 0.56)');
  puddle1.addColorStop(0.46, 'rgba(232, 138, 60, 0.24)');
  puddle1.addColorStop(1, 'rgba(232, 138, 60, 0)');
  ctx.fillStyle = puddle1;
  ctx.fillRect(420, 548, 680, 120);

  const puddle2 = ctx.createRadialGradient(340, 576, 8, 340, 584, 160);
  puddle2.addColorStop(0, 'rgba(248, 184, 112, 0.34)');
  puddle2.addColorStop(1, 'rgba(248, 184, 112, 0)');
  ctx.fillStyle = puddle2;
  ctx.fillRect(140, 548, 400, 110);

  // Weathered granite seawall coping border
  ctx.fillStyle = '#4c5f78';
  ctx.fillRect(0, 546, 1280, 9);
  ctx.strokeStyle = 'rgba(252, 204, 128, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 548);
  ctx.lineTo(1280, 548);
  ctx.stroke();

  // Organic perspective flagstones (varying lengths, soft specular edges)
  let s = 4421;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let row = 0; row < 4; row += 1) {
    const cy = 558 + row * 16;
    const h = 12 + row * 1.4;
    let x = -20 + (row % 2) * 28;
    while (x < 1290) {
      const w = 38 + Math.floor(rnd() * 34) + row * 6;
      const warm = Math.max(0, 1 - Math.abs(x + w * 0.5 - 756) / 310);
      ctx.fillStyle = warm > 0.2 ? `rgba(208, 144, 78, ${0.14 + warm * 0.26})` : `rgba(82, 108, 138, ${0.16 + rnd() * 0.1})`;
      ctx.beginPath();
      ctx.roundRect(x, cy, w, h, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(9, 13, 21, 0.48)';
      ctx.lineWidth = 1;
      ctx.stroke();
      x += w + 3;
    }
  }

  // Coiled hawser rope & draped mooring line on left quay
  ctx.strokeStyle = '#785a3a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(36, 496);
  ctx.quadraticCurveTo(106, 544 + Math.sin(time * 1.6) * 2, 174, 518);
  ctx.stroke();
  ctx.restore();
}

function paintCausewayProps(ctx, worldState, time) {
  paintTideWheel(ctx, 174, 492, worldState.sluiceDrained, time);
  paintSalvageChest(ctx, 342, 542, worldState.lockboxOpened);
  paintWeatheredDecreeBoard(ctx, 576, 392);
  paintEmberBrazier(ctx, 1044, 558, time);
  paintArchedSeaGate(ctx, 1170, 516, worldState, time);
}

function paintTideWheel(ctx, cx, cy, drained, time) {
  ctx.save();
  if (drained) {
    ctx.fillStyle = 'rgba(182, 236, 242, 0.46)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 26 + i * 10, cy + 72 + Math.sin(time * 6 + i) * 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const stone = ctx.createLinearGradient(cx - 44, cy - 26, cx + 44, cy + 76);
  stone.addColorStop(0, '#556a84');
  stone.addColorStop(0.55, '#2b394d');
  stone.addColorStop(1, '#161e2b');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.roundRect(cx - 40, cy - 16, 80, 92, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 206, 134, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 38, cy - 12);
  ctx.lineTo(cx - 38, cy + 72);
  ctx.stroke();

  ctx.strokeStyle = '#181e28';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy + 28);
  ctx.lineTo(cx - 20, cy + 74);
  ctx.moveTo(cx + 20, cy + 28);
  ctx.lineTo(cx + 20, cy + 74);
  ctx.stroke();

  ctx.translate(cx, cy - 14);
  ctx.rotate(drained ? 0.95 + Math.sin(time * 0.5) * 0.02 : 0.18);
  const brass = ctx.createLinearGradient(-40, -40, 40, 40);
  brass.addColorStop(0, '#ffec9f');
  brass.addColorStop(0.48, '#cd8634');
  brass.addColorStop(1, '#683812');
  ctx.strokeStyle = '#1c1006';
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = brass;
  ctx.lineWidth = 5.8;
  ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.strokeStyle = '#1c1006';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 45, Math.sin(a) * 45);
    ctx.stroke();
    ctx.strokeStyle = brass;
    ctx.lineWidth = 3.8;
    ctx.stroke();
  }
  ctx.fillStyle = '#f5c76e';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintSalvageChest(ctx, cx, cy, opened) {
  ctx.save();
  // Coiled hemp rope & glowing green glass fishing float beside chest
  ctx.fillStyle = '#3c9486';
  ctx.beginPath();
  ctx.arc(cx - 52, cy + 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(218, 255, 246, 0.62)';
  ctx.beginPath();
  ctx.arc(cx - 55, cy + 8, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(5, 8, 14, 0.56)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 22, 56, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const wood = ctx.createLinearGradient(cx - 44, cy - 34, cx + 44, cy + 22);
  wood.addColorStop(0, '#855430');
  wood.addColorStop(0.58, '#4e2e18');
  wood.addColorStop(1, '#29170c');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.roundRect(cx - 44, cy - 24, 88, 44, 5);
  ctx.fill();
  if (opened) {
    ctx.fillStyle = '#ffd573';
    ctx.fillRect(cx - 38, cy - 30, 76, 8);
    ctx.fillStyle = '#5e381f';
    ctx.beginPath();
    ctx.moveTo(cx - 44, cy - 24);
    ctx.lineTo(cx - 50, cy - 52);
    ctx.lineTo(cx + 38, cy - 52);
    ctx.lineTo(cx + 44, cy - 24);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#945d34';
    ctx.beginPath();
    ctx.roundRect(cx - 46, cy - 37, 92, 16, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#e8ba60';
  ctx.fillRect(cx - 30, cy - 35, 8, 55);
  ctx.fillRect(cx + 22, cy - 35, 8, 55);
  ctx.fillStyle = '#ffe088';
  ctx.beginPath();
  ctx.roundRect(cx - 10, cy - 20, 20, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#1b1106';
  ctx.beginPath();
  ctx.arc(cx, cy - 11, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 1.6, cy - 10, 3.2, 7);
  ctx.restore();
}

function paintWeatheredDecreeBoard(ctx, cx, cy) {
  ctx.save();
  // Weathered timber harbour posting board with copper-flashed eave & tea-stained curled parchment
  ctx.fillStyle = '#2d1c11';
  ctx.beginPath();
  ctx.roundRect(cx - 42, cy - 48, 84, 96, 4);
  ctx.fill();
  ctx.fillStyle = '#3b645c';
  ctx.beginPath();
  ctx.moveTo(cx - 49, cy - 48);
  ctx.lineTo(cx + 49, cy - 48);
  ctx.lineTo(cx + 43, cy - 58);
  ctx.lineTo(cx - 43, cy - 58);
  ctx.closePath();
  ctx.fill();

  // Tea-stained weathered vellum with torn corner (NOT a flat white iOS doc icon!)
  const parch = ctx.createLinearGradient(cx - 30, cy - 38, cx + 32, cy + 38);
  parch.addColorStop(0, '#e8cfa0');
  parch.addColorStop(0.65, '#cfa972');
  parch.addColorStop(1, '#a9804c');
  ctx.fillStyle = parch;
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - 36);
  ctx.lineTo(cx + 28, cy - 39);
  ctx.lineTo(cx + 31, cy + 26);
  ctx.lineTo(cx + 22, cy + 36);
  ctx.lineTo(cx - 28, cy + 38);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7e241d';
  ctx.fillRect(cx - 22, cy - 28, 44, 5);
  ctx.strokeStyle = 'rgba(66, 44, 24, 0.72)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 21, cy - 16 + i * 8);
    ctx.lineTo(cx + (i % 2 === 0 ? 19 : 11), cy - 16 + i * 8);
    ctx.stroke();
  }
  // Crimson Guild wax seal & frayed cloth ribbons
  ctx.fillStyle = '#b42b22';
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy + 21);
  ctx.lineTo(cx + 5, cy + 35);
  ctx.lineTo(cx + 12, cy + 30);
  ctx.lineTo(cx + 19, cy + 35);
  ctx.lineTo(cx + 16, cy + 21);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 12, cy + 18, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintEmberBrazier(ctx, cx, cy, time) {
  ctx.save();
  const flick = 0.86 + 0.14 * Math.sin(time * 9.2);
  const glow = ctx.createRadialGradient(cx, cy - 38, 6, cx, cy - 38, 134 * flick);
  glow.addColorStop(0, 'rgba(255, 222, 128, 0.82)');
  glow.addColorStop(0.42, 'rgba(235, 118, 42, 0.32)');
  glow.addColorStop(1, 'rgba(235, 118, 42, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy - 38, 134 * flick, 0, Math.PI * 2);
  ctx.fill();

  // Heavy wrought-iron harbor tripod & riveted ember cage
  ctx.strokeStyle = '#151922';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy - 18);
  ctx.lineTo(cx - 25, cy + 18);
  ctx.moveTo(cx + 16, cy - 18);
  ctx.lineTo(cx + 25, cy + 18);
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx, cy + 20);
  ctx.stroke();

  ctx.fillStyle = '#1e232d';
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy - 42);
  ctx.lineTo(cx + 26, cy - 42);
  ctx.lineTo(cx + 18, cy - 16);
  ctx.lineTo(cx - 18, cy - 16);
  ctx.closePath();
  ctx.fill();
  // Glowing ember gaps between vertical iron bars
  ctx.fillStyle = '#ff7e24';
  ctx.fillRect(cx - 15, cy - 38, 30, 14);
  ctx.strokeStyle = '#141820';
  ctx.lineWidth = 3;
  for (let b = -12; b <= 12; b += 8) {
    ctx.beginPath();
    ctx.moveTo(cx + b, cy - 42);
    ctx.lineTo(cx + b * 0.78, cy - 16);
    ctx.stroke();
  }
  // Organic leaping flame plume & smoke wisps!
  paintFlamePlume(ctx, cx, cy - 42, 0.92, time);
  ctx.restore();
}

function paintArchedSeaGate(ctx, cx, cy, worldState, time) {
  const unlocked = worldState.sluiceDrained && worldState.bellRung && worldState.beaconAligned;
  ctx.save();
  // Carved arched granite sea-gate portal with radiating stones, rusted portcullis bars & dripping kelp
  ctx.fillStyle = '#25364a';
  ctx.beginPath();
  ctx.moveTo(cx - 68, cy + 44);
  ctx.lineTo(cx - 62, cy - 34);
  ctx.quadraticCurveTo(cx, cy - 78, cx + 62, cy - 34);
  ctx.lineTo(cx + 68, cy + 44);
  ctx.closePath();
  ctx.fill();

  // Recessed descending archway portal
  ctx.fillStyle = unlocked ? '#114f52' : '#0b1422';
  ctx.beginPath();
  ctx.arc(cx, cy - 8, 44, Math.PI, 0);
  ctx.lineTo(cx + 44, cy + 44);
  ctx.lineTo(cx - 44, cy + 44);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = unlocked ? `rgba(76, 206, 192, ${0.42 + i * 0.14})` : `rgba(42, 62, 86, ${0.85 - i * 0.14})`;
    ctx.fillRect(cx - 40 + i * 5, cy - 6 + i * 13, 80 - i * 10, 9);
  }
  // Rusted wrought-iron portcullis teeth at top of sea-gate
  ctx.strokeStyle = '#182230';
  ctx.lineWidth = 3;
  for (let b = -30; b <= 30; b += 15) {
    ctx.beginPath();
    ctx.moveTo(cx + b, cy - 48);
    ctx.lineTo(cx + b, unlocked ? cy - 32 : cy + 36);
    ctx.stroke();
  }
  // Mossy capstone & weathered iron mooring ring
  ctx.fillStyle = 'rgba(48, 102, 86, 0.56)';
  ctx.beginPath();
  ctx.ellipse(cx - 38, cy - 44, 18, 6, -0.25, 0, Math.PI * 2);
  ctx.ellipse(cx + 38, cy - 42, 20, 6, 0.25, 0, Math.PI * 2);
  ctx.fill();

  if (unlocked) {
    const p = 0.74 + 0.26 * Math.sin(time * 3.2);
    const tg = ctx.createRadialGradient(cx, cy + 10, 8, cx, cy + 10, 102 * p);
    tg.addColorStop(0, 'rgba(138, 255, 236, 0.82)');
    tg.addColorStop(0.5, 'rgba(54, 196, 178, 0.36)');
    tg.addColorStop(1, 'rgba(54, 196, 178, 0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 102 * p, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintGull(ctx, x, y, span, phase) {
  const flap = Math.sin(phase * 4.5) * 4.5;
  ctx.save();
  ctx.strokeStyle = '#182235';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(x - span, y + flap);
  ctx.quadraticCurveTo(x - span * 0.45, y - 5, x, y);
  ctx.quadraticCurveTo(x + span * 0.45, y - 5, x + span, y + flap);
  ctx.stroke();
  ctx.restore();
}
