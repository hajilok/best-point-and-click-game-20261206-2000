// Responsive pointer, keyboard, instant double-click walk-or-use, and modal-safe input controller.

import { clampToWalkPolygon, getRoomHotspots } from './rooms.js';
import { hitTestHotspots, resolveContextualVerb } from './hotspots.js';
import { formatCursorVerbFeedback, triggerCursorRipple } from './cursor.js';
import { hitTestDockButton, hitTestSatchelSlot, inspectRelicMeta } from './inventory.js';
import { recordPlayerDeed, resolveDialogueTopic } from './npc-memory.js';
import { describeRightClickLook, resolveStoryInteraction } from './puzzles.js';
import { advanceOrCompleteDialogue, closeDialogue, hitTestDialogueChoice } from './dialogue.js';

export function bindPointerAndKeyboard(engine) {
  const { canvas } = engine;
  canvas.addEventListener('pointermove', (ev) => {
    const pt = canvasCoords(canvas, ev);
    updateHoverFeedback(engine, pt.x, pt.y);
  });
  canvas.addEventListener('pointerdown', (ev) => {
    engine.audio.unlock();
    const pt = canvasCoords(canvas, ev);
    updateHoverFeedback(engine, pt.x, pt.y);
    if (ev.button === 2) handleSecondaryClick(engine, pt.x, pt.y);
    else dispatchImmediateWalkOrUse(engine, pt.x, pt.y);
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    engine.audio.unlock();
    engine.keysDown.add(ev.code);
    if (ev.code === 'KeyM') {
      engine.audio.toggleMute();
      return;
    }
    if (engine.dialogue.ending) {
      if (ev.code === 'Escape') {
        engine.dialogue.ending = null;
        updateHoverFeedback(engine, engine.cursor.x, engine.cursor.y);
      }
      return;
    }
    if (engine.dialogue.ledgerOpen) {
      if (ev.code === 'KeyL' || ev.code === 'Escape') {
        engine.dialogue.ledgerOpen = false;
        engine.audio.playInteractionSfx('paper');
        updateHoverFeedback(engine, engine.cursor.x, engine.cursor.y);
      }
      return;
    }
    if (ev.code === 'KeyH') {
      engine.revealHotspots = !engine.revealHotspots;
      engine.audio.playChoiceChime();
    } else if (ev.code === 'Space') {
      ev.preventDefault();
      if (engine.dialogue.active) advanceOrCompleteDialogue(engine.dialogue);
      else engine.revealHotspots = true;
    } else if (ev.code === 'Enter') {
      if (engine.dialogue.active) advanceOrCompleteDialogue(engine.dialogue);
    } else if (ev.code === 'KeyL') {
      engine.dialogue.ledgerOpen = true;
      engine.audio.playInteractionSfx('paper');
      updateHoverFeedback(engine, engine.cursor.x, engine.cursor.y);
    } else if (ev.code === 'Escape') {
      engine.inventory.selectedId = null;
      updateHoverFeedback(engine, engine.cursor.x, engine.cursor.y);
    } else if (ev.code.startsWith('Digit')) {
      const idx = Number(ev.code.slice(5)) - 1;
      if (idx >= 0 && idx < engine.inventory.items.length) {
        const id = engine.inventory.items[idx];
        engine.inventory.selectedId = engine.inventory.selectedId === id ? null : id;
        engine.audio.playChoiceChime();
        updateHoverFeedback(engine, engine.cursor.x, engine.cursor.y);
      }
    }
  });
  window.addEventListener('keyup', (ev) => {
    engine.keysDown.delete(ev.code);
    if (ev.code === 'Space') engine.revealHotspots = false;
  });
}

