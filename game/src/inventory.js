// Stitched saddle-leather satchel dock with painted gouache relic cards and docked antique brass controls.

import { getRelicIllustration } from './assets.js';

export function createRelicSatchel() {
  return {
    items: ['harbor-key', 'tide-chart'],
    selectedId: null,
    slotRects: buildFiveLeatherPockets(),
    dockButtons: buildDockedBrassControls(),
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

export function hitTestDockButton(satchel, x, y) {
  for (let i = 0; i < satchel.dockButtons.length; i += 1) {
    const b = satchel.dockButtons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      return b;
    }
  }
  return null;
}

export function renderLeatherSatchelDock(ctx, assets, satchel, memory, flags, hoveredSlot, hoveredDockId, time) {
  const barX = 32;
  const barY = 718;
  const barW = 1216;
  const barH = 74;

  ctx.save();

  // Oiled chestnut saddle-leather case (completely replaces dark-navy SaaS bar!)
  const leather = ctx.createLinearGradient(0, barY, 0, barY + barH);
  leather.addColorStop(0, '#4a301c');
  leather.addColorStop(0.45, '#331f12');
  leather.addColorStop(1, '#1f1209');
  ctx.fillStyle = leather;
  ctx.strokeStyle = '#140b05';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 8);
  ctx.fill();
  ctx.stroke();

  // Hand-stitched warm linen saddle stitching around perimeter
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 202, 152, 0.34)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.roundRect(barX + 5, barY + 5, barW - 10, barH - 10, 5);
  ctx.stroke();
  ctx.restore();

  paintBrassRivet(ctx, barX + 11, barY + 11);
  paintBrassRivet(ctx, barX + barW - 11, barY + 11);
  paintBrassRivet(ctx, barX + 11, barY + barH - 11);
  paintBrassRivet(ctx, barX + barW - 11, barY + barH - 11);

  // Left compact engraved antique-brass satchel nameplate
  ctx.fillStyle = '#f5d284';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', barX + 16, barY + 23);

  ctx.fillStyle = '#e5cfa4';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillText(`${satchel.items.length} / 5 RELICS`, barX + 16, barY + 41);

  ctx.fillStyle = '#cbb38a';
  ctx.font = 'italic 10.5px Georgia, serif';
  ctx.fillText('L-Use · R-Look', barX + 16, barY + 57);

  // Five compact stitched saddle-leather relic pockets with painted gouache PNGs
  for (let i = 0; i < satchel.slotRects.length; i += 1) {
    const slot = satchel.slotRects[i];
    const itemId = satchel.items[i] || null;
    const isSelected = itemId !== null && satchel.selectedId === itemId;
    const isHovered = hoveredSlot === i;

    if (itemId) {
      const meta = inspectRelicMeta(itemId);
      const bob = isSelected ? Math.sin(time * 4.5) * 1.6 : 0;

      // Warm aged vellum relic tray inset inside stitched leather pocket
      const cardGrad = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
      if (isSelected) {
        cardGrad.addColorStop(0, '#fff4cf');
        cardGrad.addColorStop(1, '#ecc775');
      } else {
        cardGrad.addColorStop(0, isHovered ? '#f7ead0' : '#efe0be');
        cardGrad.addColorStop(1, isHovered ? '#e2c996' : '#d5b984');
      }
      ctx.fillStyle = cardGrad;
      ctx.strokeStyle = isSelected ? '#ffe58a' : '#1b1109';
      ctx.lineWidth = isSelected ? 2.6 : 2;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
      ctx.fill();
      ctx.stroke();

      if (isSelected) {
        ctx.strokeStyle = '#7b2217';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(slot.x + 2.5, slot.y + 2.5, slot.w - 5, slot.h - 5, 4);
        ctx.stroke();
      }

      const relicImg = getRelicIllustration(assets, itemId);
      if (relicImg) {
        ctx.drawImage(relicImg, slot.x + 7, slot.y + 5 + bob, 48, 48);
      }

      // Bold dark-sepia serif 2-line title — generous breathing room on 164px wide cards!
      ctx.fillStyle = '#1b1109';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(meta.lines[0], slot.x + 60, slot.y + 21);
      ctx.fillStyle = isSelected ? '#6d1f15' : '#432d18';
      ctx.font = 'bold 12.5px Georgia, serif';
      ctx.fillText(meta.lines[1], slot.x + 60, slot.y + 39);

      ctx.fillStyle = 'rgba(72, 46, 22, 0.78)';
      ctx.font = 'bold 10.5px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(String(i + 1), slot.x + slot.w - 6, slot.y + 4);
    } else {
      // Recessed tooled saddle-leather empty pocket (compact & tactile, zero giant black void!)
      const emptyGrad = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
      emptyGrad.addColorStop(0, 'rgba(26, 15, 8, 0.78)');
      emptyGrad.addColorStop(1, 'rgba(38, 23, 13, 0.56)');
      ctx.fillStyle = emptyGrad;
      ctx.strokeStyle = 'rgba(186, 146, 86, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
      ctx.fill();
      ctx.stroke();
      paintDebossedCompass(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
  }

  // Brass divider separating relic pockets from docked instrument plaques
  ctx.strokeStyle = 'rgba(222, 180, 108, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(1008, barY + 12);
  ctx.lineTo(1008, barY + barH - 12);
  ctx.stroke();

  // Docked antique brass instrument plaques ([H] Hotspots, [L] Ledger, [M] Sound) — completely off the sky!
  for (const btn of satchel.dockButtons) {
    const isHover = hoveredDockId === btn.id;
    const isActive =
      (btn.id === 'hotspots' && flags.revealHotspots) ||
      (btn.id === 'ledger' && flags.ledgerOpen) ||
      (btn.id === 'sound' && !flags.muted);

    const bGrad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
    if (btn.id === 'hotspots' && flags.revealHotspots) {
      bGrad.addColorStop(0, '#fff3cd');
      bGrad.addColorStop(1, '#e6be6c');
    } else if (isHover) {
      bGrad.addColorStop(0, '#f3dfae');
      bGrad.addColorStop(1, '#c89b52');
    } else {
      bGrad.addColorStop(0, '#d8b779');
      bGrad.addColorStop(1, '#9c7338');
    }

    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#180f07';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 244, 206, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(btn.x + 2.5, btn.y + 2.5, btn.w - 5, btn.h - 5, 4);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = btn.x + btn.w / 2;

    if (btn.id === 'hotspots') {
      ctx.fillStyle = flags.revealHotspots ? '#7b1f14' : '#24160a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('H · Pins', cx, btn.y + 20);
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillStyle = flags.revealHotspots ? '#1b1109' : '#3a2410';
      ctx.fillText(flags.revealHotspots ? '● Shown' : '○ Hidden', cx, btn.y + 39);
    } else if (btn.id === 'ledger') {
      ctx.fillStyle = '#24160a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('L · Ledger', cx, btn.y + 20);
      ctx.fillStyle = '#5c2015';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(`${memory.notes.length} Clues`, cx, btn.y + 39);
    } else {
      ctx.fillStyle = '#24160a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('M · Audio', cx, btn.y + 20);
      ctx.fillStyle = isActive ? '#1b473e' : '#6c2418';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(flags.muted ? 'Muted' : 'Active', cx, btn.y + 39);
    }
  }

  ctx.restore();
}

const RELIC_CATALOG = {
  'harbor-key': {
    id: 'harbor-key',
    name: 'Brass Harbor Key',
    shortName: 'Harbor Key',
    lines: ['Brass', 'Harbor Key'],
    description: 'Tomas Vane’s notched brass dive-key, worn bright where salt-wet thumbs turned it. Cut for his salvage lockbox by the quay.',
  },
  'tide-chart': {
    id: 'tide-chart',
    name: 'Salt-Stained Tide Chart',
    shortName: 'Tide Chart',
    lines: ['Salt-Stained', 'Tide Chart'],
    description: 'Father’s harbor chart inked along the margin: bleed the sea-wheel, mend the foundry bell to D-minor, and turn amber glass to Mark III.',
  },
  'rosin-wax': {
    id: 'rosin-wax',
    name: 'Warm Rosin Wax',
    shortName: 'Rosin Wax',
    lines: ['Warm', 'Rosin Wax'],
    description: 'Pliable golden pine rosin lifted warm from Orla’s copper basin — cures hairline bronze cracks before they bleed pitch.',
  },
  'tuning-fork': {
    id: 'tuning-fork',
    name: 'Copper Tuning Fork',
    shortName: 'Tuning Fork',
    lines: ['Copper', 'Tuning Fork'],
    description: 'Orla’s hand-forged copper fork, tempered to the cathedral D-minor chord of Oakhaven Harbor.',
  },
  'amber-prism': {
    id: 'amber-prism',
    name: 'Amber Signal Prism',
    shortName: 'Amber Prism',
    lines: ['Amber', 'Signal Prism'],
    description: 'Cut honey-amber Fresnel glass rescued from Tomas’s chest. Fits the watch-tower’s empty north shutter.',
  },
  'divers-ledger': {
    id: 'divers-ledger',
    name: 'Bell-Diver’s Ledger',
    shortName: 'Iron Ledger',
    lines: ['Bell-Diver’s', 'Iron Ledger'],
    description: 'Watertight brass-clasped shipping manifest. Page four bears Harbormaster Corvus’s own signature beneath the Guild’s crimson seal.',
  },
};

function buildFiveLeatherPockets() {
  const rects = [];
  const startX = 148;
  const y = 726;
  const w = 164;
  const h = 58;
  const gap = 8;
  for (let i = 0; i < 5; i += 1) {
    rects.push({ x: startX + i * (w + gap), y, w, h });
  }
  return rects;
}

function buildDockedBrassControls() {
  return [
    { id: 'hotspots', label: 'H · Toggle Hotspot Pins', x: 1018, y: 726, w: 72, h: 58 },
    { id: 'ledger', label: 'L · Open Bell-Diver’s Ledger', x: 1096, y: 726, w: 74, h: 58 },
    { id: 'sound', label: 'M · Toggle Harbor Audio', x: 1176, y: 726, w: 62, h: 58 },
  ];
}

function paintDebossedCompass(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = 'rgba(208, 168, 102, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 15);
  ctx.lineTo(cx + 3, cy - 3);
  ctx.lineTo(cx + 15, cy);
  ctx.lineTo(cx + 3, cy + 3);
  ctx.lineTo(cx, cy + 15);
  ctx.lineTo(cx - 3, cy + 3);
  ctx.lineTo(cx - 15, cy);
  ctx.lineTo(cx - 3, cy - 3);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function paintBrassRivet(ctx, x, y) {
  ctx.fillStyle = '#cf9e4e';
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath();
  ctx.arc(x - 0.8, y - 0.8, 0.9, 0, Math.PI * 2);
  ctx.fill();
}
