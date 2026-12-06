// Painterly silhouette-readable character cast, walk kinematics, and gouache portraits.

export function createProtagonistActor(startX, floorY) {
  return {
    id: 'maren',
    name: 'Maren Vane',
    x: startX,
    y: floorY,
    targetX: startX,
    facing: 1,
    speed: 410,
    walkPhase: 0,
    isWalking: false,
    stepTimer: 0,
    reachTimer: 0,
    pendingAction: null,
    scale: 1.0,
  };
}

export function updateCharacterWalk(actor, dt, bounds, onArrival, onFootstep) {
  if (actor.reachTimer > 0) actor.reachTimer = Math.max(0, actor.reachTimer - dt);
  const dx = actor.targetX - actor.x;
  const dist = Math.abs(dx);
  if (dist > 4) {
    actor.isWalking = true;
    actor.facing = dx >= 0 ? 1 : -1;
    const step = Math.min(dist, actor.speed * dt);
    actor.x = Math.max(bounds.minX, Math.min(bounds.maxX, actor.x + actor.facing * step));
    actor.walkPhase += dt * 11.5;
    actor.stepTimer -= dt;
    if (actor.stepTimer <= 0) {
      actor.stepTimer = 0.27;
      if (onFootstep) onFootstep();
    }
    return;
  }
  actor.x = actor.targetX;
  if (actor.isWalking) {
    actor.isWalking = false;
    actor.walkPhase = 0;
  }
  if (actor.pendingAction) {
    const action = actor.pendingAction;
    actor.pendingAction = null;
    if (action.facing) actor.facing = action.facing;
    actor.reachTimer = 0.32;
    if (onArrival) onArrival(action);
  }
}