export function dispatchImmediateWalkOrUse(engine, x, y) {
  triggerCursorRipple(engine.cursor, x, y);

  if (engine.dialogue.ledgerOpen) {
    engine.dialogue.ledgerOpen = false;
    engine.audio.playInteractionSfx('paper');
    updateHoverFeedback(engine, x, y);
    return;
  }
  if (engine.dialogue.ending) {
    for (const btn of engine.dialogue.endingButtonRects) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        engine.audio.playChoiceChime();
        if (btn.id === 'replay') engine.resetGame();
        else engine.dialogue.ending = null;
        updateHoverFeedback(engine, x, y);
        return;
      }
    }
    return;
  }

  const dockHit = hitTestDockButton(engine.inventory, x, y);
  if (dockHit) {
    if (dockHit.id === 'hotspots') {
      engine.revealHotspots = !engine.revealHotspots;
      engine.audio.playChoiceChime();
    } else if (dockHit.id === 'ledger') {
      engine.dialogue.ledgerOpen = !engine.dialogue.ledgerOpen;
      engine.audio.playInteractionSfx('paper');
    } else if (dockHit.id === 'sound') {
      engine.audio.toggleMute();
    }
    updateHoverFeedback(engine, x, y);
    return;
  }

  const choiceHit = hitTestDialogueChoice(engine.dialogue, x, y);
  if (choiceHit) {
    handleDialogueChoiceSelection(engine, choiceHit.choice);
    return;
  }
  if (engine.dialogue.active && y >= 632 && y <= 714 && x >= 32 && x <= 1248) {
    advanceOrCompleteDialogue(engine.dialogue);
    return;
  }

  const slotHit = hitTestSatchelSlot(engine.inventory, x, y);
  if (slotHit) {
    if (!slotHit.itemId) {
      engine.inventory.selectedId = null;
      updateHoverFeedback(engine, x, y);
      return;
    }
    if (slotHit.itemId === 'tide-chart' && engine.inventory.selectedId === 'tide-chart') {
      engine.dialogue.ledgerOpen = true;
      engine.inventory.selectedId = null;
      engine.audio.playInteractionSfx('paper');
      updateHoverFeedback(engine, x, y);
      return;
    }
    engine.inventory.selectedId = engine.inventory.selectedId === slotHit.itemId ? null : slotHit.itemId;
    engine.audio.playChoiceChime();
    updateHoverFeedback(engine, x, y);
    return;
  }

  if (engine.dialogue.active && engine.dialogue.choices.length === 0) {
    closeDialogue(engine.dialogue);
  }

  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, engine.worldState);
  const hit = y < 632 ? hitTestHotspots(hotspots, x, y) : null;

  if (hit) {
    const now = performance.now();
    const isDoubleClick = engine.lastClickHotspotId === hit.id && now - engine.lastClickTime < 360;
    engine.lastClickTime = now;
    engine.lastClickHotspotId = hit.id;
    const action = { hotspot: hit, itemId: engine.inventory.selectedId, facing: hit.facing };
    const dest = clampToWalkPolygon(room, hit.walkX, hit.walkY);
    if (isDoubleClick || Math.hypot(engine.player.x - dest.x, engine.player.y - dest.y) < 34) {
      engine.player.x = dest.x;
      engine.player.y = dest.y;
      engine.player.targetX = dest.x;
      engine.player.targetY = dest.y;
      engine.player.facing = hit.facing;
      engine.player.isWalking = false;
      engine.player.pendingAction = null;
      engine.player.reachTimer = 0.3;
      executeArrivedAction(engine, action);
    } else {
      engine.player.targetX = dest.x;
      engine.player.targetY = dest.y;
      engine.player.pendingAction = action;
    }
    return;
  }

  if (y >= 48 && y < 632) {
    engine.player.pendingAction = null;
    const dest = clampToWalkPolygon(room, x, y);
    engine.player.targetX = dest.x;
    engine.player.targetY = dest.y;
  }
}

