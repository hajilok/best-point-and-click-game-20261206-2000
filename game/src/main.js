// SALT & BRASS: The Bell-Diver's Ledger — main entry point, painted asset boot, 2D perspective loop & input.
// 100% offline ES module point-and-click adventure for desktop Chrome.

import { areAssetsReady, loadPaintedAssets } from './assets.js';
import { buildOakhavenRooms, clampToWalkPolygon, getRoomHotspots } from './rooms.js';
import { createProtagonist, renderCharacterSilhouette, updatePerspectiveWalk } from './characters.js';
import {
  createAtmosphereRenderer,
  renderActionPulses,
  renderRoomAtmosphere,
  renderTopBrassCartouche,
} from './atmosphere.js';
import { hitTestHotspots, renderDiegeticHotspotGlints, resolveContextualVerb } from './hotspots.js';
import { createContextCursor, formatCursorVerbFeedback, renderBrassContextCursor, triggerCursorRipple } from './cursor.js';
import { createRelicSatchel, hitTestSatchelSlot, inspectRelicMeta, renderSatchelBar } from './inventory.js';
import { createNpcMemoryLedger, recordPlayerDeed, resolveDialogueTopic } from './npc-memory.js';
import { describeRightClickLook, resolveStoryInteraction } from './puzzles.js';
import {
  advanceOrCompleteDialogue,
  closeDialogue,
  createDialogueState,
  hitTestDialogueChoice,
  openDialogueSequence,
  renderClueLedgerModal,
  renderDialogueFrame,
  renderEndingCard,
  updateDialogueTypewriter,
} from './dialogue.js';
import { createHarborAudioSynth } from './audio.js';

export function bootAdventureEngine() {
  const canvas = document.getElementById('stage');
  const announcer = document.getElementById('announcer');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  const assets = loadPaintedAssets();
  const rooms = buildOakhavenRooms();
  const atmosphere = createAtmosphereRenderer();
  const audio = createHarborAudioSynth();

  const engine = createEngineState(canvas, ctx, announcer, assets, rooms, atmosphere, audio);
  bindMouseAndKeyboard(engine);
  window.__SALT_AND_BRASS__ = engine;

  engine.enterRoom('causeway-pier', 706, 614, -1, true);
  engine.openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
      memoryTag: 'EQUINOX LOW-TIDE · 1894',
      text: 'Seven autumns since Father vanished beneath Oakhaven Causeway. Low tide lends us one hour — read the quay, question Corvus, and wake all three harbor seals.',
    },
  ]);

  assets.promise.then(() => {
    window.__SALT_AND_BRASS_READY__ = true;
  });

  requestAnimationFrame((ts) => runAnimationLoop(engine, ts));
  return engine;
}

export function runAnimationLoop(engine, timestampMs) {
  if (engine.lastTimestamp === 0) engine.lastTimestamp = timestampMs;
  const dt = Math.min(0.05, Math.max(0.001, (timestampMs - engine.lastTimestamp) / 1000));
  engine.lastTimestamp = timestampMs;
  engine.elapsed += dt;
  updateEngineSimulation(engine, dt);
  renderGameFrame(engine, engine.elapsed);
  requestAnimationFrame((nextTs) => runAnimationLoop(engine, nextTs));
}

export function handleRoomTransition(engine, opts) {
  const { roomId, spawnX, spawnY, facing = 1, instant = false } = opts;
  const nextRoom = engine.rooms[roomId];
  if (!nextRoom) return;
  engine.roomId = roomId;
  const rawX = typeof spawnX === 'number' ? spawnX : nextRoom.defaultSpawn.x;
  const rawY = typeof spawnY === 'number' ? spawnY : nextRoom.defaultSpawn.y;
  const clamped = clampToWalkPolygon(nextRoom, rawX, rawY);
  engine.player.x = clamped.x;
  engine.player.y = clamped.y;
  engine.player.targetX = clamped.x;
  engine.player.targetY = clamped.y;
  engine.player.facing = facing;
  engine.player.isWalking = false;
  engine.player.pendingAction = null;
  if (!instant) closeDialogue(engine.dialogue);
  engine.transitionAlpha = instant ? 0 : 1.0;
  engine.audio.setRoomAmbience(roomId);
  announceStatus(engine, `Entered ${nextRoom.title}`);
}

