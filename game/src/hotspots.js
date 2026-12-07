// Hotspot hit-testing, verb resolution, and subtle diegetic warm catchlight glints.

import { inspectRelicMeta } from './inventory.js';

export function hitTestHotspots(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i -= 1) {
    const h = hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

export function resolveContextualVerb(hotspot, selectedItemId, worldState) {
  if (!hotspot) {
    if (selectedItemId) {
      const item = inspectRelicMeta(selectedItemId);
      return { verb: 'USE', label: `USE ${item.shortName}`, mode: 'item', anchorTopY: null };
    }
    return { verb: 'WALK', label: 'WALK', mode: 'walk', anchorTopY: null };
  }

  if (selectedItemId && hotspot.kind !== 'exit') {
    const item = inspectRelicMeta(selectedItemId);
    return {
      verb: 'USE',
      label: `USE ${item.shortName} → ${hotspot.displayName}`,
      mode: 'use-on',
      anchorTopY: hotspot.y,
    };
  }

  let verb = hotspot.verb;
  if (hotspot.id === 'tide-wheel' && worldState.sluiceDrained) verb = hotspot.activeVerb || 'CHECK';
  if (hotspot.id === 'cracked-bell' && worldState.bellRung) verb = hotspot.activeVerb || 'RING';
  else if (hotspot.id === 'cracked-bell' && worldState.bellSealed) verb = 'STRIKE';
  if (hotspot.id === 'rosin-bowl' && (worldState.inventory.includes('rosin-wax') || worldState.bellSealed)) verb = hotspot.activeVerb || 'INSPECT';
  if (hotspot.id === 'reliquary-ledger' && worldState.inventory.includes('divers-ledger')) verb = hotspot.activeVerb || 'INSPECT';
  if (hotspot.id === 'salvage-lockbox' && !worldState.lockboxOpened) verb = 'INSPECT';

  let mode = 'inspect';
  if (hotspot.kind === 'npc') mode = 'talk';
  else if (hotspot.kind === 'exit') mode = 'exit';
  else if (hotspot.kind === 'mechanism' || hotspot.kind === 'item') mode = 'interact';

  return { verb, label: `${verb} · ${hotspot.displayName}`, mode, anchorTopY: hotspot.y };
}

export function renderDiegeticHotspotGlints(ctx, hotspots, hovered, time, revealAll) {
  for (let i = 0; i < hotspots.length; i += 1) {
    const spot = hotspots[i];
    const isHovered = hovered && hovered.id === spot.id;
    const color = spot.highlightColor || '#f5cb75';

    if (isHovered) {
      ctx.save();
      paintEngravedFocusCorners(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, spot.kind === 'npc' ? '#8ce8dc' : color);
      ctx.restore();
    }

    if (revealAll && !isHovered) {
      ctx.save();
      const px = spot.glint ? spot.glint.x : spot.cx;
      const py = Math.max(72, spot.y - 10);
      paintBrassNamePlaque(ctx, px, py, spot.displayName, spot.kind === 'npc' ? '#8ce8dc' : color);
      ctx.restore();
    }

    // Subtle organic warm specular catchlight glint on unhovered usable world props (never stamped on NPC hats!)
    if (!isHovered && spot.kind !== 'npc' && spot.glint) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + i * 1.7);
      const gx = spot.glint.x;
      const gy = spot.glint.y;
      ctx.save();
      const glow = ctx.createRadialGradient(gx, gy, 1, gx, gy, 21 + pulse * 6);
      glow.addColorStop(0, 'rgba(255, 244, 196, 0.86)');
      glow.addColorStop(0.42, 'rgba(244, 198, 110, 0.34)');
      glow.addColorStop(1, 'rgba(244, 198, 110, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, gy, 21 + pulse * 6, 0, Math.PI * 2);
      ctx.fill();

      // Delicate dark-ringed brass glint so it pops crisply on both bright brass and shadowed iron
      const arm = 7 + pulse * 2.4;
      ctx.strokeStyle = 'rgba(12, 18, 28, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.fillStyle = `rgba(255, 250, 224, ${0.82 + pulse * 0.18})`;
      ctx.beginPath();
      ctx.moveTo(gx, gy - arm);
      ctx.lineTo(gx + 1.9, gy - 1.9);
      ctx.lineTo(gx + arm, gy);
      ctx.lineTo(gx + 1.9, gy + 1.9);
      ctx.lineTo(gx, gy + arm);
      ctx.lineTo(gx - 1.9, gy + 1.9);
      ctx.lineTo(gx - arm, gy);
      ctx.lineTo(gx - 1.9, gy - 1.9);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
  }
}

function paintEngravedFocusCorners(ctx, x, y, w, h, color) {
  const len = 16;
  const drawPath = () => {
    ctx.beginPath();
    ctx.moveTo(x, y + len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + len);
    ctx.moveTo(x + w, y + h - len);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - len, y + h);
    ctx.moveTo(x + len, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + h - len);
    ctx.stroke();
  };
  ctx.strokeStyle = 'rgba(8, 12, 20, 0.72)';
  ctx.lineWidth = 4.6;
  drawPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.94;
  drawPath();
}

function paintBrassNamePlaque(ctx, cx, y, label, accentColor) {
  ctx.font = 'bold 13.5px Georgia, serif';
  const textW = ctx.measureText(label).width;
  const boxW = textW + 22;
  const boxH = 24;
  const bx = Math.max(16, Math.min(1264 - boxW, cx - boxW / 2));
  const by = y - boxH / 2;
  ctx.fillStyle = 'rgba(12, 18, 29, 0.92)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8efd6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + boxW / 2, by + boxH / 2 + 0.5);
}
