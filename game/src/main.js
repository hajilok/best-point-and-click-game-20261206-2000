// SALT & BRASS: The Bell-Diver's Ledger — main entry point, game loop, and input controller.
// 100% offline ES module point-and-click adventure for desktop Chrome.

import { buildHarborRooms, getRoomHotspots, getWalkablePolygon } from './rooms.js';
import { createProtagonistActor, paintSilhouetteCharacter, updateCharacterWalk } from './characters.js';
import { hitTestHotspots, paintDiegeticHotspots, resolveHotspotVerb } from './hotspots.js';
import { createContextCursor, paintContextCursor, triggerCursorRipple, updateCursorFeedback } from './cursor.js';
import { createInventoryStrip, getItemMeta, hitTestInventorySlot, paintInventoryStrip } from './inventory.js';
import { createNpcMemoryLedger, recordPlayerDeed, resolveNpcTopicReply } from './npc-memory.js';
import { resolveStoryInteraction } from './puzzles.js';
import {
  advanceOrCompleteDialogue,
  closeDialogue,
  createDialogueController,
  hitTestDialogueChoice,
  openDialogueSequence,
  paintDialogueBanner,
  paintEndingOverlay,
  paintLedgerModal,
  updateDialogueTypewriter,
} from './dialogue.js';
import { createHarborFoleySynth } from './audio.js';
import { createGouacheCanvas, paintActionPulses, paintTopHudRibbon } from './painter.js';
import { paintCausewayScene } from './scenes/causeway.js';
import { paintFoundryScene } from './scenes/foundry.js';
import { paintWatchtowerScene } from './scenes/watchtower.js';
import { paintChamberScene } from './scenes/chamber.js';
import { stageCanonicalShot } from './shots.js';

export function bootPointAndClickGame() {
  const canvas = document.getElementById('stage');
  const announcer = document.getElementById('announcer');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  const rooms = buildHarborRooms();
  const painter = createGouacheCanvas();
  const audio = createHarborFoleySynth();

  const engine = createEngineState(canvas, ctx, announcer, rooms, painter, audio);
  bindInputEvents(engine);

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    stageCanonicalShot(shot, engine);
    renderGameFrame(engine, engine.frozenTime);
    window.__SALT_AND_BRASS__ = engine;
    return engine;
  }

  engine.enterRoom('causeway-pier', 462, -1, true);
  engine.openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
      mood: 'determined',
      memoryTag: 'EQUINOX LOW-TIDE · 1894',
      text: 'Seven autumns since Father dove beneath Oakhaven Causeway. Low tide leaves us one hour — inspect the pier, speak with Corvus, and wake the three harbor seals.',
    },
  ]);

  window.__SALT_AND_BRASS__ = engine;
  requestAnimationFrame((ts) => runGameLoop(engine, ts));
  return engine;
}

export function runGameLoop(engine, timestampMs) {
  if (engine.lastTimestamp === 0) engine.lastTimestamp = timestampMs;
  const dt = Math.min(0.05, Math.max(0.001, (timestampMs - engine.lastTimestamp) / 1000));
  engine.lastTimestamp = timestampMs;
  engine.elapsed += dt;
  updateEngineSimulation(engine, dt);
  renderGameFrame(engine, engine.elapsed);
  requestAnimationFrame((nextTs) => runGameLoop(engine, nextTs));
}

export function handleRoomTransition(engine, opts) {
  const { roomId, spawnX, facing = 1, instant = false } = opts;
  const nextRoom = engine.rooms[roomId];
  if (!nextRoom) return;
  engine.roomId = roomId;
  engine.player.x = typeof spawnX === 'number' ? spawnX : nextRoom.defaultSpawnX;
  engine.player.targetX = engine.player.x;
  engine.player.y = nextRoom.walkY;
  engine.player.facing = facing;
  engine.player.isWalking = false;
  engine.player.pendingAction = null;
  if (!instant) closeDialogue(engine.dialogue);
  engine.transitionAlpha = instant ? 0 : 1.0;
  engine.audio.setRoomAmbience(roomId);
  announceStatus(engine, `Entered ${nextRoom.title}`);
}

const ROOM_PAINTERS = {
  'causeway-pier': paintCausewayScene,
  'bell-foundry': paintFoundryScene,
  'lantern-loft': paintWatchtowerScene,
  'sunken-vestibule': paintChamberScene,
};