export function bindMouseAndKeyboard(engine) {
  const { canvas } = engine;
  canvas.addEventListener('pointermove', (ev) => {
    const pt = canvasCoords(canvas, ev);
    updatePointerHover(engine, pt.x, pt.y);
  });
  canvas.addEventListener('pointerdown', (ev) => {
    engine.audio.unlock();
    const pt = canvasCoords(canvas, ev);
    updatePointerHover(engine, pt.x, pt.y);
    if (ev.button === 2) handleSecondaryClick(engine, pt.x, pt.y);
    else handlePrimaryClick(engine, pt.x, pt.y);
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
      if (ev.code === 'Escape') engine.dialogue.ending = null;
      return;
    }
    if (engine.dialogue.ledgerOpen) {
      if (ev.code === 'KeyL' || ev.code === 'Escape') {
        engine.dialogue.ledgerOpen = false;
        engine.audio.playInteractionSfx('paper');
        updatePointerHover(engine, engine.cursor.x, engine.cursor.y);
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
      updatePointerHover(engine, engine.cursor.x, engine.cursor.y);
    } else if (ev.code === 'Escape') {
      engine.inventory.selectedId = null;
      updatePointerHover(engine, engine.cursor.x, engine.cursor.y);
    } else if (ev.code.startsWith('Digit')) {
      const idx = Number(ev.code.slice(5)) - 1;
      if (idx >= 0 && idx < engine.inventory.items.length) {
        const id = engine.inventory.items[idx];
        engine.inventory.selectedId = engine.inventory.selectedId === id ? null : id;
        engine.audio.playChoiceChime();
        updatePointerHover(engine, engine.cursor.x, engine.cursor.y);
      }
    }
  });
  window.addEventListener('keyup', (ev) => {
    engine.keysDown.delete(ev.code);
    if (ev.code === 'Space') engine.revealHotspots = false;
  });
}

function createEngineState(canvas, ctx, announcer, assets, rooms, atmosphere, audio) {
  const worldState = {
    sluiceDrained: false,
    lockboxOpened: false,
    bellSealed: false,
    bellRung: false,
    prismFitted: false,
    bearingMark: 1,
    beaconAligned: false,
    chimePipeIndex: 0,
    inventory: ['harbor-key', 'tide-chart'],
  };

  const memory = createNpcMemoryLedger();
  const inventory = createRelicSatchel();
  worldState.inventory = inventory.items;
  const dialogue = createDialogueState();
  const cursor = createContextCursor();
  const player = createProtagonist(706, 614, -1);

  const engine = {
    canvas,
    ctx,
    announcer,
    assets,
    rooms,
    atmosphere,
    audio,
    roomId: 'causeway-pier',
    worldState,
    memory,
    inventory,
    dialogue,
    cursor,
    player,
    pulses: [],
    revealHotspots: false,
    hoveredHotspot: null,
    hoveredSlotIndex: -1,
    hoveredHudId: null,
    keysDown: new Set(),
    transitionAlpha: 0,
    lastClickTime: 0,
    lastClickHotspotId: null,
    lastTimestamp: 0,
    elapsed: 0,

    enterRoom(roomId, spawnX, spawnY, facing, instant) {
      handleRoomTransition(engine, { roomId, spawnX, spawnY, facing, instant });
    },

    openDialogue(entries, choices = [], npcId = null, instant = false) {
      openDialogueSequence(engine.dialogue, { entries, choices, npcId, instant });
      if (entries && entries.length > 0) {
        announceStatus(engine, `${entries[0].speaker}: ${entries[0].text}`);
      }
    },

    addItem(itemId) {
      if (!engine.inventory.items.includes(itemId)) {
        engine.inventory.items.push(itemId);
        engine.worldState.inventory = engine.inventory.items;
      }
    },

    removeItem(itemId) {
      engine.inventory.items = engine.inventory.items.filter((id) => id !== itemId);
      if (engine.inventory.selectedId === itemId) engine.inventory.selectedId = null;
      engine.worldState.inventory = engine.inventory.items;
    },

    setPointerPosition(x, y) {
      updatePointerHover(engine, x, y);
    },

    resetGame() {
      engine.memory = createNpcMemoryLedger();
      engine.worldState = {
        sluiceDrained: false,
        lockboxOpened: false,
        bellSealed: false,
        bellRung: false,
        prismFitted: false,
        bearingMark: 1,
        beaconAligned: false,
        chimePipeIndex: 0,
        inventory: ['harbor-key', 'tide-chart'],
      };
      engine.inventory.items = ['harbor-key', 'tide-chart'];
      engine.worldState.inventory = engine.inventory.items;
      engine.inventory.selectedId = null;
      engine.pulses.length = 0;
      engine.revealHotspots = false;
      engine.hoveredHotspot = null;
      engine.hoveredSlotIndex = -1;
      engine.hoveredHudId = null;
      engine.cursor.selectedItemId = null;
      engine.player.walkPhase = 0;
      engine.player.reachTimer = 0;
      engine.player.stepTimer = 0;
      engine.lastClickHotspotId = null;
      engine.dialogue.ending = null;
      engine.dialogue.endingButtonRects = [];
      engine.dialogue.ledgerOpen = false;
      closeDialogue(engine.dialogue);
      engine.enterRoom('causeway-pier', 706, 614, -1, false);
      engine.openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'EQUINOX LOW-TIDE · 1894',
          text: 'Dusk settles over Oakhaven Causeway once more. Low tide lends us an hour to recover Father’s iron ledger.',
        },
      ]);
    },
  };

  return engine;
}

