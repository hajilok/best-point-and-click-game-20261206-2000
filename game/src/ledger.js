// Bell-Diver's Ledger manuscript modal and branching ending chronicle cards on aged sea-vellum.

import { wrapSerifText } from './dialogue.js';

export function renderClueLedgerModal(ctx, memory, worldState) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 8, 5, 0.78)';
  ctx.fillRect(0, 0, 1280, 800);

  const px = 176;
  const py = 72;
  const pw = 928;
  const ph = 612;
  const vellum = ctx.createLinearGradient(px, py, px + pw, py + ph);
  vellum.addColorStop(0, '#f5e8c8');
  vellum.addColorStop(0.55, '#e6d0a0');
  vellum.addColorStop(1, '#d1b37c');
  ctx.fillStyle = vellum;
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 10);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(84, 52, 24, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(px + 8, py + 8, pw - 16, ph - 16, 6);
  ctx.stroke();

  ctx.fillStyle = '#6f1f15';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('THE BELL-DIVER’S LEDGER · CLUES & RECALLS', px + 36, py + 48);

  ctx.fillStyle = '#4c341d';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Three Oakhaven Seals unbar Tomas Vane’s Sunken Chamber — Press L or Click anywhere to close', px + 36, py + 72);

  const seals = [
    { label: 'I. Outer Sea-Wheel', done: worldState.sluiceDrained },
    { label: 'II. D-Minor Harbor Bell', done: worldState.bellRung },
    { label: 'III. North Amber Beacon', done: worldState.beaconAligned },
  ];
  for (let i = 0; i < seals.length; i += 1) {
    const sx = px + 36 + i * 290;
    const sy = py + 92;
    ctx.fillStyle = seals[i].done ? 'rgba(30, 74, 71, 0.16)' : 'rgba(72, 46, 22, 0.08)';
    ctx.strokeStyle = seals[i].done ? '#1e4a47' : 'rgba(84, 52, 24, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 274, 36, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = seals[i].done ? '#173e3b' : '#4a311a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`${seals[i].done ? '✓' : '○'}  ${seals[i].label}`, sx + 14, sy + 23);
  }

  let yCursor = py + 158;
  const shownNotes = memory.notes.slice(-5);
  for (let i = 0; i < shownNotes.length; i += 1) {
    const note = shownNotes[i];
    ctx.fillStyle = '#732116';
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText(`◆  ${note.title}`, px + 38, yCursor);
    ctx.fillStyle = '#1b1109';
    ctx.font = '14.5px Georgia, serif';
    const wrapped = wrapSerifText(ctx, note.text, pw - 100);
    for (let j = 0; j < Math.min(wrapped.length, 2); j += 1) {
      ctx.fillText(wrapped[j], px + 56, yCursor + 21 + j * 19);
    }
    yCursor += 68;
  }

  ctx.strokeStyle = 'rgba(84, 52, 24, 0.36)';
  ctx.beginPath();
  ctx.moveTo(px + 36, py + ph - 76);
  ctx.lineTo(px + pw - 36, py + ph - 76);
  ctx.stroke();

  ctx.fillStyle = '#1e4a47';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`✦ DEEDS REMEMBERED BY OAKHAVEN (${memory.deeds.length}):`, px + 38, py + ph - 50);
  const deedLine = memory.deeds.length > 0
    ? memory.deeds.map((d) => d.id.replace(/_/g, ' ')).join('  ·  ')
    : 'None yet — read the Guild decree, speak with Corvus, or throw the sea-wheel.';
  ctx.fillStyle = '#3b2614';
  ctx.font = 'italic 13px Georgia, serif';
  const clippedDeeds = deedLine.length > 114 ? `${deedLine.slice(0, 113).trimEnd()}…` : deedLine;
  ctx.fillText(clippedDeeds, px + 38, py + ph - 26);

  ctx.restore();
}

export function renderEndingChronicleCard(ctx, ctrl) {
  if (!ctrl.ending) return;
  const isBeacon = ctrl.ending === 'beacon';
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 5, 0.8)';
  ctx.fillRect(0, 0, 1280, 800);

  const px = 210;
  const py = 148;
  const pw = 860;
  const ph = 474;
  const vellum = ctx.createLinearGradient(px, py, px, py + ph);
  vellum.addColorStop(0, '#f6e9cc');
  vellum.addColorStop(0.55, '#e6d0a1');
  vellum.addColorStop(1, '#d2b47c');
  ctx.fillStyle = vellum;
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isBeacon ? '#7b2217' : '#1e4a47';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(px + 9, py + 9, pw - 18, ph - 18, 7);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = isBeacon ? '#7b2217' : '#1e4a47';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText(isBeacon ? 'ENDING I · DAWN OF THE HARBOR BELL' : 'ENDING II · MERCY OF THE QUIET CHANNEL', 640, py + 52);

  ctx.fillStyle = '#1b1109';
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText(isBeacon ? 'Corvus’s Name Tolls Across Oakhaven' : 'The Night-Colliers Slip Past Unbroken', 640, py + 100);

  const body = isBeacon
    ? 'You nail page four of Tomas’s manifest beneath the healed bronze bell and pull the rope yourself. Pure D-minor shakes the reef; all three colliers steer clear before dawn. Corvus lays his brass harbor key on the cobbles without a word, and Oakhaven enters winter poor—but no longer bought.'
    : 'You pocket page four of Tomas’s ledger and swing the amber shutter steady over the north channel. All three colliers glide past the reef in silver silence. Oakhaven keeps its winter coal, Orla’s hearth stays lit, and Corvus walks the low-tide pier knowing what debt rests in your satchel.';

  ctx.fillStyle = '#25170c';
  ctx.font = '19.5px Georgia, serif';
  const lines = wrapSerifText(ctx, body, pw - 110);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], 640, py + 162 + i * 31);
  }

  const exploreBtn = { id: 'continue', x: 350, y: py + 372, w: 260, h: 48, label: 'Keep Exploring Oakhaven' };
  const replayBtn = { id: 'replay', x: 670, y: py + 372, w: 260, h: 48, label: 'Play Again From Dusk' };
  ctrl.endingButtonRects = [exploreBtn, replayBtn];

  for (const btn of ctrl.endingButtonRects) {
    const bGrad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
    bGrad.addColorStop(0, '#4a301c');
    bGrad.addColorStop(1, '#26160b');
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#140b05';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#faecc8';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.restore();
}
