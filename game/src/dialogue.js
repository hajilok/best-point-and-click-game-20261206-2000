// Literary dialogue ribbon with raised brass cameo portrait, branching choices, Ledger modal, and endings.

import { renderCharacterPortrait } from './characters.js';

export function createDialogueState() {
  return {
    active: false,
    entries: [],
    index: 0,
    visibleChars: 0,
    charSpeed: 88,
    choices: [],
    choiceRects: [],
    npcId: null,
    hoveredChoice: -1,
    ledgerOpen: false,
    ending: null,
    endingButtonRects: [],
  };
}

export function openDialogueSequence(ctrl, opts) {
  const { entries, choices = [], npcId = null, instant = false } = opts;
  if (!entries || entries.length === 0) {
    closeDialogue(ctrl);
    return;
  }
  ctrl.active = true;
  ctrl.entries = entries;
  ctrl.index = 0;
  ctrl.choices = choices;
  ctrl.npcId = npcId;
  ctrl.hoveredChoice = -1;
  ctrl.visibleChars = instant ? entries[0].text.length : 0;
  ctrl.choiceRects = [];
}

export function closeDialogue(ctrl) {
  ctrl.active = false;
  ctrl.entries = [];
  ctrl.index = 0;
  ctrl.choices = [];
  ctrl.choiceRects = [];
  ctrl.npcId = null;
  ctrl.hoveredChoice = -1;
}

export function updateDialogueTypewriter(ctrl, dt) {
  if (!ctrl.active) return;
  const current = ctrl.entries[ctrl.index];
  if (current && ctrl.visibleChars < current.text.length) {
    ctrl.visibleChars = Math.min(current.text.length, ctrl.visibleChars + ctrl.charSpeed * dt);
  }
}

export function advanceOrCompleteDialogue(ctrl) {
  if (!ctrl.active) return false;
  const current = ctrl.entries[ctrl.index];
  if (!current) {
    closeDialogue(ctrl);
    return true;
  }
  if (ctrl.visibleChars < current.text.length) {
    ctrl.visibleChars = current.text.length;
    return true;
  }
  if (ctrl.index < ctrl.entries.length - 1) {
    ctrl.index += 1;
    ctrl.visibleChars = 0;
    return true;
  }
  if (ctrl.choices.length > 0) return true;
  closeDialogue(ctrl);
  return true;
}

export function hitTestDialogueChoice(ctrl, x, y) {
  if (!ctrl.active || ctrl.choiceRects.length === 0) return null;
  for (let i = 0; i < ctrl.choiceRects.length; i += 1) {
    const r = ctrl.choiceRects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return { index: i, choice: ctrl.choices[i] };
    }
  }
  return null;
}