function updateEngineSimulation(engine, dt) {
  const room = engine.rooms[engine.roomId];

  if (!engine.dialogue.ledgerOpen && !engine.dialogue.ending) {
    let dirX = 0;
    let dirY = 0;
    if (engine.keysDown.has('ArrowLeft') || engine.keysDown.has('KeyA')) dirX -= 1;
    if (engine.keysDown.has('ArrowRight') || engine.keysDown.has('KeyD')) dirX += 1;
    if (engine.keysDown.has('ArrowUp') || engine.keysDown.has('KeyW')) dirY -= 1;
    if (engine.keysDown.has('ArrowDown') || engine.keysDown.has('KeyS')) dirY += 1;
    if (dirX !== 0 || dirY !== 0) {
      engine.player.pendingAction = null;
      const clamped = clampToWalkPolygon(room, engine.player.x + dirX * 44, engine.player.y + dirY * 22);
      engine.player.targetX = clamped.x;
      engine.player.targetY = clamped.y;
    }
  }

  updatePerspectiveWalk(
    engine.player,
    dt,
    room,
    (action) => executeArrivedAction(engine, action),
    () => engine.audio.playFootstep(room.surface),
  );

  const prevChars = Math.floor(engine.dialogue.visibleChars);
  updateDialogueTypewriter(engine.dialogue, dt);
  if (Math.floor(engine.dialogue.visibleChars) > prevChars && Math.floor(engine.dialogue.visibleChars) % 4 === 0) {
    engine.audio.playQuillTick();
  }
  if (engine.cursor.clickRipple > 0) engine.cursor.clickRipple = Math.max(0, engine.cursor.clickRipple - dt * 3.1);
  if (engine.transitionAlpha > 0) engine.transitionAlpha = Math.max(0, engine.transitionAlpha - dt * 3.8);

  for (let i = engine.pulses.length - 1; i >= 0; i -= 1) {
    engine.pulses[i].life -= dt * 1.45;
    if (engine.pulses[i].life <= 0) engine.pulses.splice(i, 1);
  }
}

function renderGameFrame(engine, time) {
  const { ctx, assets, atmosphere, worldState, memory, inventory, dialogue, cursor, player } = engine;
  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, worldState);

  if (!areAssetsReady(assets)) {
    ctx.fillStyle = '#0c121d';
    ctx.fillRect(0, 0, 1280, 800);
    return;
  }

  renderRoomAtmosphere(ctx, assets, room, worldState, time);
  renderDiegeticHotspotGlints(ctx, hotspots, engine.hoveredHotspot, time, engine.revealHotspots);

  // Depth-sort protagonist and room NPCs strictly by foot Y coordinate for 3/4 perspective occlusion
  const actors = [...room.npcs, player].sort((a, b) => a.y - b.y);
  for (let i = 0; i < actors.length; i += 1) {
    renderCharacterSilhouette(ctx, assets, room, actors[i], time);
  }

  renderActionPulses(ctx, engine.pulses);
  renderTopBrassCartouche(
    ctx,
    atmosphere,
    room,
    worldState,
    memory,
    { revealHotspots: engine.revealHotspots, ledgerOpen: dialogue.ledgerOpen, muted: engine.audio.isMuted() },
    engine.hoveredHudId,
  );
  renderDialogueFrame(ctx, assets, dialogue, time);
  renderSatchelBar(ctx, inventory, engine.hoveredSlotIndex, time);

  if (dialogue.ledgerOpen) {
    renderClueLedgerModal(ctx, memory, worldState);
  } else if (dialogue.ending) {
    renderEndingCard(ctx, dialogue);
  }

  if (engine.transitionAlpha > 0.01) {
    ctx.fillStyle = `rgba(8, 12, 20, ${engine.transitionAlpha})`;
    ctx.fillRect(0, 0, 1280, 800);
  }
  renderBrassContextCursor(ctx, cursor, time);
}

