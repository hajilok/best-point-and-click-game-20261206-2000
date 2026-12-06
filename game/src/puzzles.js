// Story-driven puzzle and interaction resolver for SALT & BRASS.
// Every solution flows directly from narrative clues, harbor physics, and Tomas Vane's ledger.

import { hasRecordedDeed, recordPlayerDeed, resolveNpcDialogue } from './npc-memory.js';

export function resolveStoryInteraction(ctx) {
  const { worldState, memory, hotspot, selectedItem, callbacks } = ctx;
  const { addItem, removeItem, openDialogue, setRoom, playSfx, triggerPulse, showEnding } = callbacks;

  if (hotspot.kind === 'exit') {
    if (hotspot.id === 'exit-chamber' && !isSunkenChamberUnlocked(memory)) {
      const missing = listRemainingSeals(memory);
      playSfx('denied');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'thoughtful',
          text: `Black tidewater still seals the sunken sea-steps. Father’s chart marks what remains: ${missing.join(', ')}.`,
        },
      ]);
      return;
    }
    playSfx('door');
    setRoom(hotspot.targetRoom, hotspot.spawnX, hotspot.spawnFacing);
    return;
  }

  if (hotspot.kind === 'npc') {
    if (selectedItem) {
      return resolveItemOnNpc(worldState, memory, hotspot, selectedItem, callbacks);
    }
    const dialog = resolveNpcDialogue(hotspot.npcId, worldState, memory);
    openDialogue(dialog.entries, dialog.choices, hotspot.npcId);
    return;
  }

  // Room 1: Low-Tide Causeway interactions
  if (hotspot.id === 'tide-wheel') {
    if (!hasRecordedDeed(memory, 'freed_sluice_gate')) {
      recordPlayerDeed(
        memory,
        'freed_sluice_gate',
        'Outer Sluice Drained',
        'Turned the rusted tide-gate wheel on the west bollard. Sea-water dropped along the causeway and air surged into Orla’s foundry hearth.',
      );
      worldState.sluiceDrained = true;
      playSfx('sluice-wheel');
      triggerPulse(hotspot.cx, hotspot.cy, '#f5ba5c');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'determined',
          memoryTag: 'DEED RECORDED: SLUICE DRAINED',
          text: 'The salt-crusted iron shrieks, then gives way! Water drains from the culvert below, pulling a brisk draft straight toward the Bell-Foundry hearth.',
        },
      ]);
    } else {
      playSfx('sluice-wheel');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'calm',
          text: 'The tide-gate stands locked open. Foam hisses down the stone culvert while the foundry draft draws steady.',
        },
      ]);
    }
    return;
  }

  if (hotspot.id === 'salvage-lockbox') {
    if (hasRecordedDeed(memory, 'opened_salvage_box')) {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'thoughtful',
          text: 'Father’s brass-bound salvage chest rests open. Inside its oiled lining remains his brass stamp: "Mark III — North Shoal — D-Minor."',
        },
      ]);
      return;
    }
    if (selectedItem === 'harbor-key') {
      recordPlayerDeed(
        memory,
        'opened_salvage_box',
        'Amber Signal Prism Recovered',
        'Unlocked Tomas’s salvage chest with his notched harbor key. Inside lay a cut Amber Signal Prism and a note: "Amber over North Shoal, Slack Water at Mark III."',
      );
      worldState.lockboxOpened = true;
      addItem('amber-prism');
      playSfx('lock-open');
      triggerPulse(hotspot.cx, hotspot.cy, '#ffca66');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'warm',
          memoryTag: 'ITEM FOUND: AMBER SIGNAL PRISM',
          text: 'Father’s notched brass key turns smooth as oiled clockwork! Wrapped in waxed sailcloth lies a cut Amber Signal Prism and a note: "Set the watch-tower dial to Mark III."',
        },
      ]);
      return;
    }
    playSfx('denied');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'thoughtful',
        text: 'A salt-scarred brass lockbox stamped with the Vane anchor crest. Its notched keyhole matches my father’s Brass Harbor Key.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'notice-board') {
    const firstRead = !hasRecordedDeed(memory, 'read_harbor_decree');
    recordPlayerDeed(
      memory,
      'read_harbor_decree',
      'Guild Storm-Decree',
      'Posted by the Oakhaven Salvage Guild in 1894: forbids sealing the cracked fog-bell or restoring the north amber lens during autumn equinoxes.',
    );
    playSfx('paper');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'grim',
        memoryTag: firstRead ? 'DEED RECORDED: READ GUILD DECREE' : 'CLUE REVIEWED',
        text: 'A Salvage Guild decree nailed under crimson wax: "By charter of 1894, the harbor fog-bell shall remain unmended and the north amber shutter unlit." Corvus ought to hear about this.',
      },
    ]);
    return;
  }

  // Room 2: Drowned Bell-Foundry interactions
  if (hotspot.id === 'rosin-bowl') {
    if (worldState.inventory.includes('rosin-wax') || hasRecordedDeed(memory, 'sealed_bell_seam')) {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'calm',
          text: 'Golden pine rosin and beeswax simmer softly beside the furnace hearth. I already have all the sealing tallow I need.',
        },
      ]);
      return;
    }
    if (!hasRecordedDeed(memory, 'freed_sluice_gate')) {
      playSfx('denied');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'thoughtful',
          text: 'The rosin and beeswax sit hard as cold amber. Without a strong air draft from the causeway’s outer tide-sluice, the casting hearth burns too low to melt it.',
        },
      ]);
      return;
    }
    addItem('rosin-wax');
    recordPlayerDeed(
      memory,
      'scooped_rosin_wax',
      'Warm Rosin Wax Cake',
      'With the sluice draft roaring through the hearth, the pine-rosin bowl softened into a pliable cake ideal for sealing hairline bronze cracks.',
    );
    playSfx('pickup');
    triggerPulse(hotspot.cx, hotspot.cy, '#f5a847');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'warm',
        memoryTag: 'ITEM FOUND: ROSIN WAX CAKE',
        text: 'The roaring sluice draft warmed the basin right through. I scoop a pliable cake of golden Rosin Wax — enough to bind the bell’s acoustic fissure.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'cracked-bell') {
    if (selectedItem === 'rosin-wax') {
      if (hasRecordedDeed(memory, 'sealed_bell_seam')) {
        openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', mood: 'calm', text: 'The hairline fissure is already sealed tight.' }]);
        return;
      }
      removeItem('rosin-wax');
      worldState.bellSealed = true;
      recordPlayerDeed(
        memory,
        'sealed_bell_seam',
        'Bell Fissure Sealed',
        'Pressed warm rosin tallow along the great bronze bell’s hairline crack; the cooling wax bound the seam tight for true resonance.',
      );
      playSfx('wax-seal');
      triggerPulse(hotspot.cx, hotspot.cy, '#ffcf6e');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'determined',
          memoryTag: 'DEED RECORDED: BELL SEALED',
          text: 'The warm rosin hisses into the hairline crack and sets like amber glass! Now the bronze body is whole — it only needs a pure D-minor strike from Orla’s copper fork.',
        },
      ]);
      return;
    }

    if (selectedItem === 'tuning-fork') {
      if (!hasRecordedDeed(memory, 'sealed_bell_seam')) {
        playSfx('bell-cracked');
        openDialogue([
          {
            speaker: 'TUNER ORLA',
            speakerId: 'orla',
            mood: 'focused',
            text: 'Hear that dull iron rattle? The crack bleeds away the overtone! Seal that hairline seam with warm rosin wax before striking the pitch again.',
          },
        ]);
        return;
      }
      worldState.bellRung = true;
      recordPlayerDeed(
        memory,
        'rang_true_bell',
        'Harbor Bell Rang in D-Minor',
        'Struck the sealed bronze fog-bell with Orla’s copper tuning fork. Its golden D-minor chord shook loose the salt seal beneath the causeway steps.',
      );
      playSfx('bell-true');
      triggerPulse(hotspot.cx, hotspot.cy, '#ffd97d');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'warm',
          memoryTag: 'SEAL BROKEN: BELL RINGS TRUE',
          text: 'A single golden D-minor chord blooms across the vault, vibrating straight through our boots! Deep beneath the causeway, ancient stone latches answer in unison.',
        },
      ]);
      return;
    }

    playSfx(worldState.bellRung ? 'bell-true' : 'bell-cracked');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'thoughtful',
        text: worldState.bellRung
          ? 'The colossal harbor bell still hums with golden D-minor resonance, its repaired seam gleaming like inlaid amber.'
          : worldState.bellSealed
            ? 'The hairline crack is sealed flush with cured rosin wax. Strike it with Orla’s Copper Tuning Fork to wake its D-minor chime.'
            : 'Oakhaven’s colossal bronze fog-bell hangs from iron chains. A glowing hairline crack spoils its resonance — it needs warm rosin wax from the hearth bowl.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'chime-pipes') {
    checkHarmonicBellDeduction({ worldState, memory, playSfx, triggerPulse, hotspot, openDialogue });
    return;
  }

  // Room 3: Watch-Tower Lantern Room interactions
  if (hotspot.id === 'fresnel-lens') {
    if (selectedItem === 'amber-prism') {
      removeItem('amber-prism');
      worldState.prismFitted = true;
      recordPlayerDeed(
        memory,
        'fitted_amber_prism',
        'Amber Prism Fitted in Fresnel Lamp',
        'Locked Tomas’s cut amber signal prism into the north housing of the watch-tower Fresnel lens, restoring its golden beam.',
      );
      playSfx('prism-lock');
      triggerPulse(hotspot.cx, hotspot.cy, '#ffe082');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'warm',
          memoryTag: 'DEED RECORDED: PRISM LOCKED',
          text: 'The cut amber wedge snaps into the brass Fresnel cage! Warm golden shafts flare across the rain-streaked glass — now dial the bearing telegraph to Mark III.',
        },
      ]);
      return;
    }

    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'thoughtful',
        text: worldState.prismFitted
          ? 'The brass Fresnel lens blazes with warm amber light through Tomas’s restored north prism.'
          : 'A towering glass-and-brass Fresnel lens. Its north shutter slot sits conspicuously empty — sized for a cut Amber Signal Prism.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'bearing-console') {
    alignLighthousePrism({ worldState, memory, playSfx, triggerPulse, hotspot, openDialogue });
    return;
  }

  if (hotspot.id === 'captains-desk') {
    const firstLog = !hasRecordedDeed(memory, 'read_fathers_log');
    recordPlayerDeed(
      memory,
      'read_fathers_log',
      "Tomas Vane's Final Logbook",
      'October 1894: "The Salvage Guild darkened the north shutter to wreck the night-fleet. I carried the signed cargo manifests down into the Sunken Diving-Bell."',
    );
    playSfx('paper');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'grim',
        memoryTag: firstLog ? 'DEED RECORDED: FATHER’S LOG' : 'LOGBOOK ENTRY',
        text: 'Father’s hand, inked in haste: "Three bearings in my chart — amber over North Shoal, slack water at Mark III, and the foundry bell answering below. The true manifests rest in the diving-bell."',
      },
    ]);
    return;
  }

  if (hotspot.id === 'signal-window') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'calm',
        text: worldState.beaconAligned
          ? 'Far across the ink-black waves, three lantern-sails of the night-fleet hold steady off the shoal, answering our amber beam.'
          : 'Storm clouds roll low over Oakhaven Bay. Distant riding-lights flicker beyond the outer reef, waiting for the north amber beacon.',
      },
    ]);
    return;
  }

  // Room 4: Sunken Bell-Chamber interactions
  if (hotspot.id === 'diving-bell') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'somber',
        text: 'Father’s brass diving-bell rests dry upon barnacle-silvered steps, bathed in the amber shaft pouring through the ceiling oculus. Its viewport latch was bolted from the outside.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'reliquary-ledger') {
    if (!worldState.inventory.includes('divers-ledger')) {
      addItem('divers-ledger');
      recordPlayerDeed(
        memory,
        'recovered_divers_ledger',
        "The Bell-Diver's Iron Ledger",
        'Recovered Tomas Vane’s waterproof iron-bound shipping ledger from the sunken plinth, listing every Guild official who ordered the 1894 blackout.',
      );
      playSfx('pickup');
      triggerPulse(hotspot.cx, hotspot.cy, '#7ef5e2');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'determined',
          memoryTag: 'ITEM FOUND: BELL-DIVER’S LEDGER',
          text: 'Waterproof iron clasps part cleanly. Every Guild signature from the 1894 blackout is intact inside. Corvus waits beside the diving-bell for my word.',
        },
      ]);
    } else {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          mood: 'thoughtful',
          text: 'The carved plinth stands empty now that Father’s iron-bound ledger rests safe in my satchel. Speak with Harbormaster Corvus to decide Oakhaven’s dawn.',
        },
      ]);
    }
    return;
  }

  if (hotspot.id === 'ending-bell-rope' && showEnding) {
    showEnding('beacon');
  }
}