export function updateHoverFeedback(engine, x, y) {
  if (engine.dialogue.ledgerOpen) {
    clearHoverState(engine);
    formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'walk', verb: '', label: '' }, null);
    return;
  }
  if (engine.dialogue.ending) {
    clearHoverState(engine);
    for (const btn of engine.dialogue.endingButtonRects) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'interact', verb: 'CLICK', label: btn.label }, null);
        return;
      }
    }
    formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'walk', verb: '', label: '' }, null);
    return;
  }

  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, engine.worldState);

  const dockHit = hitTestDockButton(engine.inventory, x, y);
  engine.hoveredDockId = dockHit ? dockHit.id : null;
  if (dockHit) {
    engine.hoveredHotspot = null;
    engine.hoveredSlotIndex = -1;
    engine.dialogue.hoveredChoice = -1;
    formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'interact', verb: 'CLICK', label: dockHit.label }, engine.inventory.selectedId);
    return;
  }

  const choiceHit = hitTestDialogueChoice(engine.dialogue, x, y);
  engine.dialogue.hoveredChoice = choiceHit ? choiceHit.index : -1;
  if (choiceHit) {
    engine.hoveredHotspot = null;
    engine.hoveredSlotIndex = -1;
    formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'talk', verb: 'CHOOSE', label: 'CHOOSE REPLY' }, null);
    return;
  }

  const slotHit = hitTestSatchelSlot(engine.inventory, x, y);
  engine.hoveredSlotIndex = slotHit ? slotHit.index : -1;
  if (slotHit) {
    engine.hoveredHotspot = null;
    if (slotHit.itemId) {
      const meta = inspectRelicMeta(slotHit.itemId);
      const action = engine.inventory.selectedId === slotHit.itemId ? 'STOW' : 'HOLD';
      formatCursorVerbFeedback(
        engine.cursor,
        x,
        y,
        { mode: 'interact', verb: action, label: `${action} · ${meta.name}`, subLabel: 'R-Click: Examine Relic' },
        engine.inventory.selectedId,
      );
    } else {
      formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'walk', verb: '', label: '' }, engine.inventory.selectedId);
    }
    return;
  }

  const hit = y < 632 ? hitTestHotspots(hotspots, x, y) : null;
  engine.hoveredHotspot = hit;
  const feedback = resolveContextualVerb(hit, engine.inventory.selectedId, engine.worldState);
  formatCursorVerbFeedback(engine.cursor, x, y, feedback, engine.inventory.selectedId);
}

export function executeArrivedAction(engine, action) {
  const selectedItem = action.itemId;
  engine.inventory.selectedId = null;
  resolveStoryInteraction({
    worldState: engine.worldState,
    memory: engine.memory,
    hotspot: action.hotspot,
    selectedItem,
    callbacks: {
      addItem: (id) => engine.addItem(id),
      removeItem: (id) => engine.removeItem(id),
      openDialogue: (entries, choices, npcId) => engine.openDialogue(entries, choices, npcId),
      setRoom: (roomId, spawnX, spawnY, facing) => engine.enterRoom(roomId, spawnX, spawnY, facing, false),
      playSfx: (kind) => engine.audio.playInteractionSfx(kind),
      triggerPulse: (px, py, color) => engine.pulses.push({ x: px, y: py, color, life: 1.0 }),
    },
  });
}

function handleSecondaryClick(engine, x, y) {
  if (engine.dialogue.ending || engine.dialogue.ledgerOpen) return;
  const slotHit = hitTestSatchelSlot(engine.inventory, x, y);
  if (slotHit && slotHit.itemId) {
    const meta = inspectRelicMeta(slotHit.itemId);
    engine.audio.playInteractionSfx('paper');
    engine.openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: `EXAMINING · ${meta.name.toUpperCase()}`,
        text: meta.description,
      },
    ]);
    return;
  }

  if (engine.inventory.selectedId) {
    engine.inventory.selectedId = null;
    updateHoverFeedback(engine, x, y);
    return;
  }

  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, engine.worldState);
  const hit = y < 632 ? hitTestHotspots(hotspots, x, y) : null;
  if (hit) {
    engine.audio.playInteractionSfx('paper');
    engine.openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: `LOOKING AT · ${hit.displayName.toUpperCase()}`,
        text: describeRightClickLook(hit, engine.worldState),
      },
    ]);
  }
}

function handleDialogueChoiceSelection(engine, choice) {
  engine.audio.playChoiceChime();
  if (choice.id === 'close') {
    closeDialogue(engine.dialogue);
    return;
  }
  if (choice.id === 'ending-beacon' || choice.id === 'ending-quiet') {
    closeDialogue(engine.dialogue);
    engine.dialogue.ending = choice.id === 'ending-beacon' ? 'beacon' : 'quiet';
    engine.audio.playInteractionSfx('bell-true');
    return;
  }
  const reply = resolveDialogueTopic(engine.dialogue.npcId, choice.id, engine.worldState, engine.memory);
  if (reply.grantItem) {
    engine.addItem(reply.grantItem);
    engine.audio.playInteractionSfx('pickup');
  }
  if (reply.grantDeed) {
    recordPlayerDeed(engine.memory, reply.grantDeed.id, reply.grantDeed.title, reply.grantDeed.text);
  }
  engine.openDialogue(reply.entries, reply.choices, engine.dialogue.npcId);
}

function clearHoverState(engine) {
  engine.hoveredDockId = null;
  engine.hoveredHotspot = null;
  engine.hoveredSlotIndex = -1;
  engine.dialogue.hoveredChoice = -1;
}

function canvasCoords(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 800,
  };
}