function createEngineState(canvas, ctx, announcer, rooms, painter, audio) {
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
  const inventory = createInventoryStrip();
  const dialogue = createDialogueController();
  const cursor = createContextCursor();
  const player = createProtagonistActor(462, 572);

  const engine = {
    canvas,
    ctx,
    announcer,
    rooms,
    painter,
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
    frozenTime: 2.4,

    enterRoom(roomId, spawnX, facing, instant) {
      handleRoomTransition(engine, { roomId, spawnX, facing, instant });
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
      engine.dialogue.ending = null;
      engine.dialogue.ledgerOpen = false;
      closeDialogue(engine.dialogue);
      engine.enterRoom('causeway-pier', 462, -1, false);
      engine.openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'determined',
          memoryTag: 'EQUINOX LOW-TIDE · 1894',
          text: 'Dusk settles over Oakhaven Causeway once more. Low tide gives us an hour to uncover Father’s ledger.',
        },
      ]);
    },
  };

  return engine;
}

function updateEngineSimulation(engine, dt) {
  const room = engine.rooms[engine.roomId];
  const bounds = getWalkablePolygon(room);

  if (!engine.dialogue.ledgerOpen && !engine.dialogue.ending) {
    let moveDir = 0;
    if (engine.keysDown.has('ArrowLeft') || engine.keysDown.has('KeyA')) moveDir -= 1;
    if (engine.keysDown.has('ArrowRight') || engine.keysDown.has('KeyD')) moveDir += 1;
    if (moveDir !== 0) {
      engine.player.pendingAction = null;
      engine.player.targetX = Math.max(bounds.minX, Math.min(bounds.maxX, engine.player.x + moveDir * 44));
    }
  }

  updateCharacterWalk(
    engine.player,
    dt,
    bounds,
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
  const { ctx, painter, worldState, memory, inventory, dialogue, cursor, player } = engine;
  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, worldState);

  const paintRoom = ROOM_PAINTERS[room.id] || paintCausewayScene;
  paintRoom(ctx, painter, worldState, time);

  paintDiegeticHotspots(ctx, hotspots, engine.hoveredHotspot, time, engine.revealHotspots);

  const lightSide = room.id === 'bell-foundry' ? -1 : 1;
  for (let i = 0; i < room.npcs.length; i += 1) {
    paintSilhouetteCharacter(ctx, room.npcs[i], time, lightSide);
  }
  paintSilhouetteCharacter(ctx, player, time, lightSide);

  paintActionPulses(ctx, engine.pulses);
  paintTopHudRibbon(
    ctx,
    painter,
    room,
    worldState,
    memory,
    { revealHotspots: engine.revealHotspots, ledgerOpen: dialogue.ledgerOpen, muted: engine.audio.isMuted() },
    engine.hoveredHudId,
  );
  paintDialogueBanner(ctx, dialogue, time);
  paintInventoryStrip(ctx, inventory, engine.hoveredSlotIndex, time);

  if (dialogue.ledgerOpen) {
    paintLedgerModal(ctx, memory, worldState);
  } else if (dialogue.ending) {
    paintEndingOverlay(ctx, dialogue);
  }

  if (engine.transitionAlpha > 0.01) {
    ctx.fillStyle = `rgba(9, 13, 22, ${engine.transitionAlpha})`;
    ctx.fillRect(0, 0, 1280, 800);
  }
  paintContextCursor(ctx, cursor, time);
}

function bindInputEvents(engine) {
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
    if (ev.code === 'KeyH') {
      engine.revealHotspots = !engine.revealHotspots;
      engine.audio.playChoiceChime();
    } else if (ev.code === 'Space') {
      ev.preventDefault();
      if (engine.dialogue.active && engine.dialogue.choices.length === 0) advanceOrCompleteDialogue(engine.dialogue);
      else engine.revealHotspots = true;
    } else if (ev.code === 'Enter') {
      if (engine.dialogue.active) advanceOrCompleteDialogue(engine.dialogue);
    } else if (ev.code === 'KeyL') {
      engine.dialogue.ledgerOpen = !engine.dialogue.ledgerOpen;
      engine.audio.playInteractionSfx('paper');
    } else if (ev.code === 'KeyM') {
      engine.audio.toggleMute();
    } else if (ev.code === 'Escape') {
      engine.dialogue.ledgerOpen = false;
      engine.inventory.selectedId = null;
    } else if (ev.code.startsWith('Digit')) {
      const idx = Number(ev.code.slice(5)) - 1;
      if (idx >= 0 && idx < engine.inventory.items.length) {
        const id = engine.inventory.items[idx];
        engine.inventory.selectedId = engine.inventory.selectedId === id ? null : id;
        engine.audio.playChoiceChime();
      }
    }
  });
  window.addEventListener('keyup', (ev) => {
    engine.keysDown.delete(ev.code);
    if (ev.code === 'Space') engine.revealHotspots = false;
  });
}

