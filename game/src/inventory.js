// Bespoke 5-slot antique brass relic satchel with hand-inked gouache item illustrations.

export function createRelicSatchel() {
  return {
    items: ['harbor-key', 'tide-chart'],
    selectedId: null,
    slotRects: buildFiveSlotRects(),
  };
}

export function inspectRelicMeta(itemId) {
  return RELIC_CATALOG[itemId] || {
    id: itemId,
    name: itemId,
    shortName: itemId,
    lines: [itemId, ''],
    description: '',
  };
}

export function hitTestSatchelSlot(satchel, x, y) {
  for (let i = 0; i < satchel.slotRects.length; i += 1) {
    const r = satchel.slotRects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return { index: i, itemId: satchel.items[i] || null, rect: r };
    }
  }
  return null;
}

export function renderSatchelBar(ctx, satchel, hoveredIndex, time) {
  const barX = 64;
  const barY = 716;
  const barW = 1152;
  const barH = 76;

  ctx.save();

  // Deep oiled-leather and midnight-slate satchel dock anchored cleanly along bottom edge
  const bg = ctx.createLinearGradient(0, barY, 0, barY + barH);
  bg.addColorStop(0, 'rgba(18, 22, 31, 0.96)');
  bg.addColorStop(0.5, 'rgba(12, 15, 22, 0.98)');
  bg.addColorStop(1, 'rgba(8, 10, 16, 0.99)');
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#c89b52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 8);
  ctx.fill();
  ctx.stroke();

  // Engraved inner brass hairline & corner rivets
  ctx.strokeStyle = 'rgba(235, 194, 120, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(barX + 4, barY + 4, barW - 8, barH - 8, 5);
  ctx.stroke();

  paintBrassRivet(ctx, barX + 10, barY + 10);
  paintBrassRivet(ctx, barX + barW - 10, barY + 10);
  paintBrassRivet(ctx, barX + 10, barY + barH - 10);
  paintBrassRivet(ctx, barX + barW - 10, barY + barH - 10);

  // Left engraved brass satchel ledger plate
  ctx.fillStyle = '#f2c772';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', barX + 20, barY + 24);

  ctx.fillStyle = '#c6b594';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`${satchel.items.length} / 5 RELICS`, barX + 20, barY + 43);

  ctx.fillStyle = '#c8ba9c';
  ctx.font = 'italic 11.5px Georgia, serif';
  ctx.fillText('L-Use · R-Examine', barX + 20, barY + 60);

  // Subtle vertical antique brass divider separating label from the 5 relic cards
  ctx.strokeStyle = 'rgba(214, 170, 96, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(barX + 162, barY + 12);
  ctx.lineTo(barX + 162, barY + barH - 12);
  ctx.stroke();

  for (let i = 0; i < satchel.slotRects.length; i += 1) {
    const slot = satchel.slotRects[i];
    const itemId = satchel.items[i] || null;
    const isSelected = itemId !== null && satchel.selectedId === itemId;
    const isHovered = hoveredIndex === i;

    const cardBg = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
    if (isSelected) {
      cardBg.addColorStop(0, 'rgba(112, 78, 28, 0.94)');
      cardBg.addColorStop(1, 'rgba(46, 31, 13, 0.98)');
    } else if (itemId) {
      cardBg.addColorStop(0, isHovered ? 'rgba(44, 54, 72, 0.96)' : 'rgba(28, 34, 46, 0.94)');
      cardBg.addColorStop(1, 'rgba(15, 19, 28, 0.98)');
    } else {
      cardBg.addColorStop(0, 'rgba(20, 25, 34, 0.56)');
      cardBg.addColorStop(1, 'rgba(11, 14, 21, 0.68)');
    }

    ctx.fillStyle = cardBg;
    ctx.strokeStyle = isSelected
      ? '#ffe48f'
      : isHovered && itemId
        ? '#ebc272'
        : itemId
          ? '#a98348'
          : 'rgba(182, 150, 96, 0.22)';
    ctx.lineWidth = isSelected ? 2.4 : itemId ? 1.6 : 1;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.stroke();

    if (itemId) {
      const meta = inspectRelicMeta(itemId);
      const bob = isSelected ? Math.sin(time * 4.5) * 1.8 : 0;
      const iconCx = slot.x + 33;
      const iconCy = slot.y + slot.h / 2 + bob;

      // Warm backlit vellum cameo well behind each hand-inked relic
      const well = ctx.createRadialGradient(iconCx, iconCy, 3, iconCx, iconCy, 25);
      well.addColorStop(0, isSelected ? 'rgba(255, 224, 134, 0.44)' : 'rgba(226, 182, 108, 0.22)');
      well.addColorStop(0.7, 'rgba(16, 20, 30, 0.35)');
      well.addColorStop(1, 'rgba(16, 20, 30, 0)');
      ctx.fillStyle = well;
      ctx.beginPath();
      ctx.arc(iconCx, iconCy, 25, 0, Math.PI * 2);
      ctx.fill();

      renderRelicIcon(ctx, itemId, iconCx, iconCy, 21);

      // Bold two-line serif relic title — sharp & legible even at 382×238 contact-sheet scale
      ctx.fillStyle = isSelected ? '#fff6d4' : '#f7edd4';
      ctx.font = 'bold 14.5px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(meta.lines[0], slot.x + 64, slot.y + 23);
      ctx.fillStyle = isSelected ? '#ffe08a' : '#d6c6a2';
      ctx.font = 'bold 13.5px Georgia, serif';
      ctx.fillText(meta.lines[1], slot.x + 64, slot.y + 42);

      // Crisp corner numeral index
      ctx.fillStyle = isSelected ? '#ffecb0' : 'rgba(244, 212, 146, 0.85)';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(String(i + 1), slot.x + slot.w - 7, slot.y + 5);
    } else {
      paintCompassFiligree(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
  }

  ctx.restore();
}

export function renderRelicIcon(ctx, itemId, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 24;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft sepia drop shadow uniting the inked icon with the warm brass tray
  ctx.shadowColor = 'rgba(5, 8, 14, 0.72)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;

  if (itemId === 'harbor-key') {
    ctx.rotate(-0.44);
    const brass = ctx.createLinearGradient(-22, -11, 22, 11);
    brass.addColorStop(0, '#fff0b2');
    brass.addColorStop(0.45, '#d89b3c');
    brass.addColorStop(0.85, '#8f5d1a');
    brass.addColorStop(1, '#58370c');
    ctx.fillStyle = brass;
    ctx.strokeStyle = '#1c1206';
    ctx.lineWidth = 2.1;

    // Ornate trefoil bow
    ctx.beginPath();
    ctx.arc(-13, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#141924';
    ctx.beginPath();
    ctx.arc(-13, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Grooved barrel & notched ward bit
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.roundRect(-4, -3.2, 26, 6.4, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 3);
    ctx.lineTo(9, 12);
    ctx.lineTo(13.5, 12);
    ctx.lineTo(13.5, 7.5);
    ctx.lineTo(16.5, 7.5);
    ctx.lineTo(16.5, 13);
    ctx.lineTo(21, 13);
    ctx.lineTo(21, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hand-inked specular highlight along shaft
    ctx.strokeStyle = 'rgba(255, 248, 214, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -1.2);
    ctx.lineTo(19, -1.2);
    ctx.stroke();
  } else if (itemId === 'tide-chart') {
    ctx.rotate(-0.16);
    const vellum = ctx.createLinearGradient(-20, -14, 20, 16);
    vellum.addColorStop(0, '#faedd0');
    vellum.addColorStop(0.55, '#ddc084');
    vellum.addColorStop(1, '#ab8649');
    ctx.fillStyle = vellum;
    ctx.strokeStyle = '#24170a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-19, -14, 38, 28, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Rolled parchment edge
    ctx.fillStyle = '#be9a5c';
    ctx.beginPath();
    ctx.roundRect(-22, -15, 7.5, 30, 3.5);
    ctx.fill();
    ctx.stroke();

    // Sepia ink tide curves & compass rhumb lines
    ctx.strokeStyle = '#2c465e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.quadraticCurveTo(0, -11, 13, -6);
    ctx.moveTo(-10, -0.5);
    ctx.quadraticCurveTo(2, 4, 14, -1.5);
    ctx.moveTo(-10, 6);
    ctx.lineTo(1, 6);
    ctx.stroke();

    // Crimson sealing-wax compass mark
    ctx.fillStyle = '#a82c22';
    ctx.strokeStyle = '#3a0e0a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(9, 7, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(9, 2.8);
    ctx.lineTo(10.8, 7);
    ctx.lineTo(9, 11.2);
    ctx.lineTo(7.2, 7);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'rosin-wax') {
    const amber = ctx.createRadialGradient(-5, -6, 2, 0, 2, 22);
    amber.addColorStop(0, '#fff3b5');
    amber.addColorStop(0.45, '#f0a22e');
    amber.addColorStop(0.82, '#aa5210');
    amber.addColorStop(1, '#682c06');
    ctx.fillStyle = amber;
    ctx.strokeStyle = '#291304';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-17, 4);
    ctx.quadraticCurveTo(-19, -11, -3, -14);
    ctx.quadraticCurveTo(16, -15, 19, -1);
    ctx.quadraticCurveTo(20, 12, 2, 14);
    ctx.quadraticCurveTo(-15, 14, -17, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Crosshatched underside shadow & glossy melted sheen
    ctx.strokeStyle = 'rgba(62, 24, 4, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-9, 9);
    ctx.lineTo(11, 7);
    ctx.moveTo(-4, 12);
    ctx.lineTo(9, 11);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 252, 224, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-6, -5.5, 7.2, 3.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'tuning-fork') {
    ctx.rotate(0.32);
    ctx.strokeStyle = '#240f06';
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(-6.5, -18);
    ctx.lineTo(-6.5, -2);
    ctx.quadraticCurveTo(-6.5, 6, 0, 6);
    ctx.quadraticCurveTo(6.5, 6, 6.5, -2);
    ctx.lineTo(6.5, -18);
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 19);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    const copper = ctx.createLinearGradient(-8, -18, 8, 18);
    copper.addColorStop(0, '#ffdeb5');
    copper.addColorStop(0.5, '#d97a42');
    copper.addColorStop(1, '#843814');
    ctx.strokeStyle = copper;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Acoustic shimmer arcs beside vibrating tines
    ctx.strokeStyle = '#ffea9e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-12, -10, 5.2, 2.3, 4.0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -10, 5.2, -0.8, 0.8);
    ctx.stroke();
  } else if (itemId === 'amber-prism') {
    const prism = ctx.createLinearGradient(-15, -17, 16, 14);
    prism.addColorStop(0, '#fff9c8');
    prism.addColorStop(0.45, '#ffba38');
    prism.addColorStop(1, '#b05410');
    ctx.fillStyle = prism;
    ctx.strokeStyle = '#2c1704';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(17, 12);
    ctx.lineTo(-17, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = 'rgba(255, 252, 224, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-4.5, 11);
    ctx.moveTo(0, -16);
    ctx.lineTo(5.5, 11);
    ctx.stroke();
    ctx.fillStyle = '#c89542';
    ctx.strokeStyle = '#2c1704';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-15, 11, 30, 5.5, 1.5);
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'divers-ledger') {
    ctx.rotate(-0.1);
    const cover = ctx.createLinearGradient(-16, -15, 16, 15);
    cover.addColorStop(0, '#305466');
    cover.addColorStop(1, '#182b36');
    ctx.fillStyle = cover;
    ctx.strokeStyle = '#0c151c';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(-16, -15, 32, 30, 3);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Brass spine and watertight clasp
    ctx.fillStyle = '#e5b55d';
    ctx.fillRect(-16, -15, 7, 30);
    ctx.fillRect(10, -4.5, 8, 9);
    ctx.strokeStyle = '#1c1206';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-16, -15, 7, 30);
    ctx.strokeRect(10, -4.5, 8, 9);

    // Gilded diver's anchor sigil on front board
    ctx.strokeStyle = '#ffe9a4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(1.5, -8);
    ctx.lineTo(1.5, 7);
    ctx.moveTo(-3.5, -3);
    ctx.lineTo(6.5, -3);
    ctx.arc(1.5, 3, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  ctx.restore();
}

const RELIC_CATALOG = {
  'harbor-key': {
    id: 'harbor-key',
    name: 'Brass Harbor Key',
    shortName: 'Harbor Key',
    lines: ['Brass', 'Harbor Key'],
    description: 'Tomas Vane’s notched brass key, worn bright where salt-wet thumbs turned it. Cut for his salvage lockbox by the sea-steps.',
  },
  'tide-chart': {
    id: 'tide-chart',
    name: 'Salt-Stained Tide Chart',
    shortName: 'Tide Chart',
    lines: ['Salt-Stained', 'Tide Chart'],
    description: 'Father’s harbor chart inked in sepia along the margin: bleed the outer sluice, heal the foundry bell to D-minor, and set amber glass to Mark III.',
  },
  'rosin-wax': {
    id: 'rosin-wax',
    name: 'Warm Rosin Wax',
    shortName: 'Rosin Wax',
    lines: ['Warm', 'Rosin Wax'],
    description: 'Pliable golden pine rosin and beeswax lifted warm from Orla’s hearth basin — binds hairline bronze fissures before they bleed pitch.',
  },
  'tuning-fork': {
    id: 'tuning-fork',
    name: 'Copper Tuning Fork',
    shortName: 'Tuning Fork',
    lines: ['Copper', 'Tuning Fork'],
    description: 'Orla’s hand-forged copper fork, tuned to the cathedral D-minor pitch of Oakhaven Harbor.',
  },
  'amber-prism': {
    id: 'amber-prism',
    name: 'Amber Signal Prism',
    shortName: 'Amber Prism',
    lines: ['Amber', 'Signal Prism'],
    description: 'Cut honey-amber Fresnel glass rescued from Tomas’s chest. Belongs in the watch-tower’s empty north shutter.',
  },
  'divers-ledger': {
    id: 'divers-ledger',
    name: 'Bell-Diver’s Ledger',
    shortName: 'Iron Ledger',
    lines: ['Bell-Diver’s', 'Iron Ledger'],
    description: 'Watertight brass-clasped manifest holding every Guild seal from the 1894 night-fleet blackout.',
  },
};

function buildFiveSlotRects() {
  const rects = [];
  const startX = 236;
  const y = 723;
  const w = 186;
  const h = 62;
  const gap = 10;
  for (let i = 0; i < 5; i += 1) {
    rects.push({ x: startX + i * (w + gap), y, w, h });
  }
  return rects;
}

function paintCompassFiligree(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = 'rgba(204, 168, 102, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 17);
  ctx.lineTo(cx + 3.2, cy - 3.2);
  ctx.lineTo(cx + 17, cy);
  ctx.lineTo(cx + 3.2, cy + 3.2);
  ctx.lineTo(cx, cy + 17);
  ctx.lineTo(cx - 3.2, cy + 3.2);
  ctx.lineTo(cx - 17, cy);
  ctx.lineTo(cx - 3.2, cy - 3.2);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function paintBrassRivet(ctx, x, y) {
  ctx.fillStyle = '#d9ac62';
  ctx.beginPath();
  ctx.arc(x, y, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath();
  ctx.arc(x - 0.7, y - 0.7, 0.9, 0, Math.PI * 2);
  ctx.fill();
}
