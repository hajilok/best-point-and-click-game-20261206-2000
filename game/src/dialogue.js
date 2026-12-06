// Literary dialogue banner, branching choices, Bell-Diver's Ledger modal, and endings.

import { paintDialoguePortrait } from './characters.js';

export function createDialogueController() {
  return {
    active: false,
    entries: [],
    index: 0,
    visibleChars: 0,
    charSpeed: 84,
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

export function paintDialogueBanner(ctx, ctrl, time) {
  if (!ctrl.active) return;
  const entry = ctrl.entries[ctrl.index];
  if (!entry) return;

  const isLastLine = ctrl.index === ctrl.entries.length - 1;
  const fullyShown = ctrl.visibleChars >= entry.text.length - 0.1;
  const showChoices = isLastLine && fullyShown && ctrl.choices.length > 0;

  ctx.save();
  const boxX = 76;
  const boxW = 1128;
  const boxH = 96;
  const boxY = 600;

  const grad = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
  grad.addColorStop(0, 'rgba(13, 20, 33, 0.96)');
  grad.addColorStop(1, 'rgba(9, 13, 22, 0.98)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#dfb062';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 9);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(235, 192, 114, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(boxX + 4, boxY + 4, boxW - 8, boxH - 8, 6);
  ctx.stroke();

  paintDialoguePortrait(ctx, entry.speakerId || 'maren', entry.mood || 'calm', boxX + 52, boxY + boxH / 2, 36);

  const textLeft = boxX + 106;
  const textMaxW = boxW - 140;

  ctx.fillStyle = '#f5cb75';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const speakerLabel = entry.speaker || 'MAREN VANE';
  ctx.fillText(speakerLabel, textLeft, boxY + 21);

  if (entry.memoryTag) {
    const nameW = ctx.measureText(speakerLabel).width;
    ctx.font = 'bold 11.5px Georgia, serif';
    const tagW = ctx.measureText(entry.memoryTag).width + 18;
    const tagX = textLeft + nameW + 14;
    const tagY = boxY + 11;
    const isMem = entry.memoryTag.startsWith('REMEMBERS');
    ctx.fillStyle = isMem ? 'rgba(42, 118, 108, 0.4)' : 'rgba(196, 144, 58, 0.26)';
    ctx.strokeStyle = isMem ? '#73e2d1' : '#e0b05e';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isMem ? '#b7fff2' : '#ffe6a8';
    ctx.fillText(entry.memoryTag, tagX + 9, tagY + 10.5);
  }

  const shownText = entry.text.slice(0, Math.floor(ctrl.visibleChars));
  ctx.fillStyle = '#f8f0dc';
  ctx.font = '20.5px Georgia, "Palatino Linotype", serif';
  const lines = wrapSerifText(ctx, shownText, textMaxW);
  if (lines.length <= 2) {
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], textLeft, boxY + 49 + i * 26);
    }
  } else {
    ctx.font = '18px Georgia, "Palatino Linotype", serif';
    const compact = wrapSerifText(ctx, shownText, textMaxW);
    for (let i = 0; i < Math.min(compact.length, 3); i += 1) {
      ctx.fillText(compact[i], textLeft, boxY + 44 + i * 20);
    }
  }

  if (!showChoices) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 5.2);
    ctx.fillStyle = `rgba(245, 203, 117, ${pulse})`;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(fullyShown ? 'Click / Space ▸' : 'Skip ▸', boxX + boxW - 16, boxY + boxH - 13);
  }

  ctrl.choiceRects = [];
  if (showChoices) {
    const count = ctrl.choices.length;
    const cols = count >= 2 ? 2 : 1;
    const rows = Math.ceil(count / cols);
    const btnH = 38;
    const gapX = 12;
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

      ctx.fillStyle = isHover ? 'rgba(74, 54, 22, 0.96)' : 'rgba(13, 21, 35, 0.95)';
      ctx.strokeStyle = isHover ? '#ffe492' : '#c99c52';
      ctx.lineWidth = isHover ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.roundRect(rx, ry, btnW, btnH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHover ? '#fff8dc' : '#f4e6c4';
      ctx.font = 'bold 14.5px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`▸  ${ctrl.choices[i].label}`, rx + 14, ry + btnH / 2 + 0.5);
    }
  }
  ctx.restore();
}