export function renderDialogueFrame(ctx, assets, ctrl, time) {
  if (!ctrl.active) return;
  const entry = ctrl.entries[ctrl.index];
  if (!entry) return;

  const isLastLine = ctrl.index === ctrl.entries.length - 1;
  const fullyShown = ctrl.visibleChars >= entry.text.length - 0.1;
  const showChoices = isLastLine && fullyShown && ctrl.choices.length > 0;

  ctx.save();
  const boxX = 64;
  const boxY = 626;
  const boxW = 1152;
  const boxH = 86;

  // Deep smoked-vellum ink ribbon bordered in double-rule antique brass
  const grad = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
  grad.addColorStop(0, 'rgba(13, 18, 28, 0.96)');
  grad.addColorStop(1, 'rgba(8, 11, 19, 0.98)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#dfb062';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(235, 194, 118, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(boxX + 4, boxY + 4, boxW - 8, boxH - 8, 5);
  ctx.stroke();

  // Raised antique brass cameo portrait protruding cleanly above the upper border
  renderCharacterPortrait(ctx, assets, entry.speakerId || 'maren', boxX + 56, boxY + 40, 42);

  const textLeft = boxX + 116;
  const textMaxW = boxW - 146;

  // Speaker nameplate in warm gold small-caps serif
  const speakerLabel = entry.speaker || 'MAREN VANE';
  ctx.fillStyle = '#f5cb75';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(speakerLabel, textLeft, boxY + 18);

  // Engraved antique brass memory stamp (zero web-app rounded pills!)
  if (entry.memoryTag) {
    const nameW = ctx.measureText(speakerLabel).width;
    const tagX = textLeft + nameW + 26;
    const isRecall = entry.memoryTag.includes('RECALLS');

    ctx.fillStyle = 'rgba(229, 183, 105, 0.5)';
    ctx.fillText('—', textLeft + nameW + 7, boxY + 18);

    ctx.font = 'bold 12px Georgia, serif';
    const stampText = `✦ ${entry.memoryTag}`;
    const stampW = ctx.measureText(stampText).width;
    ctx.fillStyle = isRecall ? '#9bf2e2' : '#ebd094';
    ctx.fillText(stampText, tagX, boxY + 18);

    ctx.strokeStyle = isRecall ? 'rgba(130, 232, 214, 0.52)' : 'rgba(226, 182, 104, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tagX, boxY + 25.5);
    ctx.lineTo(tagX + stampW, boxY + 25.5);
    ctx.stroke();
  }

  // Crisp high-contrast literary serif prose (sized for readability even at 382×238!)
  const shownText = entry.text.slice(0, Math.floor(ctrl.visibleChars));
  ctx.fillStyle = '#fbf3e0';
  ctx.font = '21px Georgia, "Palatino Linotype", serif';
  const lines = wrapSerifText(ctx, shownText, textMaxW);
  if (lines.length <= 2) {
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], textLeft, boxY + 46 + i * 24);
    }
  } else {
    ctx.font = '18px Georgia, "Palatino Linotype", serif';
    const compact = wrapSerifText(ctx, shownText, textMaxW);
    for (let i = 0; i < Math.min(compact.length, 3); i += 1) {
      ctx.fillText(compact[i], textLeft, boxY + 40 + i * 19);
    }
  }

  if (!showChoices) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 5.2);
    ctx.fillStyle = `rgba(245, 203, 117, ${pulse})`;
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(fullyShown ? 'Click / Space ▸' : 'Skip ▸', boxX + boxW - 14, boxY + boxH - 11);
  }

  // Two-column engraved brass choice ribbons floating cleanly above the dialogue box
  ctrl.choiceRects = [];
  if (showChoices) {
    const count = ctrl.choices.length;
    const cols = count >= 2 ? 2 : 1;
    const rows = Math.ceil(count / cols);
    const btnH = 38;
    const gapX = 14;
    const gapY = 8;
    const btnW = cols === 1 ? boxW : (boxW - gapX) / 2;
    const panelH = rows * btnH + (rows - 1) * gapY;
    const baseY = boxY - panelH - 10;

    for (let i = 0; i < count; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const rx = boxX + col * (btnW + gapX);
      const ry = baseY + row * (btnH + gapY);
      const isHover = ctrl.hoveredChoice === i;
      ctrl.choiceRects.push({ x: rx, y: ry, w: btnW, h: btnH });

      const btnGrad = ctx.createLinearGradient(rx, ry, rx, ry + btnH);
      if (isHover) {
        btnGrad.addColorStop(0, 'rgba(92, 66, 24, 0.96)');
        btnGrad.addColorStop(1, 'rgba(42, 29, 12, 0.98)');
      } else {
        btnGrad.addColorStop(0, 'rgba(16, 22, 34, 0.94)');
        btnGrad.addColorStop(1, 'rgba(10, 14, 23, 0.97)');
      }
      ctx.fillStyle = btnGrad;
      ctx.strokeStyle = isHover ? '#ffe694' : '#c99c52';
      ctx.lineWidth = isHover ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.roundRect(rx, ry, btnW, btnH, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHover ? '#fff9de' : '#f4e8ca';
      ctx.font = 'bold 15.5px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`▸  ${ctrl.choices[i].label}`, rx + 16, ry + btnH / 2 + 0.5);
    }
  }
  ctx.restore();
}

