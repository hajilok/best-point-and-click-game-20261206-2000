// Hotspot hit-testing, verb resolution, and organic diegetic brass glint beacons.

import { getItemMeta } from './inventory.js';

export function hitTestHotspots(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i -= 1) {
    const h = hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

export function resolveHotspotVerb(hotspot, selectedItemId, worldState) {
  if (!hotspot) {
    if (selectedItemId) {
      const item = getItemMeta(selectedItemId);
      return { verb: 'USE', label: `USE ${item.shortName}`, mode: 'item' };
    }
    return { verb: 'WALK', label: 'WALK', mode: 'walk' };
  }

  if (selectedItemId && hotspot.kind !== 'exit') {
    const item = getItemMeta(selectedItemId);
    return {
      verb: 'USE',
      label: `USE ${item.shortName} → ${hotspot.displayName}`,
      mode: 'use-on',
      anchorTopY: hotspot.y,
    };
  }

  let verb = hotspot.verb;
  if (hotspot.id === 'tide-wheel' && worldState.sluiceDrained) verb = hotspot.activeVerb || 'CHECK';
  if (hotspot.id === 'cracked-bell' && worldState.bellSealed) verb = 'STRIKE';
  if (hotspot.id === 'salvage-lockbox' && !worldState.lockboxOpened) verb = 'INSPECT';

  let mode = 'inspect';
  if (hotspot.kind === 'npc') mode = 'talk';
  else if (hotspot.kind === 'exit') mode = 'exit';
  else if (hotspot.kind === 'mechanism' || hotspot.kind === 'item') mode = 'interact';

  return { verb, label: `${verb} · ${hotspot.displayName}`, mode, anchorTopY: hotspot.y };
}

export function paintDiegeticHotspots(ctx, hotspots, hovered, time, revealAll) {
  for (let i = 0; i < hotspots.length; i += 1) {
    const spot = hotspots[i];
    const isHovered = hovered && hovered.id === spot.id;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + i * 1.45);
    const color = spot.highlightColor || '#f5cb75';

    // Never stamp floating badges onto NPC hats! NPCs only display hover brackets or H-key plaque.
    if (spot.kind === 'npc') {
      if (isHovered) {
        ctx.save();
        paintBrassCornerBrackets(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, '#8ce8dc');
        ctx.restore();
      } else if (revealAll) {
        ctx.save();
        paintHotspotPlaque(ctx, spot.cx, Math.max(76, spot.y - 12), spot.displayName, '#8ce8dc');
        ctx.restore();
      }
      continue;
    }

    // Organic jewel-like 4-point brass star glint + warm rim halo on usable world props
    const bx = spot.cx;
    const by = spot.id === 'tide-wheel' ? spot.y + 44 : spot.id === 'notice-board' ? spot.cy + 14 : spot.cy;
    const haloR = (isHovered ? 30 : 22) + pulse * 6;

    ctx.save();
    const glow = ctx.createRadialGradient(bx, by, 1, bx, by, haloR);
    glow.addColorStop(0, isHovered ? 'rgba(255, 240, 178, 0.82)' : 'rgba(255, 224, 144, 0.62)');
    glow.addColorStop(0.45, isHovered ? 'rgba(244, 199, 110, 0.34)' : 'rgba(244, 199, 110, 0.18)');
    glow.addColorStop(1, 'rgba(244, 199, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle delicate brass shimmer ring (no heavy black circle sticker!)
    ctx.strokeStyle = isHovered ? '#fff6d4' : color;
    ctx.globalAlpha = isHovered ? 0.92 : revealAll ? 0.84 : 0.48 + pulse * 0.28;
    ctx.lineWidth = isHovered ? 1.8 : 1.25;
    ctx.beginPath();
    ctx.arc(bx, by, (isHovered ? 14 : 10) + pulse * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp 4-pointed painterly ivory-gold star sparkle
    const arm = isHovered ? 10 : 7.5 + pulse * 1.5;
    const inner = arm * 0.28;
    ctx.globalAlpha = isHovered ? 1.0 : 0.86 + pulse * 0.14;
    ctx.fillStyle = '#fff9e2';
    ctx.beginPath();
    ctx.moveTo(bx, by - arm);
    ctx.lineTo(bx + inner, by - inner);
    ctx.lineTo(bx + arm, by);
    ctx.lineTo(bx + inner, by + inner);
    ctx.lineTo(bx, by + arm);
    ctx.lineTo(bx - inner, by + inner);
    ctx.lineTo(bx - arm, by);
    ctx.lineTo(bx - inner, by - inner);
    ctx.closePath();
    ctx.fill();

    if (isHovered) {
      paintBrassCornerBrackets(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, color);
    }
    if (revealAll && !isHovered) {
      paintHotspotPlaque(ctx, bx, Math.max(76, spot.y - 10), spot.displayName, color);
    }
    ctx.restore();
  }
}

function paintBrassCornerBrackets(ctx, x, y, w, h, color) {
  const len = 13;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.86;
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
}

function paintHotspotPlaque(ctx, cx, y, label, accentColor) {
  ctx.font = 'bold 13.5px Georgia, serif';
  const textW = ctx.measureText(label).width;
  const boxW = textW + 22;
  const boxH = 24;
  const bx = Math.max(16, Math.min(1264 - boxW, cx - boxW / 2));
  const by = y - boxH / 2;
  ctx.fillStyle = 'rgba(12, 18, 29, 0.9)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f6ecd4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + boxW / 2, by + boxH / 2 + 0.5);
}
