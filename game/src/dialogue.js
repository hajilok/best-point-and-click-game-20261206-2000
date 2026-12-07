// Hand-inked aged sea-vellum parchment dialogue scroll, wax-seal memory stamps, and branching choices.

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

export function renderParchmentDialogue(ctx, assets, ctrl, time) {
  if (!ctrl.active) return;
  const entry = ctrl.entries[ctrl.index];
  if (!entry) return;

  const isLastLine = ctrl.index === ctrl.entries.length - 1;
  const fullyShown = ctrl.visibleChars >= entry.text.length - 0.1;
  const showChoices = isLastLine && fullyShown && ctrl.choices.length > 0;

  ctx.save();
  const boxX = 32;
  const boxY = 632;
  const boxW = 1216;
  const boxH = 82;

  // Grounded sepia ink shadow behind parchment scroll
  ctx.fillStyle = 'rgba(12, 8, 4, 0.56)';
  ctx.beginPath();
  ctx.roundRect(boxX + 2, boxY + 3, boxW, boxH, 7);
  ctx.fill();

  // Warm aged sea-vellum parchment scroll (zero dark-navy RPG box, zero JPEG halation!)
  const vellum = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
  vellum.addColorStop(0, '#f5e9cc');
  vellum.addColorStop(0.55, '#e7d2a4');
  vellum.addColorStop(1, '#d6b983');
  ctx.fillStyle = vellum;
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 7);
  ctx.fill();
  ctx.stroke();

  // Antique sepia inner hairline rule & subtle parchment grain fibers
  ctx.strokeStyle = 'rgba(84, 52, 24, 0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(boxX + 4, boxY + 4, boxW - 8, boxH - 8, 4);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(124, 86, 42, 0.1)';
  for (let ly = boxY + 14; ly < boxY + boxH - 10; ly += 14) {
    ctx.beginPath();
    ctx.moveTo(boxX + 12, ly);
    ctx.lineTo(boxX + boxW - 12, ly);
    ctx.stroke();
  }

  // Raised antique hammered-brass cameo oil portrait
  renderCharacterPortrait(ctx, assets, entry.speakerId || 'maren', boxX + 52, boxY + 40, 41);

  const textLeft = boxX + 110;
  const textMaxW = boxW - 134;

  // Speaker nameplate in bold oxblood-umber ink
  const speakerLabel = entry.speaker || 'MAREN VANE';
  ctx.fillStyle = '#6e1f15';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(speakerLabel, textLeft, boxY + 18);

  // Authentic verdigris / crimson wax-seal recall stamp
  if (entry.memoryTag) {
    const nameW = ctx.measureText(speakerLabel).width;
    const isRecall = entry.memoryTag.includes('RECALLS');
    const tagX = textLeft + nameW + 16;
    const tagText = `✦ ${entry.memoryTag}`;

    ctx.font = 'bold 11.5px Georgia, serif';
    const tagW = ctx.measureText(tagText).width + 16;
    const tagY = boxY + 9.5;

    ctx.fillStyle = isRecall ? '#1e4a47' : '#6c2418';
    ctx.strokeStyle = '#1b1109';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, 18, 3.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isRecall ? '#f6efd8' : '#fcecc2';
    ctx.fillText(tagText, tagX + 8, tagY + 9.5);
  }

  // Crisp dark walnut-sepia ink literary prose (high contrast even at 382×238!)
  const shownText = entry.text.slice(0, Math.floor(ctrl.visibleChars));
  ctx.fillStyle = '#181008';
  ctx.font = '20.5px Georgia, "Palatino Linotype", serif';
  const lines = wrapSerifText(ctx, shownText, textMaxW);
  if (lines.length <= 2) {
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], textLeft, boxY + 44 + i * 24);
    }
  } else {
    ctx.font = '17.5px Georgia, "Palatino Linotype", serif';
    const compact = wrapSerifText(ctx, shownText, textMaxW);
    for (let i = 0; i < Math.min(compact.length, 3); i += 1) {
      ctx.fillText(compact[i], textLeft, boxY + 38 + i * 18.5);
    }
  }

  if (!showChoices) {
    const pulse = 0.78 + 0.22 * Math.sin(time * 5.2);
    ctx.fillStyle = `rgba(90, 22, 14, ${pulse})`;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(fullyShown ? 'Click / Space ▸' : 'Skip ▸', boxX + boxW - 14, boxY + boxH - 10);
  }

  // Hand-inked parchment choice ribbons floating cleanly above the dialogue scroll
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
    const baseY = boxY - panelH - 8;

    for (let i = 0; i < count; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const rx = boxX + col * (btnW + gapX);
      const ry = baseY + row * (btnH + gapY);
      const isHover = ctrl.hoveredChoice === i;
      ctrl.choiceRects.push({ x: rx, y: ry, w: btnW, h: btnH });

      ctx.fillStyle = 'rgba(12, 8, 4, 0.56)';
      ctx.beginPath();
      ctx.roundRect(rx + 2, ry + 2.5, btnW, btnH, 6);
      ctx.fill();

      const btnGrad = ctx.createLinearGradient(rx, ry, rx, ry + btnH);
      if (isHover) {
        btnGrad.addColorStop(0, '#fff7dc');
        btnGrad.addColorStop(1, '#ecd08c');
      } else {
        btnGrad.addColorStop(0, '#f4e6c6');
        btnGrad.addColorStop(1, '#dac08d');
      }
      ctx.fillStyle = btnGrad;
      ctx.strokeStyle = isHover ? '#7b2217' : '#1b1109';
      ctx.lineWidth = isHover ? 2.5 : 2.1;
      ctx.beginPath();
      ctx.roundRect(rx, ry, btnW, btnH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7b2217';
      ctx.font = 'bold 14.5px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('◆', rx + 14, ry + btnH / 2 + 0.5);

      ctx.fillStyle = '#191008';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(ctrl.choices[i].label, rx + 34, ry + btnH / 2 + 0.5);
    }
  }
  ctx.restore();
}

export function wrapSerifText(ctx, text, maxWidth) {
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