export function renderClueLedgerModal(ctx, memory, worldState) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 15, 0.8)';
  ctx.fillRect(0, 0, 1280, 800);

  const px = 180;
  const py = 74;
  const pw = 920;
  const ph = 610;
  const paper = ctx.createLinearGradient(px, py, px + pw, py + ph);
  paper.addColorStop(0, '#1f2836');
  paper.addColorStop(1, '#111722');
  ctx.fillStyle = paper;
  ctx.strokeStyle = '#dfb062';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5cb75';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('THE BELL-DIVER’S LEDGER · STORY CLUES & RECALLS', px + 34, py + 44);
  ctx.fillStyle = '#a0b5ca';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Three Oakhaven Seals open Tomas Vane’s Sunken Chamber — Press L or Click to close', px + 34, py + 68);

  const seals = [
    { label: 'I. Outer Tide-Sluice', done: worldState.sluiceDrained },
    { label: 'II. D-Minor Harbor Bell', done: worldState.bellRung },
    { label: 'III. North Amber Beacon', done: worldState.beaconAligned },
  ];
  for (let i = 0; i < seals.length; i += 1) {
    const sx = px + 34 + i * 288;
    const sy = py + 88;
    ctx.fillStyle = seals[i].done ? 'rgba(56, 134, 114, 0.34)' : 'rgba(255, 255, 255, 0.05)';
    ctx.strokeStyle = seals[i].done ? '#7deedd' : 'rgba(223, 176, 98, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 272, 36, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = seals[i].done ? '#c2fff5' : '#d8c9a8';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`${seals[i].done ? '✓' : '○'}  ${seals[i].label}`, sx + 14, sy + 23);
  }

  let yCursor = py + 154;
  const shownNotes = memory.notes.slice(-5);
  for (let i = 0; i < shownNotes.length; i += 1) {
    const note = shownNotes[i];
    ctx.fillStyle = '#f5cb75';
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText(`◆  ${note.title}`, px + 36, yCursor);
    ctx.fillStyle = '#ece1c8';
    ctx.font = '14.5px Georgia, serif';
    const wrapped = wrapSerifText(ctx, note.text, pw - 96);
    for (let j = 0; j < Math.min(wrapped.length, 2); j += 1) {
      ctx.fillText(wrapped[j], px + 54, yCursor + 21 + j * 19);
    }
    yCursor += 68;
  }

  // Witnessed deeds strip proving NPC memory ledger state
  ctx.strokeStyle = 'rgba(223, 176, 98, 0.32)';
  ctx.beginPath();
  ctx.moveTo(px + 34, py + ph - 76);
  ctx.lineTo(px + pw - 34, py + ph - 76);
  ctx.stroke();

  ctx.fillStyle = '#9bf2e2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`✦ DEEDS REMEMBERED BY OAKHAVEN (${memory.deeds.length}):`, px + 36, py + ph - 50);
  const deedLine = memory.deeds.length > 0
    ? memory.deeds.map((d) => d.id.replace(/_/g, ' ')).join('  ·  ')
    : 'None yet — examine the causeway, speak with Corvus, or turn the tide-wheel.';
  ctx.fillStyle = '#d8ccb2';
  ctx.font = 'italic 13px Georgia, serif';
  const clippedDeeds = deedLine.length > 116 ? `${deedLine.slice(0, 115).trimEnd()}…` : deedLine;
  ctx.fillText(clippedDeeds, px + 36, py + ph - 26);

  ctx.restore();
}

export function renderEndingCard(ctx, ctrl) {
  if (!ctrl.ending) return;
  const isBeacon = ctrl.ending === 'beacon';
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 17, 0.8)';
  ctx.fillRect(0, 0, 1280, 800);

  const px = 210;
  const py = 148;
  const pw = 860;
  const ph = 472;
  const bg = ctx.createLinearGradient(px, py, px, py + ph);
  bg.addColorStop(0, isBeacon ? '#262018' : '#152431');
  bg.addColorStop(1, '#0d131d');
  ctx.fillStyle = bg;
  ctx.strokeStyle = isBeacon ? '#f5cb75' : '#85ede0';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = isBeacon ? '#ffe196' : '#a8f7ec';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText(isBeacon ? 'ENDING I · DAWN OF THE HARBOR BELL' : 'ENDING II · MERCY OF THE QUIET TIDE', 640, py + 48);
  ctx.fillStyle = '#fcf4e0';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(isBeacon ? 'The Bell Rings True Across Oakhaven' : 'The Night-Fleet Sails Unbroken', 640, py + 98);

  const body = isBeacon
    ? 'With Tomas Vane’s iron ledger unsealed and the healed bronze bell tolling pure D-minor across the shoal, all three hulls of the night-fleet clear the reef before first light. Corvus pins the Guild’s black charter beneath your father’s name, and Oakhaven’s lantern burns honest amber once more.'
    : 'You clasp Tomas’s iron ledger beneath the returning equinox tide and hold the amber shutter north. The night-fleet slips past the reef in silver silence, the town is spared a winter of ruin, and Corvus keeps your father’s name beside the quiet diving-bell.';

  ctx.fillStyle = '#ebe0c9';
  ctx.font = '19.5px Georgia, serif';
  const lines = wrapSerifText(ctx, body, pw - 110);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], 640, py + 160 + i * 31);
  }

  const exploreBtn = { id: 'continue', x: 350, y: py + 370, w: 260, h: 48, label: 'Keep Exploring Oakhaven' };
  const replayBtn = { id: 'replay', x: 670, y: py + 370, w: 260, h: 48, label: 'Play Again From Dusk' };
  ctrl.endingButtonRects = [exploreBtn, replayBtn];

  for (const btn of ctrl.endingButtonRects) {
    ctx.fillStyle = 'rgba(229, 183, 105, 0.18)';
    ctx.strokeStyle = '#f2c56d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5d8';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.restore();
}

function wrapSerifText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