export function checkHarmonicBellDeduction(ctx) {
  const { worldState, memory, playSfx, triggerPulse, hotspot, openDialogue } = ctx;
  const pitches = [
    { id: 'pipe-a', label: 'Vent I · A-Natural', note: 'Thin and brittle — sea-mist swallows it ten yards off the pier.' },
    { id: 'pipe-c', label: 'Vent II · C-Major', note: 'Bright and brisk, used for noon customs calls — not the tidal vault.' },
    { id: 'pipe-d', label: 'Vent III · D-Minor', note: 'Deep cathedral bronze! The exact third-vent pitch inked in Father’s Tide Chart.' },
  ];
  const index = worldState.chimePipeIndex % pitches.length;
  const pitch = pitches[index];
  worldState.chimePipeIndex = (index + 1) % pitches.length;
  recordPlayerDeed(
    memory,
    'tested_chime_pipes',
    'Harmonic Chime-Pipes',
    'Tested the foundry wall pipes: Vent III (D-Minor) matches the tidal resonance noted in Tomas’s chart.',
  );
  playSfx(pitch.id);
  triggerPulse(hotspot.cx, hotspot.cy, index === 2 ? '#ffe082' : '#7ad2c4');
  openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
      mood: 'focused',
      memoryTag: `ACOUSTIC TEST · ${pitch.label.toUpperCase()}`,
      text: `${pitch.label}: ${pitch.note}`,
    },
  ]);
}