function updatePointerHover(engine, x, y) {
  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, engine.worldState);

  engine.hoveredHudId = null;
  for (const btn of engine.painter.hudButtons) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      engine.hoveredHudId = btn.id;
      engine.hoveredHotspot = null;
      engine.hoveredSlotIndex = -1;
      updateCursorFeedback(engine.cursor, x, y, { mode: 'interact', verb: 'CLICK', label: btn.label }, engine.inventory.selectedId);
      return;
    }
  }

  const choiceHit = hitTestDialogueChoice(engine.dialogue, x, y);
  engine.dialogue.hoveredChoice = choiceHit ? choiceHit.index : -1;
  if (choiceHit) {
    engine.hoveredHotspot = null;
    engine.hoveredSlotIndex = -1;
    updateCursorFeedback(engine.cursor, x, y, { mode: 'talk', verb: 'CHOOSE', label: 'CHOOSE REPLY' }, null);
    return;
  }

  const slotHit = hitTestInventorySlot(engine.inventory, x, y);
  engine.hoveredSlotIndex = slotHit ? slotHit.index : -1;
  if (slotHit) {
    engine.hoveredHotspot = null;
    if (slotHit.itemId) {
      const meta = getItemMeta(slotHit.itemId);
      const action = engine.inventory.selectedId === slotHit.itemId ? 'PUT AWAY' : 'SELECT';
      updateCursorFeedback(engine.cursor, x, y, { mode: 'interact', verb: action, label: `${action} · ${meta.name}` }, engine.inventory.selectedId);
    } else {
      updateCursorFeedback(engine.cursor, x, y, { mode: 'walk', verb: '', label: '' }, engine.inventory.selectedId);
    }
    return;
  }

  const hit = !engine.dialogue.ledgerOpen && !engine.dialogue.ending ? hitTestHotspots(hotspots, x, y) : null;
  engine.hoveredHotspot = hit;
  const feedback = resolveHotspotVerb(hit, engine.inventory.selectedId, engine.worldState);
  updateCursorFeedback(engine.cursor, x, y, feedback, engine.inventory.selectedId);
}

function handlePrimaryClick(engine, x, y) {
  triggerCursorRipple(engine.cursor, x, y);

  if (engine.dialogue.ending) {
    for (const btn of engine.dialogue.endingButtonRects) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        engine.audio.playChoiceChime();
        if (btn.id === 'replay') engine.resetGame();
        else engine.dialogue.ending = null;
        return;
      }
    }
    return;
  }
  if (engine.dialogue.ledgerOpen) {
    engine.dialogue.ledgerOpen = false;
    engine.audio.playInteractionSfx('paper');
    return;
  }

  for (const btn of engine.painter.hudButtons) {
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
  if (engine.dialogue.active && y >= 600 && y <= 698 && x >= 76 && x <= 1204) {
    advanceOrCompleteDialogue(engine.dialogue);
    return;
  }

  const slotHit = hitTestInventorySlot(engine.inventory, x, y);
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
  const hit = hitTestHotspots(hotspots, x, y);
  const bounds = getWalkablePolygon(room);

  if (hit) {
    const now = performance.now();
    const isDoubleClick = engine.lastClickHotspotId === hit.id && now - engine.lastClickTime < 360;
    engine.lastClickTime = now;
    engine.lastClickHotspotId = hit.id;
    const action = { hotspot: hit, itemId: engine.inventory.selectedId, facing: hit.facing };
    const destX = Math.max(bounds.minX, Math.min(bounds.maxX, hit.walkX));
    if (isDoubleClick || Math.abs(engine.player.x - destX) < 28) {
      engine.player.x = destX;
      engine.player.targetX = destX;
      engine.player.facing = hit.facing;
      engine.player.isWalking = false;
      engine.player.pendingAction = null;
      engine.player.reachTimer = 0.3;
      executeArrivedAction(engine, action);
    } else {
      engine.player.targetX = destX;
      engine.player.pendingAction = action;
    }
    return;
  }

  if (y >= 64 && y < 602) {
    engine.player.pendingAction = null;
    engine.player.targetX = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  }
}

function handleSecondaryClick(engine, x, y) {
  const slotHit = hitTestInventorySlot(engine.inventory, x, y);
  if (slotHit && slotHit.itemId) {
    const meta = getItemMeta(slotHit.itemId);
    engine.audio.playInteractionSfx('paper');
    engine.openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'thoughtful',
        memoryTag: `EXAMINING · ${meta.name.toUpperCase()}`,
        text: meta.description,
      },
    ]);
    return;
  }
  engine.inventory.selectedId = null;
  updatePointerHover(engine, x, y);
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
      setRoom: (roomId, spawnX, facing) => engine.enterRoom(roomId, spawnX, facing, false),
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
  const reply = resolveNpcTopicReply(engine.dialogue.npcId, choice.id, engine.worldState, engine.memory);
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

bootPointAndClickGame();
