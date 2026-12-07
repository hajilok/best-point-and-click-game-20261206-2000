// Painted character sprite renderer, alpha-clipped lighting integration, 2D perspective walk, and cameo portraits.

import { getCharacterSprite, getPortraitImage } from './assets.js';
import { clampToWalkPolygon, projectWalkDepthScale } from './rooms.js';

export function createProtagonist(startX, startY, facing = 1) {
  return {
    id: 'maren',
    name: 'Maren Vane',
    x: startX,
    y: startY,
    targetX: startX,
    targetY: startY,
    facing,
    baseHeight: 220,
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
  const targetH = (actor.baseHeight || 212) * depthScale;
  const targetW = sprite ? targetH * (sprite.width / sprite.height) : targetH * 0.54;

  const isWalking = Boolean(actor.isWalking);
  const strideBob = isWalking ? Math.abs(Math.sin(actor.walkPhase)) * -6.5 : Math.sin(time * 1.9 + actor.x * 0.01) * 1.3;
  const strideLean = isWalking ? Math.sin(actor.walkPhase) * 0.032 : 0;
  const reachLean = actor.reachTimer > 0 ? Math.sin((actor.reachTimer / 0.3) * Math.PI) * 0.055 : 0;
  // All sprites face LEFT natively (-1), so flip horizontally when facing RIGHT (+1)
  const flipX = actor.facing > 0 ? -1 : 1;

  ctx.save();
  ctx.translate(actor.x, actor.y);

  // 1. Grounded contact shadow anchoring boots firmly into the painted stone perspective
  const shadowGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, targetW * 0.45);
  shadowGrad.addColorStop(0, 'rgba(4, 7, 13, 0.78)');
  shadowGrad.addColorStop(0.62, 'rgba(6, 10, 18, 0.42)');
  shadowGrad.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, targetW * 0.45, 10.5 * depthScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Subtle wet-stone reflected pigment puddle beneath boots
  if (room.id === 'causeway-pier' || room.id === 'sunken-vestibule') {
    ctx.fillStyle = actor.id === 'maren' ? 'rgba(218, 152, 54, 0.18)' : 'rgba(116, 152, 188, 0.12)';
    ctx.beginPath();
    ctx.ellipse(0, 13 * depthScale, targetW * 0.24, 8 * depthScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Signature brass lantern bounce-glow (strictly Maren's unique focal silhouette!)
  const flick = 0.9 + 0.1 * Math.sin(time * 6.8 + actor.x * 0.03);
  if (actor.id === 'maren') {
    const lx = flipX * (-targetW * 0.33);
    const ly = -targetH * 0.56;
    const lamp = ctx.createRadialGradient(lx, ly, 4, lx, ly, 82 * depthScale * flick);
    lamp.addColorStop(0, 'rgba(255, 234, 152, 0.56)');
    lamp.addColorStop(0.45, 'rgba(248, 174, 68, 0.22)');
    lamp.addColorStop(1, 'rgba(248, 174, 68, 0)');
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(lx, ly, 82 * depthScale * flick, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Painted character sprite with alpha-masked room rim-lighting (zero rectangular box bleed!)
  ctx.save();
  ctx.translate(0, strideBob);
  ctx.scale(flipX, 1);
  ctx.rotate(strideLean - reachLean);

  if (sprite) {
    const tinted = getAlphaClippedSprite(sprite, room);
    ctx.drawImage(tinted, -targetW * 0.5, -targetH + 4, targetW, targetH);
  }
  ctx.restore();

  // 5. Incandescent front glow dot right over Maren's brass lantern glass
  if (actor.id === 'maren') {
    const lx = flipX * (-targetW * 0.33);
    const ly = -targetH * 0.56 + strideBob;
    const core = ctx.createRadialGradient(lx, ly, 1, lx, ly, 24 * depthScale * flick);
    core.addColorStop(0, 'rgba(255, 248, 210, 0.86)');
    core.addColorStop(0.45, 'rgba(255, 198, 92, 0.34)');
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

  // Warm grounded ink drop shadow lifting antique cameo medallion off aged vellum
  ctx.fillStyle = 'rgba(24, 14, 7, 0.58)';
  ctx.beginPath();
  ctx.arc(cx + 1.5, cy + 3, radius + 6, 0, Math.PI * 2);
  ctx.fill();

  // Dark-sepia ink outer rim + hammered antique-brass bezel
  ctx.fillStyle = '#1b1109';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.fill();

  const bezel = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  bezel.addColorStop(0, '#ffe8a8');
  bezel.addColorStop(0.36, '#cf963c');
  bezel.addColorStop(0.72, '#7d5018');
  bezel.addColorStop(1, '#3d2409');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 0.8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (img) {
    ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#2c241c';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  const vig = ctx.createRadialGradient(cx, cy, radius * 0.64, cx, cy, radius);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(18, 11, 6, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.restore();
}

const TINT_CACHE = new Map();

function getAlphaClippedSprite(sprite, room) {
  const key = `${sprite.src}|${room.id}`;
  if (TINT_CACHE.has(key)) return TINT_CACHE.get(key);
  if (typeof document === 'undefined') return sprite;

  const buf = document.createElement('canvas');
  buf.width = sprite.width;
  buf.height = sprite.height;
  const g = buf.getContext('2d');
  g.drawImage(sprite, 0, 0);

  if (room.rimTint) {
    g.globalCompositeOperation = 'source-atop';
    const wash = g.createLinearGradient(0, 0, buf.width, buf.height);
    wash.addColorStop(0, room.rimTint);
    wash.addColorStop(1, room.ambientTint || 'rgba(12, 20, 34, 0.14)');
    g.fillStyle = wash;
    g.fillRect(0, 0, buf.width, buf.height);
  }

  TINT_CACHE.set(key, buf);
  return buf;
}