export function alignLighthousePrism(ctx) {
  const { worldState, memory, playSfx, triggerPulse, hotspot, openDialogue } = ctx;
  if (worldState.beaconAligned) {
    playSfx('prism-lock');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'warm',
        memoryTag: 'BEACON LOCKED · MARK III',
        text: 'The brass telegraph stays locked on Mark III — Slack Water. Our amber beam holds steady straight into the Sunken Sea-Steps.',
      },
    ]);
    return;
  }

  const marks = ['Mark I · High Ebb', 'Mark II · Shoal Drift', 'Mark III · Slack Water'];
  worldState.bearingMark = (worldState.bearingMark % 3) + 1;
  const label = marks[worldState.bearingMark - 1];

  if (worldState.bearingMark === 3 && worldState.prismFitted) {
    worldState.beaconAligned = true;
    recordPlayerDeed(
      memory,
      'aligned_harbor_beacon',
      'Beacon Aligned to Mark III',
      'Locked the amber Fresnel beam onto Mark III (Slack Water). A vertical shaft of golden light now strikes straight into the Sunken Sea-Steps.',
    );
    playSfx('reveal');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffd873');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'warm',
        memoryTag: 'SEAL BROKEN: BEACON ALIGNED',
        text: 'The brass telegraph clicks into Mark III — Slack Water! The amber lens swings downward, piercing the sea-fog straight onto the Sunken Sea-Steps below.',
      },
    ]);
    return;
  }

  playSfx('lock-open');
  triggerPulse(hotspot.cx, hotspot.cy, '#d7a85c');
  if (worldState.bearingMark === 3 && !worldState.prismFitted) {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'thoughtful',
        text: `Dial set to ${label} — Father’s exact mark! Yet the beam stays dim until I slot the Amber Signal Prism into the Fresnel lens above.`,
      },
    ]);
  } else {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        mood: 'focused',
        text: `The brass tide-orrery clicks to ${label}. Father’s salt-stained chart points to Mark III — Slack Water.`,
      },
    ]);
  }
}

