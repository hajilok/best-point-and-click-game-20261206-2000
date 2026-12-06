// Sleek antique-brass inventory strip with illustrated items and maritime compass filigree.

export function createInventoryStrip() {
  return {
    items: ['harbor-key', 'tide-chart'],
    selectedId: null,
    slotRects: buildSlotRects(),
  };
}

export function getItemMeta(itemId) {
  return ITEM_CATALOG[itemId] || { id: itemId, name: itemId, shortName: itemId, description: '' };
}

export function hitTestInventorySlot(inventory, x, y) {
  for (let i = 0; i < inventory.slotRects.length; i += 1) {
    const r = inventory.slotRects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return { index: i, itemId: inventory.items[i] || null, rect: r };
    }
  }
  return null;
}

export function paintInventoryStrip(ctx, inventory, hoveredIndex, time) {
  const barX = 76;
  const barY = 704;
  const barW = 1128;
  const barH = 86;

  ctx.save();
  const bg = ctx.createLinearGradient(0, barY, 0, barY + barH);
  bg.addColorStop(0, 'rgba(18, 25, 38, 0.94)');
  bg.addColorStop(1, 'rgba(10, 14, 23, 0.97)');
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 9);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 189, 114, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(barX + 4, barY + 4, barW - 8, barH - 8, 6);
  ctx.stroke();

  // Engraved satchel header on left
  ctx.fillStyle = '#e5be74';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', barX + 18, barY + 26);
  ctx.fillStyle = '#a4b7cb';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`${inventory.items.length} / 6 ITEMS`, barX + 18, barY + 46);
  ctx.fillStyle = '#7e93a9';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('Click use · Right-click look', barX + 18, barY + 66);

  paintBrassRivet(ctx, barX + 9, barY + 9);
  paintBrassRivet(ctx, barX + barW - 9, barY + 9);
  paintBrassRivet(ctx, barX + 9, barY + barH - 9);
  paintBrassRivet(ctx, barX + barW - 9, barY + barH - 9);

  for (let i = 0; i < inventory.slotRects.length; i += 1) {
    const slot = inventory.slotRects[i];
    const itemId = inventory.items[i] || null;
    const isSelected = itemId !== null && inventory.selectedId === itemId;
    const isHovered = hoveredIndex === i;

    const slotBg = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
    if (isSelected) {
      slotBg.addColorStop(0, 'rgba(98, 70, 26, 0.92)');
      slotBg.addColorStop(1, 'rgba(42, 30, 14, 0.96)');
    } else if (itemId) {
      slotBg.addColorStop(0, isHovered ? 'rgba(38, 52, 74, 0.95)' : 'rgba(26, 36, 52, 0.94)');
      slotBg.addColorStop(1, 'rgba(15, 22, 34, 0.96)');
    } else {
      slotBg.addColorStop(0, 'rgba(20, 28, 42, 0.68)');
      slotBg.addColorStop(1, 'rgba(12, 17, 27, 0.78)');
    }

    ctx.fillStyle = slotBg;
    ctx.strokeStyle = isSelected ? '#ffe089' : isHovered && itemId ? '#e5bc70' : itemId ? '#a8844b' : 'rgba(176, 146, 94, 0.3)';
    ctx.lineWidth = isSelected ? 2.4 : itemId ? 1.7 : 1.1;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = itemId ? 'rgba(232, 193, 118, 0.75)' : 'rgba(164, 142, 102, 0.36)';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(String(i + 1), slot.x + 7, slot.y + 5);

    if (itemId) {
      const meta = getItemMeta(itemId);
      const bob = isSelected ? Math.sin(time * 4.5) * 2 : 0;
      const halo = ctx.createRadialGradient(slot.x + slot.w / 2, slot.y + 27 + bob, 4, slot.x + slot.w / 2, slot.y + 27 + bob, 28);
      halo.addColorStop(0, isSelected ? 'rgba(255, 214, 118, 0.44)' : 'rgba(229, 183, 105, 0.25)');
      halo.addColorStop(1, 'rgba(229, 183, 105, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(slot.x + slot.w / 2, slot.y + 27 + bob, 28, 0, Math.PI * 2);
      ctx.fill();

      paintItemIllustration(ctx, itemId, slot.x + slot.w / 2, slot.y + 27 + bob, 22);

      ctx.fillStyle = isSelected ? '#fff5cf' : '#f2e5c7';
      ctx.font = 'bold 12.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(meta.name, slot.x + slot.w / 2, slot.y + slot.h - 4);
    } else {
      paintCompassFiligree(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
  }
  ctx.restore();
}

export function paintItemIllustration(ctx, itemId, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 24;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (itemId === 'harbor-key') {
    ctx.rotate(-0.42);
    const gold = ctx.createLinearGradient(-22, -10, 22, 10);
    gold.addColorStop(0, '#ffe89f');
    gold.addColorStop(0.5, '#d99e3e');
    gold.addColorStop(1, '#94621e');
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#2a1b08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-13, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#182130';
    ctx.beginPath();
    ctx.arc(-13, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.roundRect(-4.5, -3.2, 26, 6.4, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 3);
    ctx.lineTo(9, 11);
    ctx.lineTo(13, 11);
    ctx.lineTo(13, 7);
    ctx.lineTo(16, 7);
    ctx.lineTo(16, 12);
    ctx.lineTo(20.5, 12);
    ctx.lineTo(20.5, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'tide-chart') {
    ctx.rotate(-0.18);
    const paper = ctx.createLinearGradient(-18, -14, 18, 16);
    paper.addColorStop(0, '#f7e9c4');
    paper.addColorStop(0.65, '#dfc58d');
    paper.addColorStop(1, '#b69458');
    ctx.fillStyle = paper;
    ctx.strokeStyle = '#33220f';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(-19, -14, 38, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c8a66a';
    ctx.beginPath();
    ctx.roundRect(-22, -15, 7, 30, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2d4c66';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.quadraticCurveTo(0, -11, 13, -6);
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(2, 4, 14, -1);
    ctx.stroke();
    ctx.fillStyle = '#b9382c';
    ctx.beginPath();
    ctx.arc(8, 7, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe7a8';
    ctx.beginPath();
    ctx.moveTo(8, 3);
    ctx.lineTo(9.8, 7);
    ctx.lineTo(8, 11);
    ctx.lineTo(6.2, 7);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'rosin-wax') {
    const amber = ctx.createRadialGradient(-5, -6, 2, 0, 2, 22);
    amber.addColorStop(0, '#fff0a8');
    amber.addColorStop(0.45, '#f2a433');
    amber.addColorStop(1, '#9e4d0f');
    ctx.fillStyle = amber;
    ctx.strokeStyle = '#361905';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-17, 4);
    ctx.quadraticCurveTo(-19, -11, -3, -14);
    ctx.quadraticCurveTo(16, -15, 19, -1);
    ctx.quadraticCurveTo(20, 12, 2, 14);
    ctx.quadraticCurveTo(-15, 14, -17, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 250, 215, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-6, -5, 7, 3.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'tuning-fork') {
    ctx.rotate(0.32);
    ctx.strokeStyle = '#331609';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-6.5, -18);
    ctx.lineTo(-6.5, -2);
    ctx.quadraticCurveTo(-6.5, 6, 0, 6);
    ctx.quadraticCurveTo(6.5, 6, 6.5, -2);
    ctx.lineTo(6.5, -18);
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 19);
    ctx.stroke();
    const copper = ctx.createLinearGradient(-8, -18, 8, 18);
    copper.addColorStop(0, '#ffd4a6');
    copper.addColorStop(0.5, '#d87a46');
    copper.addColorStop(1, '#8c3f1c');
    ctx.strokeStyle = copper;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = '#ffe999';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-12, -10, 5, 2.3, 4.0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -10, 5, -0.8, 0.8);
    ctx.stroke();
  } else if (itemId === 'amber-prism') {
    const prism = ctx.createLinearGradient(-14, -16, 16, 14);
    prism.addColorStop(0, '#fff7be');
    prism.addColorStop(0.45, '#ffba3b');
    prism.addColorStop(1, '#b85a12');
    ctx.fillStyle = prism;
    ctx.strokeStyle = '#361e06';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(17, 12);
    ctx.lineTo(-17, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 252, 224, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-4, 11);
    ctx.moveTo(0, -16);
    ctx.lineTo(6, 11);
    ctx.stroke();
    ctx.fillStyle = '#c89542';
    ctx.fillRect(-15, 11, 30, 5);
  } else if (itemId === 'divers-ledger') {
    ctx.rotate(-0.12);
    ctx.fillStyle = '#284552';
    ctx.strokeStyle = '#101d24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -15, 32, 30, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2b25c';
    ctx.fillRect(-16, -15, 7, 30);
    ctx.fillRect(10, -4, 8, 8);
    ctx.strokeStyle = '#ffe599';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(1, -8);
    ctx.lineTo(1, 7);
    ctx.moveTo(-4, -3);
    ctx.lineTo(6, -3);
    ctx.arc(1, 3, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

const ITEM_CATALOG = {
  'harbor-key': {
    id: 'harbor-key',
    name: 'Brass Harbor Key',
    shortName: 'Harbor Key',
    description: 'Tomas Vane’s notched brass dive-key. Cut for the salvage lockbox on Oakhaven Causeway.',
  },
  'tide-chart': {
    id: 'tide-chart',
    name: 'Salt-Stained Chart',
    shortName: 'Tide Chart',
    description: 'Father’s harbor chart marking three seals: Outer Sluice, D-Minor Bell, and North Shutter Mark III.',
  },
  'rosin-wax': {
    id: 'rosin-wax',
    name: 'Rosin Wax Cake',
    shortName: 'Rosin Wax',
    description: 'Warm, pliable pine rosin and beeswax scooped from Orla’s hearth bowl — seals hairline bronze cracks.',
  },
  'tuning-fork': {
    id: 'tuning-fork',
    name: 'Copper Tuning Fork',
    shortName: 'Tuning Fork',
    description: 'Orla’s resonant copper tuning fork, forged to strike the true D-minor pitch of Oakhaven Harbor.',
  },
  'amber-prism': {
    id: 'amber-prism',
    name: 'Amber Signal Prism',
    shortName: 'Amber Prism',
    description: 'Cut honey-amber Fresnel glass recovered from Tomas’s lockbox. Fits the watch-tower north shutter.',
  },
  'divers-ledger': {
    id: 'divers-ledger',
    name: 'Bell-Diver’s Ledger',
    shortName: 'Iron Ledger',
    description: 'Waterproof brass-clasped manifest holding the Salvage Guild’s 1894 night-fleet blackout orders.',
  },
};

function buildSlotRects() {
  const rects = [];
  const startX = 258;
  const y = 712;
  const w = 148;
  const h = 70;
  const gap = 10;
  for (let i = 0; i < 6; i += 1) {
    rects.push({ x: startX + i * (w + gap), y, w, h });
  }
  return rects;
}

function paintCompassFiligree(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = 'rgba(204, 168, 102, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx + 3.5, cy - 3.5);
  ctx.lineTo(cx + 18, cy);
  ctx.lineTo(cx + 3.5, cy + 3.5);
  ctx.lineTo(cx, cy + 18);
  ctx.lineTo(cx - 3.5, cy + 3.5);
  ctx.lineTo(cx - 18, cy);
  ctx.lineTo(cx - 3.5, cy - 3.5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function paintBrassRivet(ctx, x, y) {
  ctx.fillStyle = '#d9ac62';
  ctx.beginPath();
  ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath();
  ctx.arc(x - 0.7, y - 0.7, 1, 0, Math.PI * 2);
  ctx.fill();
}