function updatePointerHover(engine, x, y) {
  if (engine.dialogue.ledgerOpen) {
    engine.hoveredHudId = null;
    engine.hoveredHotspot = null;
    engine.hoveredSlotIndex = -1;
    engine.dialogue.hoveredChoice = -1;
    formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'walk', verb: '', label: '' }, null);
    return;
  }
  if (engine.dialogue.ending) {
    engine.hoveredHudId = null;
    engine.hoveredHotspot = null;
    engine.hoveredSlotIndex = -1;
    engine.dialogue.hoveredChoice = -1;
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

  engine.hoveredHudId = null;
  for (const btn of engine.atmosphere.hudButtons) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      engine.hoveredHudId = btn.id;
      engine.hoveredHotspot = null;
      engine.hoveredSlotIndex = -1;
      formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'interact', verb: 'CLICK', label: btn.label }, engine.inventory.selectedId);
      return;
    }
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
      formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'interact', verb: action, label: `${action} · ${meta.name}` }, engine.inventory.selectedId);
    } else {
      formatCursorVerbFeedback(engine.cursor, x, y, { mode: 'walk', verb: '', label: '' }, engine.inventory.selectedId);
    }
    return;
  }

  const hit = !engine.dialogue.ledgerOpen && !engine.dialogue.ending && y < 626 ? hitTestHotspots(hotspots, x, y) : null;
  engine.hoveredHotspot = hit;
  const feedback = resolveContextualVerb(hit, engine.inventory.selectedId, engine.worldState);
  formatCursorVerbFeedback(engine.cursor, x, y, feedback, engine.inventory.selectedId);
}

function handlePrimaryClick(engine, x, y) {
  triggerCursorRipple(engine.cursor, x, y);

  if (engine.dialogue.ledgerOpen) {
    engine.dialogue.ledgerOpen = false;
    engine.audio.playInteractionSfx('paper');
    updatePointerHover(engine, x, y);
    return;
  }
  if (engine.dialogue.ending) {
    for (const btn of engine.dialogue.endingButtonRects) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        engine.audio.playChoiceChime();
        if (btn.id === 'replay') engine.resetGame();
        else engine.dialogue.ending = null;
        updatePointerHover(engine, x, y);
        return;
      }
    }
    return;
  }

  for (const btn of engine.atmosphere.hudButtons) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      if (btn.id === 'hotspots') {
        engine.revealHotspots = !engine.revealHotspots;
        engine.audio.playChoiceChime();
      } else if (btn.id === 'ledger') {
        engine.dialogue.ledgerOpen = !engine.dialogue.ledgerOpen;
        engine.audio.playInteractionSfx('paper');
      } else if (btn.id === 'sound') {
        engine.audio.toggleMute();
      }
      return;
    }
  }

  const choiceHit = hitTestDialogueChoice(engine.dialogue, x, y);
  if (choiceHit) {
    handleDialogueChoiceSelection(engine, choiceHit.choice);
    return;
  }
  if (engine.dialogue.active && y >= 626 && y <= 712 && x >= 64 && x <= 1216) {
    advanceOrCompleteDialogue(engine.dialogue);
    return;
  }

  const slotHit = hitTestSatchelSlot(engine.inventory, x, y);
  if (slotHit) {
    if (!slotHit.itemId) {
      engine.inventory.selectedId = null;
      return;
    }
    if (slotHit.itemId === 'tide-chart' && engine.inventory.selectedId === 'tide-chart') {
      engine.dialogue.ledgerOpen = true;
      engine.inventory.selectedId = null;
      engine.audio.playInteractionSfx('paper');
      return;
    }
    engine.inventory.selectedId = engine.inventory.selectedId === slotHit.itemId ? null : slotHit.itemId;
    engine.audio.playChoiceChime();
    updatePointerHover(engine, x, y);
    return;
  }

  if (engine.dialogue.active && engine.dialogue.choices.length === 0) {
    closeDialogue(engine.dialogue);
  }

  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, engine.worldState);
  const hit = y < 626 ? hitTestHotspots(hotspots, x, y) : null;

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

  if (y >= 48 && y < 626) {
    engine.player.pendingAction = null;
    const dest = clampToWalkPolygon(room, x, y);
    engine.player.targetX = dest.x;
    engine.player.targetY = dest.y;
  }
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
    updatePointerHover(engine, x, y);
    return;
  }

  // Right-click any world hotspot for a unique literary observation without walking away
  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, engine.worldState);
  const hit = y < 626 ? hitTestHotspots(hotspots, x, y) : null;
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

function executeArrivedAction(engine, action) {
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
      showEnding: (endingId) => {
        engine.dialogue.ending = endingId;
        closeDialogue(engine.dialogue);
        engine.audio.playInteractionSfx('reveal');
      },
    },
  });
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

function canvasCoords(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 800,
  };
}

function announceStatus(engine, message) {
  if (engine.announcer) engine.announcer.textContent = message;
}

bootAdventureEngine();