export function isSunkenChamberUnlocked(memory) {
  return (
    hasRecordedDeed(memory, 'freed_sluice_gate') &&
    hasRecordedDeed(memory, 'rang_true_bell') &&
    hasRecordedDeed(memory, 'aligned_harbor_beacon')
  );
}

function listRemainingSeals(memory) {
  const missing = [];
  if (!hasRecordedDeed(memory, 'freed_sluice_gate')) missing.push('drain the outer tide-sluice');
  if (!hasRecordedDeed(memory, 'rang_true_bell')) missing.push('mend and ring the foundry bell');
  if (!hasRecordedDeed(memory, 'aligned_harbor_beacon')) missing.push('align the amber watch-tower prism to Mark III');
  return missing;
}

function resolveItemOnNpc(worldState, memory, hotspot, selectedItem, callbacks) {
  const { openDialogue, playSfx } = callbacks;
  playSfx('paper');
  if (hotspot.npcId === 'corvus' && selectedItem === 'tide-chart') {
    openDialogue([
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        mood: 'warm',
        memoryTag: 'EXAMINED TIDE CHART',
        text: 'Aye, that’s Tomas’s hand alright — three marks: outer sluice, D-minor bell, and Mark III on the north shutter. Keep that chart close, Maren.',
      },
    ]);
    return;
  }
  if (hotspot.npcId === 'orla' && selectedItem === 'rosin-wax') {
    openDialogue([
      {
        speaker: 'TUNER ORLA',
        speakerId: 'orla',
        mood: 'focused',
        text: 'Still warm and gleaming! Don’t hand it to me — press that rosin cake straight into the hairline crack on the hanging bronze bell.',
      },
    ]);
    return;
  }
  openDialogue([
    {
      speaker: hotspot.npcId === 'orla' ? 'TUNER ORLA' : 'HARBORMASTER CORVUS',
      speakerId: hotspot.npcId === 'orla' ? 'orla' : 'corvus',
      mood: 'thoughtful',
      text: 'Keep that in your satchel, Maren — you’ll want it on the harbor mechanisms, not on an old keeper.',
    },
  ]);
}