export function paintSilhouetteCharacter(ctx, actor, time, lightSide = 1) {
  ctx.save();
  ctx.translate(actor.x, actor.y);
  const scale = actor.scale || 1.0;
  ctx.scale(scale, scale);

  // Soft wet-stone cast shadow & subtle warm vertical coat reflection on damp cobbles
  ctx.fillStyle = 'rgba(6, 9, 16, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = actor.id === 'maren' ? 'rgba(222, 152, 54, 0.16)' : 'rgba(66, 92, 128, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const facing = actor.facing || 1;
  ctx.scale(facing, 1);

  if (actor.id === 'maren') {
    paintMarenPainterly(ctx, actor, time, lightSide * facing);
  } else if (actor.id === 'corvus' || actor.id === 'corvus-climax') {
    paintCorvusPainterly(ctx, time, lightSide * facing);
  } else if (actor.id === 'orla') {
    paintOrlaPainterly(ctx, time, lightSide * facing);
  }
  ctx.restore();
}

export function paintDialoguePortrait(ctx, speakerId, mood, cx, cy, radius) {
  ctx.save();
  // Hand-turned antique brass bezel with inner shadow
  const rim = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  rim.addColorStop(0, '#ffe6a3');
  rim.addColorStop(0.5, '#c28b39');
  rim.addColorStop(1, '#5e3d14');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  // Warm-vs-cool oil portrait backdrop
  const bg = ctx.createRadialGradient(cx + radius * 0.3, cy - radius * 0.25, 4, cx, cy, radius * 1.25);
  if (speakerId === 'maren') {
    bg.addColorStop(0, '#6283a4');
    bg.addColorStop(0.58, '#243a52');
    bg.addColorStop(1, '#0d1724');
  } else if (speakerId === 'orla') {
    bg.addColorStop(0, '#ba5424');
    bg.addColorStop(0.56, '#4c2216');
    bg.addColorStop(1, '#180c0a');
  } else {
    bg.addColorStop(0, '#966838');
    bg.addColorStop(0.54, '#293548');
    bg.addColorStop(1, '#0e1520');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.translate(cx, cy);
  const s = radius / 40;
  ctx.scale(s, s);

  if (speakerId === 'maren') {
    paintMarenPortrait(ctx, mood);
  } else if (speakerId === 'orla') {
    paintOrlaPortrait(ctx, mood);
  } else {
    paintCorvusPortrait(ctx, mood);
  }
  ctx.restore();
}

function paintMarenPainterly(ctx, actor, time, rimDir) {
  const walk = actor.isWalking ? Math.sin(actor.walkPhase) : 0;
  const bob = actor.isWalking ? Math.abs(Math.cos(actor.walkPhase)) * -4.5 : Math.sin(time * 2.1) * 1.3;
  const reach = actor.reachTimer > 0 ? Math.sin((actor.reachTimer / 0.32) * Math.PI) : 0;

  // Cuffed dark leather sea-boots striding naturally
  const lfX = walk * 14 - 6;
  const rfX = -walk * 14 + 6;
  const lfY = actor.isWalking ? -Math.max(0, -Math.cos(actor.walkPhase)) * 7 : 0;
  const rfY = actor.isWalking ? -Math.max(0, Math.cos(actor.walkPhase)) * 7 : 0;
  paintCuffedBoot(ctx, rfX, rfY, '#171d28');
  paintCuffedBoot(ctx, lfX, lfY, '#232c3c');

  ctx.save();
  ctx.translate(0, bob);

  // Sculpted windswept oilskin storm-coat (fitted waist, draped flare, painted fold shadows, NO thick cartoon stroke)
  const coat = ctx.createLinearGradient(-28, -138, 30, -30);
  coat.addColorStop(0, '#f4be52');
  coat.addColorStop(0.45, '#d48d2a');
  coat.addColorStop(0.84, '#925418');
  coat.addColorStop(1, '#5c310e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-11, -134);
  ctx.quadraticCurveTo(2, -138, 13, -133);
  ctx.quadraticCurveTo(18, -110, 14, -92);
  ctx.quadraticCurveTo(27, -64, 30 + walk * 4, -32);
  ctx.quadraticCurveTo(2, -24, -31 - walk * 4, -35);
  ctx.quadraticCurveTo(-24, -68, -15, -94);
  ctx.quadraticCurveTo(-18, -112, -11, -134);
  ctx.closePath();
  ctx.fill();

  // Painted drapery shadow pleats inside coat
  ctx.fillStyle = 'rgba(72, 34, 8, 0.36)';
  ctx.beginPath();
  ctx.moveTo(-6, -92);
  ctx.lineTo(-18 - walk * 2, -34);
  ctx.lineTo(-8 - walk * 2, -32);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -92);
  ctx.lineTo(14 + walk * 2, -32);
  ctx.lineTo(22 + walk * 2, -34);
  ctx.closePath();
  ctx.fill();

  // Warm sunset / lantern rim light along silhouette edge
  ctx.strokeStyle = 'rgba(255, 236, 174, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (rimDir >= 0) {
    ctx.moveTo(12, -132);
    ctx.quadraticCurveTo(22, -88, 28 + walk * 4, -34);
  } else {
    ctx.moveTo(-10, -132);
    ctx.quadraticCurveTo(-22, -88, -28 - walk * 4, -36);
  }
  ctx.stroke();

  // Leather surveyor's waist belt & crossbody satchel with brass buckle
  ctx.fillStyle = '#3a2313';
  ctx.fillRect(-15, -96, 30, 6);
  ctx.fillStyle = '#f2c464';
  ctx.fillRect(3, -97, 7, 8);
  ctx.strokeStyle = '#3b2414';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-11, -131);
  ctx.lineTo(12, -78);
  ctx.stroke();

  ctx.fillStyle = '#5e371f';
  ctx.beginPath();
  ctx.roundRect(-24, -84, 21, 23, 4);
  ctx.fill();
  ctx.fillStyle = '#f4c768';
  ctx.fillRect(-16, -73, 6, 5);

  // Dark indigo wool sea-scarf & billowing tail
  const flutter = Math.sin(time * 3.2) * 4.5 + (actor.isWalking ? -8 : 0);
  ctx.fillStyle = '#243a52';
  ctx.beginPath();
  ctx.moveTo(-14, -132);
  ctx.quadraticCurveTo(-30, -120 + flutter * 0.4, -38, -104 + flutter);
  ctx.lineTo(-27, -99 + flutter);
  ctx.quadraticCurveTo(-19, -114, -6, -126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d3044';
  ctx.beginPath();
  ctx.roundRect(-14, -140, 28, 12, 5);
  ctx.fill();

  // Draped oilskin hood & natural sculpted side profile (nose bridge, brow, chin — NOT lollipop circle!)
  const hood = ctx.createLinearGradient(-22, -172, 16, -136);
  hood.addColorStop(0, '#edb246');
  hood.addColorStop(1, '#9a5d1c');
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.moveTo(-16, -136);
  ctx.quadraticCurveTo(-24, -158, -6, -170);
  ctx.quadraticCurveTo(11, -174, 15, -158);
  ctx.lineTo(5, -138);
  ctx.closePath();
  ctx.fill();

  // Sculpted illuminated facial profile
  ctx.fillStyle = '#f0c6a0';
  ctx.beginPath();
  ctx.moveTo(-1, -163);
  ctx.quadraticCurveTo(11, -162, 12.5, -153);
  ctx.lineTo(16, -150);
  ctx.lineTo(12.5, -147);
  ctx.quadraticCurveTo(12, -140, 4, -139);
  ctx.quadraticCurveTo(-4, -141, -4, -152);
  ctx.closePath();
  ctx.fill();
  // Dark wind-tossed hair fringe & shaded eye/brow
  ctx.fillStyle = '#1b1d28';
  ctx.beginPath();
  ctx.moveTo(-6, -154);
  ctx.quadraticCurveTo(-2, -166, 12, -160);
  ctx.quadraticCurveTo(3, -157, -2, -146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241b17';
  ctx.fillRect(7, -154, 4.5, 1.5);
  ctx.beginPath();
  ctx.arc(9.5, -151.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Articulated arm holding warm glowing brass pocket-lantern
  const armA = -0.22 + walk * 0.32 - reach * 0.72;
  ctx.save();
  ctx.translate(6, -122);
  ctx.rotate(armA);
  ctx.fillStyle = '#d48d2a';
  ctx.beginPath();
  ctx.roundRect(-5, 0, 10.5, 36, 5);
  ctx.fill();
  ctx.fillStyle = '#2d231d';
  ctx.beginPath();
  ctx.arc(0.5, 38, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Pocket lantern casting soft amber glow onto Maren's coat
  ctx.translate(2, 42);
  ctx.rotate(-armA);
  const halo = ctx.createRadialGradient(0, 8, 2, 0, 8, 46);
  halo.addColorStop(0, 'rgba(255, 228, 138, 0.48)');
  halo.addColorStop(1, 'rgba(255, 194, 88, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 8, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe590';
  ctx.fillRect(-4.5, 2, 9, 12);
  ctx.fillStyle = '#a87226';
  ctx.fillRect(-6.5, 0, 13, 2.8);
  ctx.fillRect(-6.5, 13.5, 13, 2.8);
  ctx.restore();
  ctx.restore();
}

function paintCorvusPainterly(ctx, time, rimDir) {
  const breathe = Math.sin(time * 1.7 + 1.1) * 1.5;
  paintCuffedBoot(ctx, -11, 0, '#141a24');
  paintCuffedBoot(ctx, 13, 0, '#1c2432');

  ctx.save();
  ctx.translate(0, breathe);

  // Carved ash harbor walking-staff planted firmly behind back hand
  ctx.strokeStyle = '#3b2618';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-25, -124);
  ctx.lineTo(-30, 2);
  ctx.stroke();

  // Draped navy storm greatcoat with soft cloth folds & warm brazier glow along right edge
  const coat = ctx.createLinearGradient(-34, -142, 34, -22);
  coat.addColorStop(0, '#3a4e68');
  coat.addColorStop(0.52, '#212e42');
  coat.addColorStop(1, '#101824');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-20, -138);
  ctx.lineTo(20, -138);
  ctx.quadraticCurveTo(33, -96, 30, -24);
  ctx.quadraticCurveTo(0, -19, -32, -25);
  ctx.quadraticCurveTo(-34, -92, -20, -138);
  ctx.closePath();
  ctx.fill();

  // Layered harbormaster weather-capelet & upturned collar
  const cape = ctx.createLinearGradient(-36, -138, 36, -86);
  cape.addColorStop(0, '#445975');
  cape.addColorStop(0.65, '#253449');
  cape.addColorStop(1, '#151f2e');
  ctx.fillStyle = cape;
  ctx.beginPath();
  ctx.moveTo(-22, -140);
  ctx.lineTo(22, -140);
  ctx.quadraticCurveTo(37, -112, 32, -88);
  ctx.quadraticCurveTo(0, -79, -33, -88);
  ctx.quadraticCurveTo(-37, -112, -22, -140);
  ctx.closePath();
  ctx.fill();

  // Painted shadow folds & warm amber brazier rim-light
  ctx.strokeStyle = 'rgba(255, 198, 108, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (rimDir >= 0) {
    ctx.moveTo(21, -138);
    ctx.quadraticCurveTo(36, -110, 30, -28);
  } else {
    ctx.moveTo(-21, -138);
    ctx.quadraticCurveTo(-36, -110, -30, -28);
  }
  ctx.stroke();

  // Double-breasted antique brass buttons
  ctx.fillStyle = '#e5b864';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(5, -112 + i * 17, 2.2, 0, Math.PI * 2);
    ctx.arc(15, -112 + i * 17, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted weathered maritime head, layered brushed silver beard & peaked captain's cap with brass emblem
  ctx.fillStyle = '#dca37c';
  ctx.beginPath();
  ctx.moveTo(-6, -165);
  ctx.quadraticCurveTo(14, -165, 15, -155);
  ctx.lineTo(18, -151);
  ctx.lineTo(14, -147);
  ctx.quadraticCurveTo(10, -138, -5, -142);
  ctx.closePath();
  ctx.fill();

  // Bushy silver eyebrow & weathered eye socket
  ctx.fillStyle = '#e8edf2';
  ctx.fillRect(6, -158, 9, 2.6);
  ctx.fillStyle = '#181e28';
  ctx.beginPath();
  ctx.arc(10.5, -154.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Brushed silver-white beard with warm amber rim streaks (NOT a flat semicircle!)
  const beard = ctx.createLinearGradient(-6, -150, 20, -120);
  beard.addColorStop(0, '#b8c4d2');
  beard.addColorStop(0.55, '#e8eef4');
  beard.addColorStop(1, '#ffe2b4');
  ctx.fillStyle = beard;
  ctx.beginPath();
  ctx.moveTo(-7, -149);
  ctx.quadraticCurveTo(-8, -128, 3, -122);
  ctx.quadraticCurveTo(12, -119, 17, -129);
  ctx.quadraticCurveTo(21, -139, 16, -149);
  ctx.quadraticCurveTo(9, -145, -7, -149);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(72, 86, 104, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, -142);
  ctx.lineTo(1, -126);
  ctx.moveTo(9, -142);
  ctx.lineTo(10, -125);
  ctx.stroke();

  // Peaked oilcloth harbormaster cap with gold anchor cord
  ctx.fillStyle = '#1b2636';
  ctx.beginPath();
  ctx.ellipse(2, -166, 18, 9.5, -0.05, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e1420';
  ctx.beginPath();
  ctx.moveTo(-14, -166);
  ctx.lineTo(25, -162);
  ctx.lineTo(14, -158);
  ctx.lineTo(-14, -162);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e5b864';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, -165);
  ctx.lineTo(15, -164);
  ctx.stroke();
  ctx.fillStyle = '#ffe28e';
  ctx.beginPath();
  ctx.arc(4, -170, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Glowing riveted brass harbor storm-lantern held in Corvus's forward hand!
  ctx.save();
  ctx.translate(28, -94 + Math.sin(time * 1.6) * 1.4);
  const lampGlow = ctx.createRadialGradient(0, 14, 3, 0, 14, 52);
  lampGlow.addColorStop(0, 'rgba(255, 232, 148, 0.65)');
  lampGlow.addColorStop(0.5, 'rgba(248, 174, 72, 0.22)');
  lampGlow.addColorStop(1, 'rgba(248, 174, 72, 0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(0, 14, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d49d46';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 2, 6, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#fff0b2';
  ctx.fillRect(-7, 6, 14, 17);
  ctx.fillStyle = '#a46e26';
  ctx.fillRect(-9, 4, 18, 3.5);
  ctx.fillRect(-9, 22, 18, 3.5);
  ctx.restore();

  ctx.restore();
}

function paintOrlaPainterly(ctx, time, rimDir) {
  const breathe = Math.sin(time * 2.0 + 2.2) * 1.4;
  paintCuffedBoot(ctx, -9, 0, '#1c120d');
  paintCuffedBoot(ctx, 10, 0, '#261811');

  ctx.save();
  ctx.translate(0, breathe);

  ctx.fillStyle = '#2d252b';
  ctx.beginPath();
  ctx.moveTo(-14, -130);
  ctx.lineTo(14, -130);
  ctx.lineTo(25, -24);
  ctx.lineTo(-25, -24);
  ctx.closePath();
  ctx.fill();

  const apron = ctx.createLinearGradient(-18, -128, 22, -26);
  apron.addColorStop(0, '#aa5429');
  apron.addColorStop(0.55, '#723318');
  apron.addColorStop(1, '#3b180b');
  ctx.fillStyle = apron;
  ctx.beginPath();
  ctx.moveTo(-11, -124);
  ctx.lineTo(14, -124);
  ctx.lineTo(21, -28);
  ctx.lineTo(-17, -28);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 206, 124, 0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (rimDir >= 0) {
    ctx.moveTo(14, -124);
    ctx.lineTo(21, -30);
  } else {
    ctx.moveTo(-14, -124);
    ctx.lineTo(-22, -30);
  }
  ctx.stroke();

  ctx.fillStyle = '#e8d7ba';
  ctx.beginPath();
  ctx.roundRect(-16, -132, 32, 17, 6);
  ctx.fill();

  // Copper hair bun + brass tuning pin + warm furnace-lit profile + glowing round brass spectacles
  ctx.fillStyle = '#99421e';
  ctx.beginPath();
  ctx.arc(-11, -166, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c36b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -172);
  ctx.lineTo(-2, -160);
  ctx.stroke();

  ctx.fillStyle = '#e9b790';
  ctx.beginPath();
  ctx.moveTo(-3, -164);
  ctx.quadraticCurveTo(12, -162, 13, -152);
  ctx.lineTo(16, -149);
  ctx.lineTo(12.5, -146);
  ctx.quadraticCurveTo(10, -138, -2, -140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34822';
  ctx.beginPath();
  ctx.arc(0, -157, 12, Math.PI * 0.9, Math.PI * 2.02);
  ctx.fill();

  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 1.8;
  ctx.fillStyle = 'rgba(255, 218, 124, 0.44)';
  ctx.beginPath();
  ctx.arc(9, -152, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tall burnished copper tuning-fork staff
  ctx.strokeStyle = '#e8a855';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(26, -4);
  ctx.lineTo(26, -138);
  ctx.stroke();
  ctx.strokeStyle = '#ffe092';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(18, -168);
  ctx.lineTo(18, -144);
  ctx.quadraticCurveTo(18, -136, 26, -136);
  ctx.quadraticCurveTo(34, -136, 34, -144);
  ctx.lineTo(34, -168);
  ctx.stroke();

  ctx.restore();
}

function paintCuffedBoot(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 34);
  ctx.lineTo(x + 6, y - 34);
  ctx.lineTo(x + 8, y - 7);
  ctx.quadraticCurveTo(x + 16, y - 4, x + 15, y + 2);
  ctx.lineTo(x - 8, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 224, 166, 0.14)';
  ctx.fillRect(x - 5, y - 34, 11, 5);
}

function paintMarenPortrait(ctx, mood) {
  const coat = ctx.createLinearGradient(-30, 6, 30, 40);
  coat.addColorStop(0, '#efb448');
  coat.addColorStop(1, '#8c5216');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-34, 42);
  ctx.quadraticCurveTo(-28, 8, -15, 5);
  ctx.lineTo(15, 5);
  ctx.quadraticCurveTo(28, 8, 34, 42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#c88624';
  ctx.beginPath();
  ctx.arc(0, -6, 23, Math.PI * 0.88, Math.PI * 2.12);
  ctx.lineTo(18, 18);
  ctx.lineTo(-18, 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1b202b';
  ctx.beginPath();
  ctx.arc(0, -8, 17, Math.PI, Math.PI * 2);
  ctx.fill();

  const skin = ctx.createRadialGradient(5, -7, 2, 0, -4, 18);
  skin.addColorStop(0, '#f6d5b4');
  skin.addColorStop(0.75, '#e2b18c');
  skin.addColorStop(1, '#ba8464');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(1, -4, 13.5, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#20222d';
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.quadraticCurveTo(-5, -24, 15, -13);
  ctx.quadraticCurveTo(3, -10, -14, -4);
  ctx.closePath();
  ctx.fill();
  paintPainterlyFaceDetails(ctx, mood, 1, -3, '#231c18', false);
}

function paintCorvusPortrait(ctx, mood) {
  const coat = ctx.createLinearGradient(-34, 6, 34, 42);
  coat.addColorStop(0, '#3a4e68');
  coat.addColorStop(1, '#151e2d');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-36, 42);
  ctx.quadraticCurveTo(-30, 8, -14, 5);
  ctx.lineTo(14, 5);
  ctx.quadraticCurveTo(30, 8, 36, 42);
  ctx.closePath();
  ctx.fill();
  // Warm brazier rim light along right shoulder
  ctx.strokeStyle = 'rgba(255, 200, 114, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(15, 6);
  ctx.quadraticCurveTo(29, 10, 34, 38);
  ctx.stroke();

  const skin = ctx.createRadialGradient(5, -8, 2, 0, -4, 18);
  skin.addColorStop(0, '#ecc098');
  skin.addColorStop(0.7, '#d1956c');
  skin.addColorStop(1, '#9a6546');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, -4, 14.5, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layered painterly silver beard with brushstroke texture & warm rim tint
  const beard = ctx.createLinearGradient(-15, 0, 15, 22);
  beard.addColorStop(0, '#b9c6d4');
  beard.addColorStop(0.55, '#e8eef4');
  beard.addColorStop(1, '#ffe2b6');
  ctx.fillStyle = beard;
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.quadraticCurveTo(-15, 20, 0, 24);
  ctx.quadraticCurveTo(15, 20, 15, -2);
  ctx.quadraticCurveTo(6, 5, 0, 5);
  ctx.quadraticCurveTo(-6, 5, -15, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(66, 80, 98, 0.42)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-6, 5);
  ctx.lineTo(-5, 19);
  ctx.moveTo(0, 6);
  ctx.lineTo(0, 22);
  ctx.moveTo(6, 5);
  ctx.lineTo(5, 19);
  ctx.stroke();

  // Peaked harbormaster cap with gold anchor badge
  ctx.fillStyle = '#1b2636';
  ctx.beginPath();
  ctx.ellipse(0, -16, 20, 9.5, -0.05, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f1621';
  ctx.beginPath();
  ctx.ellipse(4, -14, 21, 5, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5b864';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -15);
  ctx.lineTo(15, -15);
  ctx.stroke();
  ctx.fillStyle = '#ffe28e';
  ctx.beginPath();
  ctx.arc(0, -20, 2.5, 0, Math.PI * 2);
  ctx.fill();

  paintPainterlyFaceDetails(ctx, mood, 0, -4, '#1b1d24', true);
}

function paintOrlaPortrait(ctx, mood) {
  ctx.fillStyle = '#78381d';
  ctx.beginPath();
  ctx.moveTo(-34, 42);
  ctx.quadraticCurveTo(-28, 10, -14, 6);
  ctx.lineTo(14, 6);
  ctx.quadraticCurveTo(28, 10, 34, 42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#9b4320';
  ctx.beginPath();
  ctx.arc(-12, -24, 10, 0, Math.PI * 2);
  ctx.arc(0, -12, 18, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.strokeStyle = '#f4c56c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -29);
  ctx.lineTo(-1, -18);
  ctx.stroke();

  const skin = ctx.createRadialGradient(4, -7, 2, 0, -4, 18);
  skin.addColorStop(0, '#f4c8a2');
  skin.addColorStop(0.75, '#dc9e76');
  skin.addColorStop(1, '#a66b4c');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(1, -4, 13.5, 16.5, 0, 0, Math.PI * 2);
  ctx.fill();

  paintPainterlyFaceDetails(ctx, mood, 1, -3, '#26140c', false);

  ctx.strokeStyle = '#f5cb75';
  ctx.lineWidth = 1.9;
  ctx.fillStyle = 'rgba(255, 214, 118, 0.3)';
  ctx.beginPath();
  ctx.arc(-5, -5, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(7, -5, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.2, -5);
  ctx.lineTo(1.8, -5);
  ctx.stroke();
}

function paintPainterlyFaceDetails(ctx, mood, cx, cy, ink, hasBeard) {
  // Subtle nose bridge shadow & eye socket depth
  ctx.strokeStyle = 'rgba(92, 52, 34, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + 0.5, cy - 4);
  ctx.lineTo(cx + 1.5, cy + 2);
  ctx.lineTo(cx - 0.5, cy + 3);
  ctx.stroke();

  // Expressive eyes with warm catchlight glints
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(cx - 5, cy - 2, 2.2, 1.6, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 6, cy - 2, 2.2, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5df';
  ctx.beginPath();
  ctx.arc(cx - 4.4, cy - 2.5, 0.7, 0, Math.PI * 2);
  ctx.arc(cx + 6.6, cy - 2.5, 0.7, 0, Math.PI * 2);
  ctx.fill();

  // Expressive sculpted brows (silver bushy brows for Corvus!)
  const tilt = mood === 'grim' || mood === 'determined' ? 2 : mood === 'warm' || mood === 'joyful' ? -1.4 : 0;
  ctx.strokeStyle = hasBeard ? '#e4ebf2' : ink;
  ctx.lineWidth = hasBeard ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 7 - tilt * 0.4);
  ctx.lineTo(cx - 2, cy - 7 + tilt);
  ctx.moveTo(cx + 3, cy - 7 + tilt);
  ctx.lineTo(cx + 10, cy - 7 - tilt * 0.4);
  ctx.stroke();

  if (!hasBeard) {
    ctx.strokeStyle = '#6b3b2a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (mood === 'warm' || mood === 'joyful' || mood === 'impressed') {
      ctx.moveTo(cx - 4, cy + 7.5);
      ctx.quadraticCurveTo(cx + 1, cy + 11, cx + 6, cy + 7);
    } else if (mood === 'grim' || mood === 'somber') {
      ctx.moveTo(cx - 4, cy + 8.5);
      ctx.quadraticCurveTo(cx + 1, cy + 6.5, cx + 6, cy + 8.5);
    } else {
      ctx.moveTo(cx - 3.5, cy + 7.8);
      ctx.lineTo(cx + 5.5, cy + 7.8);
    }
    ctx.stroke();
  }
}
