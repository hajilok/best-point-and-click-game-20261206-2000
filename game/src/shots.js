// Deterministic canonical gameplay states for real browser screenshots (?shot=...).
// Every shot drives real engine state, NPC memory, inventory, cursor, and dialogue controllers.

import { recordPlayerDeed, resolveNpcDialogue } from './npc-memory.js';

export function stageCanonicalShot(shotName, engine) {
  const { worldState, memory, inventory, dialogue, cursor } = engine;
  engine.frozenTime = 2.4;

  if (shotName === 'foundry') {
    recordPlayerDeed(memory, 'read_harbor_decree', 'Guild Harbor Decree', 'Guild charter barring bell repairs.');
    recordPlayerDeed(memory, 'freed_sluice_gate', 'Outer Sluice Drained', 'Dropped culvert water and doubled furnace draft.');
    recordPlayerDeed(memory, 'scooped_rosin_wax', 'Warm Rosin Wax Cake', 'Scooped pliable rosin tallow beside the hearth.');
    recordPlayerDeed(memory, 'earned_tuning_fork', "Orla's Copper Tuning Fork", 'Orla entrusted Maren with her D-minor fork.');
    worldState.sluiceDrained = true;
    inventory.items = ['harbor-key', 'tide-chart', 'rosin-wax', 'tuning-fork'];
    worldState.inventory = inventory.items;
    inventory.selectedId = 'rosin-wax';

    engine.enterRoom('bell-foundry', 468, 1, true);
    const dialog = resolveNpcDialogue('orla', worldState, memory);
    engine.openDialogue(dialog.entries, [], 'orla', true);
    engine.setPointerPosition(638, 314);
    cursor.visible = true;
    return true;
  }

  if (shotName === 'lantern') {
    recordPlayerDeed(memory, 'freed_sluice_gate', 'Outer Sluice Drained', 'Outer sluice open.');
    recordPlayerDeed(memory, 'opened_salvage_box', 'Amber Signal Prism Recovered', 'Recovered prism from lockbox.');
    recordPlayerDeed(memory, 'sealed_bell_seam', 'Bell Fissure Sealed', 'Sealed hairline seam with warm rosin.');
    recordPlayerDeed(memory, 'rang_true_bell', 'Harbor Bell Rang in D-Minor', 'Struck D-minor chord.');
    recordPlayerDeed(memory, 'fitted_amber_prism', 'Amber Prism Fitted', 'Locked amber prism into Fresnel cage.');
    recordPlayerDeed(memory, 'aligned_harbor_beacon', 'Beacon Aligned to Mark III', 'Locked beam on Mark III.');
    recordPlayerDeed(memory, 'read_fathers_log', "Tomas Vane's Final Logbook", 'Read Tomas’s October 1894 entry.');
    worldState.sluiceDrained = true;
    worldState.lockboxOpened = true;
    worldState.bellSealed = true;
    worldState.bellRung = true;
    worldState.prismFitted = true;
    worldState.bearingMark = 3;
    worldState.beaconAligned = true;
    inventory.items = ['harbor-key', 'tide-chart', 'tuning-fork'];
    worldState.inventory = inventory.items;
    inventory.selectedId = null;

    engine.enterRoom('lantern-loft', 492, 1, true);
    engine.openDialogue(
      [
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'determined',
          memoryTag: 'DEED RECORDED: FATHER’S LOG',
          text: 'Father’s hand, inked in haste: "Three bearings in my chart — amber over North Shoal, slack water at Mark III, and the foundry bell answering below."',
        },
      ],
      [],
      null,
      true,
    );
    engine.setPointerPosition(840, 474);
    cursor.visible = true;
    return true;
  }

  if (shotName === 'chamber') {
    recordPlayerDeed(memory, 'read_harbor_decree', 'Guild Harbor Decree', 'Read Guild decree.');
    recordPlayerDeed(memory, 'freed_sluice_gate', 'Outer Sluice Drained', 'Outer sluice open.');
    recordPlayerDeed(memory, 'opened_salvage_box', 'Amber Signal Prism Recovered', 'Unlocked salvage box.');
    recordPlayerDeed(memory, 'sealed_bell_seam', 'Bell Fissure Sealed', 'Sealed bell.');
    recordPlayerDeed(memory, 'rang_true_bell', 'Harbor Bell Rang in D-Minor', 'Bell rang in D-minor.');
    recordPlayerDeed(memory, 'fitted_amber_prism', 'Amber Prism Fitted', 'Prism locked.');
    recordPlayerDeed(memory, 'aligned_harbor_beacon', 'Beacon Aligned to Mark III', 'Beacon aligned.');
    recordPlayerDeed(memory, 'read_fathers_log', "Tomas Vane's Final Logbook", 'Read Tomas’s final log.');
    recordPlayerDeed(memory, 'recovered_divers_ledger', "The Bell-Diver's Iron Ledger", 'Recovered iron-bound manifest.');
    worldState.sluiceDrained = true;
    worldState.lockboxOpened = true;
    worldState.bellSealed = true;
    worldState.bellRung = true;
    worldState.prismFitted = true;
    worldState.bearingMark = 3;
    worldState.beaconAligned = true;
    inventory.items = ['harbor-key', 'tide-chart', 'tuning-fork', 'divers-ledger'];
    worldState.inventory = inventory.items;
    inventory.selectedId = null;

    engine.enterRoom('sunken-vestibule', 460, 1, true);
    const climax = resolveNpcDialogue('corvus-climax', worldState, memory);
    engine.openDialogue(climax.entries, climax.choices, 'corvus-climax', true);
    dialogue.hoveredChoice = 0;
    engine.setPointerPosition(650, 368);
    cursor.visible = true;
    return true;
  }

  // Hero cover shot: 'causeway' (1-causeway.jpg)
  // Maren faces LEFT directly toward the Salvage Lockbox she inspects; tooltip floats cleanly above without clipping!
  recordPlayerDeed(
    memory,
    'read_harbor_decree',
    'Guild Harbor Decree',
    'Posted by the Oakhaven Salvage Guild in 1894: forbids sealing the cracked fog-bell or restoring the north amber lens.',
  );
  inventory.items = ['harbor-key', 'tide-chart'];
  worldState.inventory = inventory.items;
  inventory.selectedId = null;
  engine.enterRoom('causeway-pier', 462, -1, true);
  const corvusDialog = resolveNpcDialogue('corvus', worldState, memory);
  engine.openDialogue(corvusDialog.entries, [], 'corvus', true);
  engine.setPointerPosition(342, 522);
  cursor.visible = true;
  return true;
}
