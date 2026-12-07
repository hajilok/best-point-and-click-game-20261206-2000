// SALT & BRASS: The Bell-Diver's Ledger — main adventure engine boot, animation loop & scene orchestrator.
// 100% offline ES module point-and-click adventure for desktop Chrome.

import { areAssetsReady, loadPaintedAssets } from './assets.js';
import { buildOakhavenRooms, clampToWalkPolygon, getRoomHotspots } from './rooms.js';
import { createProtagonist, renderCharacterSilhouette, updatePerspectiveWalk } from './characters.js';
import {
  createAtmosphereRenderer,
  renderActionPulses,
  renderRoomAtmosphere,
  renderTopChapterScroll,
} from './atmosphere.js';
import { renderDiegeticHotspots } from './hotspots.js';
import { createContextCursor, renderBrassContextCursor } from './cursor.js';
import { createRelicSatchel, renderLeatherSatchelDock } from './inventory.js';
import { createNpcMemoryLedger } from './npc-memory.js';
import {
  closeDialogue,
  createDialogueState,
  openDialogueSequence,
  renderParchmentDialogue,
  updateDialogueTypewriter,
} from './dialogue.js';
import { renderClueLedgerModal, renderEndingChronicleCard } from './ledger.js';
import { bindPointerAndKeyboard, executeArrivedAction, updateHoverFeedback } from './input.js';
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
  bindPointerAndKeyboard(engine);
  window.__SALT_AND_BRASS__ = engine;

  engine.enterRoom('causeway-pier', 678, 598, 1, true);
  engine.openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
      memoryTag: 'EQUINOX SLACK WATER · 1894',
      text: 'One hour before the Atlantic takes back Oakhaven Causeway. Read the Guild decree, question Corvus, and unbar Tomas Vane’s sunken diving-bell.',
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

function createEngineState(canvas, ctx, announcer, assets, rooms, atmosphere, audio) {
  const inventory = createRelicSatchel();
  const worldState = {
    sluiceDrained: false,
    lockboxOpened: false,
    bellSealed: false,
    bellRung: false,
    prismFitted: false,
    bearingMark: 1,
    beaconAligned: false,
    chimePipeIndex: 0,
    inventory: inventory.items,
  };

  const memory = createNpcMemoryLedger();
  const dialogue = createDialogueState();
  const cursor = createContextCursor();
  const player = createProtagonist(678, 598, 1);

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
    hoveredDockId: null,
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
      updateHoverFeedback(engine, x, y);
    },

    resetGame() {
      engine.memory = createNpcMemoryLedger();
      engine.inventory.items = ['harbor-key', 'tide-chart'];
      engine.inventory.selectedId = null;
      engine.worldState = {
        sluiceDrained: false,
        lockboxOpened: false,
        bellSealed: false,
        bellRung: false,
        prismFitted: false,
        bearingMark: 1,
        beaconAligned: false,
        chimePipeIndex: 0,
        inventory: engine.inventory.items,
      };
      engine.pulses.length = 0;
      engine.revealHotspots = false;
      engine.hoveredHotspot = null;
      engine.hoveredSlotIndex = -1;
      engine.hoveredDockId = null;
      engine.cursor.selectedItemId = null;
      engine.player.walkPhase = 0;
      engine.player.reachTimer = 0;
      engine.player.stepTimer = 0;
      engine.lastClickHotspotId = null;
      engine.dialogue.ending = null;
      engine.dialogue.endingButtonRects = [];
      engine.dialogue.ledgerOpen = false;
      closeDialogue(engine.dialogue);
      engine.enterRoom('causeway-pier', 678, 598, 1, false);
      engine.openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'EQUINOX SLACK WATER · 1894',
          text: 'Copper dusk settles over Oakhaven Causeway once more. Slack water lends us one hour to recover Tomas’s iron ledger.',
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
  const { ctx, assets, worldState, memory, inventory, dialogue, cursor, player } = engine;
  const room = engine.rooms[engine.roomId];
  const hotspots = getRoomHotspots(room, worldState);

  if (!areAssetsReady(assets)) {
    ctx.fillStyle = '#0e131b';
    ctx.fillRect(0, 0, 1280, 800);
    return;
  }

  renderRoomAtmosphere(ctx, assets, room, worldState, time);

  // Depth-sort protagonist and room NPCs strictly by foot Y coordinate for 3/4 perspective occlusion
  const actors = [...room.npcs, player].sort((a, b) => a.y - b.y);
  for (let i = 0; i < actors.length; i += 1) {
    renderCharacterSilhouette(ctx, assets, room, actors[i], time);
  }

  // Render crisp diegetic brass medallions / inked parchment pins cleanly above scene geometry
  renderDiegeticHotspots(ctx, hotspots, engine.hoveredHotspot, time, engine.revealHotspots, worldState);
  renderActionPulses(ctx, engine.pulses);
  renderTopChapterScroll(ctx, room, worldState);
  renderParchmentDialogue(ctx, assets, dialogue, time);
  renderLeatherSatchelDock(
    ctx,
    assets,
    inventory,
    memory,
    { revealHotspots: engine.revealHotspots, ledgerOpen: dialogue.ledgerOpen, muted: engine.audio.isMuted() },
    engine.hoveredSlotIndex,
    engine.hoveredDockId,
    time,
  );

  if (dialogue.ledgerOpen) {
    renderClueLedgerModal(ctx, memory, worldState);
  } else if (dialogue.ending) {
    renderEndingChronicleCard(ctx, dialogue);
  }

  if (engine.transitionAlpha > 0.01) {
    ctx.fillStyle = `rgba(12, 9, 6, ${engine.transitionAlpha})`;
    ctx.fillRect(0, 0, 1280, 800);
  }
  renderBrassContextCursor(ctx, assets, cursor, time);
}

function announceStatus(engine, message) {
  if (engine.announcer) engine.announcer.textContent = message;
}

bootAdventureEngine();
