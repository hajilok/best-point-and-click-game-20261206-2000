// Hotspot hit-testing, contextual verb resolution, brass medallions, and inked parchment callout pins.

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
      return { verb: 'USE', label: `USE ${item.shortName}`, subLabel: 'R-Click: Stow Relic', mode: 'item', anchorTopY: null };
    }
    return { verb: 'WALK', label: '', subLabel: '', mode: 'walk', anchorTopY: null };
  }

  if (selectedItemId && hotspot.kind !== 'exit') {
    const item = inspectRelicMeta(selectedItemId);
    return {
      verb: 'USE',
      label: `USE ${item.shortName} → ${hotspot.displayName}`,
      subLabel: 'L-Click: Apply  ·  R-Click: Stow',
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
  if (hotspot.id === 'salvage-lockbox' && worldState.lockboxOpened) verb = hotspot.activeVerb || 'INSPECT';

  let mode = 'inspect';
  if (hotspot.kind === 'npc') mode = 'talk';
  else if (hotspot.kind === 'exit') mode = 'exit';
  else if (hotspot.kind === 'mechanism' || hotspot.kind === 'item' || hotspot.kind === 'container') mode = 'interact';

  const verbWord = verb.charAt(0) + verb.slice(1).toLowerCase();
  return {
    verb,
    label: `${verb} · ${hotspot.displayName}`,
    subLabel: `L-Click: ${verbWord}  ·  R-Click: Look`,
    mode,
    anchorTopY: hotspot.y,
  };
}

export function renderDiegeticHotspots(ctx, hotspots, hovered, time, revealAll, worldState) {
  for (let i = 0; i < hotspots.length; i += 1) {
    const spot = hotspots[i];
    const isHovered = hovered && hovered.id === spot.id;
    const color = spot.highlightColor || '#f5cb75';

    if (isHovered) {
      ctx.save();
      paintEngravedFocusCorners(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, spot.kind === 'npc' ? '#8ce8dc' : color);
      ctx.restore();
    }

    // Inked parchment hotspot tags when [H] Hotspots is active (unmistakable usability with zero overlap!)
    if (revealAll && !isHovered && spot.kind !== 'npc' && spot.pinPos) {
      const verb = resolvePinVerb(spot, worldState);
      paintParchmentCalloutPin(ctx, spot, verb);
      continue;
    }

    // Crisp dark-inked antique-brass faceted medallion on unhovered usable world props
    if (!isHovered && spot.kind !== 'npc' && spot.glint) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + i * 1.7);
      paintBrassInteractiveMedallion(ctx, spot.glint.x, spot.glint.y, spot.glyph, pulse);
    }
  }
}

function resolvePinVerb(spot, worldState) {
  if (!worldState) return spot.verb;
  if (spot.id === 'tide-wheel' && worldState.sluiceDrained) return 'CHECK';
  if (spot.id === 'rosin-bowl' && (worldState.inventory.includes('rosin-wax') || worldState.bellSealed)) return 'INSPECT';
  if (spot.id === 'reliquary-ledger' && worldState.inventory.includes('divers-ledger')) return 'INSPECT';
  if (spot.id === 'salvage-lockbox' && worldState.lockboxOpened) return 'INSPECT';
  return spot.verb;
}

function paintBrassInteractiveMedallion(ctx, gx, gy, glyph, pulse) {
  ctx.save();
  // Soft warm aureole behind brass diamond
  const glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, 20 + pulse * 5);
  glow.addColorStop(0, 'rgba(255, 238, 178, 0.72)');
  glow.addColorStop(0.5, 'rgba(232, 180, 86, 0.24)');
  glow.addColorStop(1, 'rgba(232, 180, 86, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(gx, gy, 20 + pulse * 5, 0, Math.PI * 2);
  ctx.fill();

  // Faceted antique brass & parchment diamond badge
  const r = 9.5 + pulse * 1.1;
  ctx.fillStyle = '#f5e4b8';
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(gx, gy - r);
  ctx.lineTo(gx + r, gy);
  ctx.lineTo(gx, gy + r);
  ctx.lineTo(gx - r, gy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner antique-gold center glyph dot
  ctx.fillStyle = glyph === 'door' || glyph === 'stairs' ? '#7a2518' : '#b2741c';
  ctx.beginPath();
  ctx.arc(gx, gy, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintParchmentCalloutPin(ctx, spot, verb) {
  const px = spot.pinPos.x;
  const py = spot.pinPos.y;
  const gx = spot.glint ? spot.glint.x : spot.cx;
  const gy = spot.glint ? spot.glint.y : spot.cy;
  const icon = GLYPH_SYMBOLS[spot.glyph] || '◆';
  const verbStr = `${icon} ${verb}`;
  const nameStr = ` · ${spot.displayName}`;

  ctx.save();
  ctx.font = 'bold 12.5px Georgia, serif';
  const w1 = ctx.measureText(verbStr).width;
  const w2 = ctx.measureText(nameStr).width;
  const boxW = w1 + w2 + 20;
  const boxH = 24;
  const bx = Math.max(14, Math.min(1266 - boxW, px - boxW / 2));
  const by = Math.max(54, py - boxH / 2);

  // Delicate antique-brass hairline stem down to the prop anchor rivet
  const anchorX = Math.max(bx + 14, Math.min(bx + boxW - 14, gx));
  const anchorY = gy >= by + boxH ? by + boxH : by;
  ctx.strokeStyle = 'rgba(14, 10, 6, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(gx, gy);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(228, 186, 104, 0.85)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(gx, gy);
  ctx.stroke();

  // Subtle brass rivet anchor dot on the prop itself
  ctx.fillStyle = '#f2cf7e';
  ctx.strokeStyle = '#181008';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(gx, gy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sleek smoked-espresso translucent plaque (subordinated cleanly beneath bright cream hovered card!)
  ctx.fillStyle = 'rgba(20, 16, 13, 0.84)';
  ctx.strokeStyle = 'rgba(218, 174, 96, 0.82)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 4.5);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillStyle = '#f6ca6e';
  ctx.fillText(verbStr, bx + 10, by + boxH / 2 + 0.5);
  ctx.fillStyle = '#f4ebd4';
  ctx.fillText(nameStr, bx + 10 + w1, by + boxH / 2 + 0.5);
  ctx.restore();
}

const GLYPH_SYMBOLS = {
  gear: '⚙',
  key: '◈',
  scroll: '✦',
  door: '→',
  stairs: '↓',
  bell: '♪',
  flame: '◆',
  lens: '◎',
};

function paintEngravedFocusCorners(ctx, x, y, w, h, color) {
  const len = 17;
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
  ctx.strokeStyle = 'rgba(18, 11, 5, 0.85)';
  ctx.lineWidth = 5;
  drawPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.globalAlpha = 0.96;
  drawPath();
}
