// Painted character sprite renderer, 2D perspective walk kinematics, and brass cameo portraits.

import { getCharacterSprite, getPortraitImage } from './assets.js';
import { clampToWalkPolygon, projectWalkDepthScale } from './rooms.js';

export function createProtagonist(startX, startY, facing = -1) {
  return {
    id: 'maren',
    name: 'Maren Vane',
    x: startX,
    y: startY,
    targetX: startX,
    targetY: startY,
    facing,
    baseHeight: 222,
    speed: 390,
    walkPhase: 0,
    isWalking: false,
    stepTimer: 0,
    reachTimer: 0,
    pendingAction: null,
  };
}

export function updatePerspectiveWalk(actor, dt, room, onArrival, onFootstep) {
  if (actor.reachTimer > 0) actor.reachTimer = Math.max(0, actor.reachTimer - dt);

  const dx = actor.targetX - actor.x;
  const dy = actor.targetY - actor.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 4) {
    actor.isWalking = true;
    if (Math.abs(dx) > 2) actor.facing = dx >= 0 ? 1 : -1;
    const step = Math.min(dist, actor.speed * dt);
    const next = clampToWalkPolygon(room, actor.x + (dx / dist) * step, actor.y + (dy / dist) * step);
    actor.x = next.x;
    actor.y = next.y;
    actor.walkPhase += dt * 11.2;
    actor.stepTimer -= dt;
    if (actor.stepTimer <= 0) {
      actor.stepTimer = 0.27;
      if (onFootstep) onFootstep();
    }
    return;
  }

  actor.x = actor.targetX;
  actor.y = actor.targetY;
  if (actor.isWalking) {
    actor.isWalking = false;
    actor.walkPhase = 0;
  }
  if (actor.pendingAction) {
    const action = actor.pendingAction;
    actor.pendingAction = null;
    if (action.facing) actor.facing = action.facing;
    actor.reachTimer = 0.3;
    if (onArrival) onArrival(action);
  }
}

export function renderCharacterSilhouette(ctx, assets, room, actor, time) {
  const sprite = getCharacterSprite(assets, actor.id);
  const depthScale = projectWalkDepthScale(room, actor.y);
  const targetH = (actor.baseHeight || 216) * depthScale;
  const targetW = sprite ? targetH * (sprite.width / sprite.height) : targetH * 0.54;

  const isWalking = Boolean(actor.isWalking);
  const strideBob = isWalking ? Math.abs(Math.sin(actor.walkPhase)) * -6.5 : Math.sin(time * 1.9 + actor.x * 0.01) * 1.4;
  const strideLean = isWalking ? Math.sin(actor.walkPhase) * 0.032 : 0;
  const reachLean = actor.reachTimer > 0 ? Math.sin((actor.reachTimer / 0.3) * Math.PI) * 0.055 : 0;
  // All 3 generated sprites face LEFT natively (-1), so flip horizontally when facing RIGHT (+1)!
  const flipX = actor.facing > 0 ? -1 : 1;

  ctx.save();
  ctx.translate(actor.x, actor.y);

  // 1. Grounded contact shadow anchoring boots firmly into the painted stone perspective
  const shadowGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, targetW * 0.44);
  shadowGrad.addColorStop(0, 'rgba(4, 7, 13, 0.76)');
  shadowGrad.addColorStop(0.65, 'rgba(6, 10, 18, 0.42)');
  shadowGrad.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, targetW * 0.44, 11 * depthScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Subtle wet-stone reflected color puddle beneath boots
  if (room.id === 'causeway-pier' || room.id === 'sunken-vestibule') {
    ctx.fillStyle = actor.id === 'maren' ? 'rgba(214, 146, 52, 0.16)' : 'rgba(130, 168, 206, 0.12)';
    ctx.beginPath();
    ctx.ellipse(0, 14 * depthScale, targetW * 0.24, 9 * depthScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Soft live lantern bounce-glow projected onto the wet stones & clothing
  const flick = 0.9 + 0.1 * Math.sin(time * 6.8 + actor.x * 0.03);
  if (actor.id === 'maren' || actor.id === 'corvus' || actor.id === 'corvus-climax') {
    const lx = flipX * (-targetW * 0.33);
    const ly = actor.id === 'maren' ? -targetH * 0.56 : -targetH * 0.47;
    const lamp = ctx.createRadialGradient(lx, ly, 4, lx, ly, 78 * depthScale * flick);
    lamp.addColorStop(0, 'rgba(255, 232, 146, 0.54)');
    lamp.addColorStop(0.45, 'rgba(248, 172, 68, 0.22)');
    lamp.addColorStop(1, 'rgba(248, 172, 68, 0)');
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(lx, ly, 78 * depthScale * flick, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Painted character sprite with breathing/stride kinematics
  ctx.save();
  ctx.translate(0, strideBob);
  ctx.scale(flipX, 1);
  ctx.rotate(strideLean - reachLean);

  if (sprite) {
    ctx.drawImage(sprite, -targetW * 0.5, -targetH + 4, targetW, targetH);
  }

  // Warm/cool atmospheric lighting wash to bind sprite seamlessly into each room's light field
  if (room.rimTint) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const wash = ctx.createLinearGradient(-targetW * 0.5, -targetH, targetW * 0.5, 0);
    wash.addColorStop(0, room.rimTint);
    wash.addColorStop(1, room.ambientTint || 'rgba(12, 20, 34, 0.12)');
    ctx.fillStyle = wash;
    ctx.fillRect(-targetW * 0.46, -targetH + 8, targetW * 0.92, targetH - 12);
    ctx.restore();
  }
  ctx.restore();

  // 5. Incandescent front glow dot right over the lantern glass lens
  if (actor.id === 'maren' || actor.id === 'corvus' || actor.id === 'corvus-climax') {
    const lx = flipX * (-targetW * 0.33);
    const ly = (actor.id === 'maren' ? -targetH * 0.56 : -targetH * 0.47) + strideBob;
    const core = ctx.createRadialGradient(lx, ly, 1, lx, ly, 24 * depthScale * flick);
    core.addColorStop(0, 'rgba(255, 248, 206, 0.85)');
    core.addColorStop(0.45, 'rgba(255, 198, 92, 0.32)');
    core.addColorStop(1, 'rgba(255, 198, 92, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(lx, ly, 24 * depthScale * flick, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function renderCharacterPortrait(ctx, assets, speakerId, cx, cy, radius) {
  const img = getPortraitImage(assets, speakerId);
  ctx.save();

  // Drop shadow lifting the antique brass cameo medallion cleanly off the dialogue ribbon
  ctx.fillStyle = 'rgba(4, 7, 13, 0.72)';
  ctx.beginPath();
  ctx.arc(cx, cy + 3, radius + 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted double-beveled antique brass cameo frame
  const bezel = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  bezel.addColorStop(0, '#ffe8a8');
  bezel.addColorStop(0.38, '#d49d46');
  bezel.addColorStop(0.74, '#7d531a');
  bezel.addColorStop(1, '#3b2409');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 242, 198, 0.52)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 1.4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (img) {
    ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#1d2b3e';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  // Subtle dark inner vignette around portrait circumference
  const vig = ctx.createRadialGradient(cx, cy, radius * 0.62, cx, cy, radius);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(8, 12, 20, 0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.restore();
}