export function paintLedgerModal(ctx, memory, worldState) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 10, 17, 0.78)';
  ctx.fillRect(0, 0, 1280, 800);

  const px = 190;
  const py = 86;
  const pw = 900;
  const ph = 588;
  const paper = ctx.createLinearGradient(px, py, px + pw, py + ph);
  paper.addColorStop(0, '#202938');
  paper.addColorStop(1, '#121925');
  ctx.fillStyle = paper;
  ctx.strokeStyle = '#dfb062';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5cb75';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE BELL-DIVER’S LEDGER · STORY CLUES & DEEDS', px + 34, py + 44);
  ctx.fillStyle = '#9db4c9';
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText('Oakhaven Harbor Restoration Seals — Press L or Click anywhere to close', px + 34, py + 70);

  const seals = [
    { label: 'I. Outer Tide-Sluice', done: worldState.sluiceDrained },
    { label: 'II. D-Minor Harbor Bell', done: worldState.bellRung },
    { label: 'III. North Amber Beacon', done: worldState.beaconAligned },
  ];
  for (let i = 0; i < seals.length; i += 1) {
    const sx = px + 34 + i * 282;
    const sy = py + 92;
    ctx.fillStyle = seals[i].done ? 'rgba(56, 134, 114, 0.34)' : 'rgba(255, 255, 255, 0.05)';
    ctx.strokeStyle = seals[i].done ? '#73ebd7' : 'rgba(223, 176, 98, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 266, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = seals[i].done ? '#b8fff3' : '#d6c6a2';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`${seals[i].done ? '✓' : '○'}  ${seals[i].label}`, sx + 14, sy + 22);
  }

  let yCursor = py + 158;
  const shownNotes = memory.notes.slice(-6);
  for (let i = 0; i < shownNotes.length; i += 1) {
    const note = shownNotes[i];
    ctx.fillStyle = '#f5cb75';
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText(`◆  ${note.title}`, px + 36, yCursor);
    ctx.fillStyle = '#e7ddc5';
    ctx.font = '14.5px Georgia, serif';
    const wrapped = wrapSerifText(ctx, note.text, pw - 90);
    for (let j = 0; j < Math.min(wrapped.length, 2); j += 1) {
      ctx.fillText(wrapped[j], px + 54, yCursor + 21 + j * 19);
    }
    yCursor += 66;
  }
  ctx.restore();
}

export function paintEndingOverlay(ctx, ctrl) {
  if (!ctrl.ending) return;
  const isBeacon = ctrl.ending === 'beacon';
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 18, 0.78)';
  ctx.fillRect(0, 0, 1280, 800);

  const px = 210;
  const py = 148;
  const pw = 860;
  const ph = 470;
  const bg = ctx.createLinearGradient(px, py, px, py + ph);
  bg.addColorStop(0, isBeacon ? '#26211a' : '#162533');
  bg.addColorStop(1, '#0e141f');
  ctx.fillStyle = bg;
  ctx.strokeStyle = isBeacon ? '#f5cb75' : '#7ae6d5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = isBeacon ? '#ffe196' : '#9ff5e7';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(isBeacon ? 'ENDING I · DAWN OF THE HARBOR BELL' : 'ENDING II · MERCY OF THE QUIET TIDE', 640, py + 48);
  ctx.fillStyle = '#fbf3de';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(isBeacon ? 'The Bell Rings True Across Oakhaven' : 'The Night-Fleet Sails Unbroken', 640, py + 96);

  const body = isBeacon
    ? 'With Tomas Vane’s iron ledger unsealed and the bronze fog-bell tolling pure D-minor across the shoal, all three ships of the night-fleet clear the reef at dawn. Corvus nails the Guild’s charter beneath your father’s name, and Oakhaven’s lantern burns amber once more.'
    : 'You lock Tomas’s iron ledger beneath the incoming equinox tide and swing the amber shutter north. The night-fleet glides safely past the reef in silver silence, Oakhaven is spared ruin, and Corvus keeps your secret beside the silent diving-bell.';

  ctx.fillStyle = '#e7ddc7';
  ctx.font = '20px Georgia, serif';
  const lines = wrapSerifText(ctx, body, pw - 110);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], 640, py + 162 + i * 32);
  }

  const exploreBtn = { id: 'continue', x: 350, y: py + 368, w: 260, h: 48, label: 'Keep Exploring Oakhaven' };
  const replayBtn = { id: 'replay', x: 670, y: py + 368, w: 260, h: 48, label: 'Play Again From Dusk' };
  ctrl.endingButtonRects = [exploreBtn, replayBtn];

  for (const btn of ctrl.endingButtonRects) {
    ctx.fillStyle = 'rgba(229, 183, 105, 0.18)';
    ctx.strokeStyle = '#f2c56d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5d8';
    ctx.font = 'bold 17px Georgia, serif';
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
