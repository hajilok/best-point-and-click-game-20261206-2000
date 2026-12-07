// Story-driven puzzle resolver, literary right-click examination, and story-clue deductions.
// Every solution flows from harbor physics, inked chart notes, and character testimony—zero moon-logic.

import { hasRecordedDeed, recordPlayerDeed, resolveMemoryReactiveDialogue } from './npc-memory.js';

export function resolveStoryInteraction(ctx) {
  const { worldState, memory, hotspot, selectedItem, callbacks } = ctx;
  const { addItem, openDialogue, setRoom, playSfx, triggerPulse } = callbacks;

  if (hotspot.kind === 'exit') {
    if (hotspot.id === 'exit-chamber' && !evaluateHarborSeals(memory).unlocked) {
      const missing = evaluateHarborSeals(memory).remaining;
      playSfx('denied');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: `Black tidewater still locks the sea-steps. Father’s chart names what remains: ${missing.join(', ')}.`,
        },
      ]);
      return;
    }
    playSfx('door');
    setRoom(hotspot.targetRoom, hotspot.spawnX, hotspot.spawnY, hotspot.spawnFacing);
    return;
  }

  if (selectedItem) {
    solveStoryClueDeduction(ctx);
    return;
  }

  if (hotspot.kind === 'npc') {
    const dialog = resolveMemoryReactiveDialogue(hotspot.npcId, worldState, memory);
    openDialogue(dialog.entries, dialog.choices, hotspot.npcId);
    return;
  }

  if (hotspot.id === 'tide-wheel') {
    if (!hasRecordedDeed(memory, 'freed_sluice_gate')) {
      recordPlayerDeed(
        memory,
        'freed_sluice_gate',
        'Outer Sea-Wheel Freed',
        'Cracked the salt-seized sea-wheel on the west bollard. Culvert water dropped and gale air surged straight into Orla’s casting flue.',
      );
      worldState.sluiceDrained = true;
      playSfx('sluice-wheel');
      triggerPulse(hotspot.cx, hotspot.cy, '#f5ba5c');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'DEED RECORDED: CRACKED SEA-WHEEL',
          text: 'Salt-crusted iron shrieks, then gives! Water drops down the stone culvert, pulling gale wind straight toward Orla’s hearth.',
        },
      ]);
    } else {
      playSfx('sluice-wheel');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: 'The sea-wheel stands pinned open. Foam hisses along the stone arches while Orla’s casting flue draws hard.',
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
          text: 'Tomas’s oak chest sits unlatched, smelling of cedar oil and brine. Stamped inside its lid: "North Shoal · Mark III · D-Minor."',
        },
      ]);
      return;
    }
    playSfx('denied');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: 'Salt-scarred oak strapped in brass, stamped with the Vane diving-bell crest. Its notched ward matches Father’s Brass Harbor Key.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'notice-board') {
    const firstRead = !hasRecordedDeed(memory, 'read_harbor_decree');
    const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
    recordPlayerDeed(
      memory,
      'read_harbor_decree',
      'Guild Storm-Decree',
      '1894 Salvage Guild decree nailed under crimson wax: forbids mending the fog-bell or lighting the north amber shutter.',
    );
    playSfx('paper');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: firstRead ? 'DEED RECORDED: PEELED GUILD WAX' : 'CLUE REVIEWED',
        text: 'A Salvage Guild decree nailed under crimson wax: "By charter of 1894, the fog-bell remains unmended and the north amber shutter unlit."',
      },
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        memoryTag: drained ? 'RECALLS: GUILD WAX & SEA-WHEEL' : 'RECALLS: PEELED GUILD WAX',
        text: drained
          ? 'You’ve already peeled their wax and cracked the sea-wheel, Maren. Step through Orla’s arch while her flue still roars.'
          : 'Saw your nail under the Guild’s wax, Maren. Three winters back they bought every deaf ear here—mine too. Crack the sea-wheel if you mean to wake Orla’s hearth.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'rosin-bowl') {
    if (worldState.inventory.includes('rosin-wax') || hasRecordedDeed(memory, 'sealed_bell_seam')) {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: 'Pine rosin and beeswax shimmer gently in the copper dish. I already hold all the warm tallow the bell’s scar requires.',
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
          text: 'Hard as winter amber. Until the causeway’s sea-wheel feeds wind beneath the stones, Orla’s hearth burns too cold to melt rosin.',
        },
      ]);
      return;
    }
    addItem('rosin-wax');
    recordPlayerDeed(
      memory,
      'scooped_rosin_wax',
      'Warm Pine Rosin',
      'With the sea-wheel draft roaring beneath the floor, the copper basin softened into pliable amber tallow for sealing bronze seams.',
    );
    playSfx('pickup');
    triggerPulse(hotspot.cx, hotspot.cy, '#f5a847');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'RELIC GAINED: WARM ROSIN WAX',
        text: 'The sea-wheel draft melted the basin straight through. I lift a warm cake of pine rosin—pliable enough to bind the bell’s hairline scar.',
      },
      {
        speaker: 'TUNER ORLA',
        speakerId: 'orla',
        memoryTag: 'RECALLS: CRACKED SEA-WHEEL',
        text: 'Felt the bricks shiver when you freed Corvus’s wheel—first wind down my flue since October! Press warm rosin into that scar; bronze forgives a hammer, never a lie.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'cracked-bell') {
    playSfx(worldState.bellRung ? 'bell-true' : 'bell-cracked');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: worldState.bellRung
          ? 'Two tons of cathedral bronze still hum in pure D-minor, its cured scar gleaming like inlaid gold.'
          : worldState.bellSealed
            ? 'The hairline scar set flush with cured pine rosin. Strike it with Orla’s Copper Tuning Fork to wake its D-minor chord.'
            : 'Oakhaven’s fog-bell hangs dead on iron chains. A bright hairline crack splits its cheek—warm rosin wax from the hearth will cure it.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'chime-pipes') {
    checkHarmonicBellDeduction({ worldState, memory, playSfx, triggerPulse, hotspot, openDialogue });
    return;
  }

  if (hotspot.id === 'fresnel-lens') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: worldState.prismFitted
          ? 'The towering brass Fresnel cage pours warm amber fire through Tomas’s restored north prism.'
          : 'Concentric crystal rings spinning blind in the gale. Its north bay stands hollow—cut cleanly for Tomas’s Amber Signal Prism.',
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
      'Tomas Vane’s Watch-Log',
      'October 1894: "Corvus signed the Guild blackout warrant on page four. I took the iron shipping manifest down into my brass diving-bell."',
    );
    playSfx('paper');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: firstLog ? 'DEED RECORDED: TOMAS’S LOG' : 'LOGBOOK ENTRY',
        text: 'Father’s hurried sepia hand: "Amber over North Shoal, slack water at Mark III, foundry bell answering below. Corvus’s name is on page four inside my diving-bell."',
      },
    ]);
    return;
  }

  if (hotspot.id === 'signal-window') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: worldState.beaconAligned
          ? 'Far past the black surf, three colliers hold safe off Oakhaven Shoal, answering our amber beam.'
          : 'Gale rain lashes the curved storm panes. Out past the reef, three pale riding-lights drift blind in the dark.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'diving-bell') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: 'Six hundredweight of riveted brass resting dry beneath the golden oculus. Its viewport clasp was bolted shut from outside.',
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
        'The Bell-Diver’s Iron Ledger',
        'Recovered Tomas Vane’s watertight shipping manifest. Page four bears Harbormaster Corvus’s signature under crimson Guild wax.',
      );
      playSfx('pickup');
      triggerPulse(hotspot.cx, hotspot.cy, '#7ef5e2');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'RELIC GAINED: IRON LEDGER',
          text: 'Watertight clasps part cleanly. Page four is dry as bone—Corvus’s signature sits right beneath the Guild’s crimson wax. He waits across the diving-bell.',
        },
      ]);
    } else {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: 'The carved granite plinth stands bare now that Father’s iron ledger rides in my satchel. Speak with Corvus across the diving-bell.',
        },
      ]);
    }
  }
}

export function solveStoryClueDeduction(ctx) {
  const { worldState, memory, hotspot, selectedItem, callbacks } = ctx;
  const { addItem, removeItem, openDialogue, playSfx, triggerPulse } = callbacks;

  if (hotspot.id === 'salvage-lockbox' && selectedItem === 'harbor-key') {
    if (hasRecordedDeed(memory, 'opened_salvage_box')) {
      openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Tomas’s salvage chest is already unlatched and bare.' }]);
      return;
    }
    recordPlayerDeed(
      memory,
      'opened_salvage_box',
      'Amber Signal Prism Recovered',
      'Unlocked Tomas’s chest with his brass key. Inside lay a cut Amber Signal Prism and a margin scrap: "North Shoal · Mark III."',
    );
    worldState.lockboxOpened = true;
    addItem('amber-prism');
    playSfx('lock-open');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffca66');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'RELIC GAINED: AMBER PRISM',
        text: 'Father’s notched key turns smooth as oiled clockwork! Wrapped in tarred sailcloth lies a cut Amber Signal Prism and a note: "Mark III — Slack Water."',
      },
    ]);
    return;
  }

  if (hotspot.id === 'cracked-bell' && selectedItem === 'rosin-wax') {
    if (hasRecordedDeed(memory, 'sealed_bell_seam')) {
      openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'The hairline scar is already cured flush with amber rosin.' }]);
      return;
    }
    removeItem('rosin-wax');
    worldState.bellSealed = true;
    recordPlayerDeed(
      memory,
      'sealed_bell_seam',
      'Bell Scar Sealed',
      'Pressed warm pine rosin down the great bell’s hairline crack; it cooled flush into an acoustic seal.',
    );
    playSfx('wax-seal');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffcf6e');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'DEED RECORDED: BELL SEALED',
        text: 'Warm rosin hisses down the hairline scar and hardens like amber glass! The bronze throat is whole—strike it with Orla’s copper fork.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'cracked-bell' && selectedItem === 'tuning-fork') {
    if (!hasRecordedDeed(memory, 'sealed_bell_seam')) {
      playSfx('bell-cracked');
      openDialogue([
        {
          speaker: 'TUNER ORLA',
          speakerId: 'orla',
          text: 'Hear that dead iron rattle? The crack bleeds every overtone dry! Cure that seam with warm pine rosin before striking the pitch.',
        },
      ]);
      return;
    }
    worldState.bellRung = true;
    recordPlayerDeed(
      memory,
      'rang_true_bell',
      'Harbor Bell Rang in D-Minor',
      'Struck the cured bronze bell with Orla’s copper fork. Its golden D-minor chord shook loose the sea-gate latches beneath the causeway.',
    );
    playSfx('bell-true');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffd97d');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'SEAL BROKEN: BELL RANG TRUE',
        text: 'One cathedral D-minor chord blooms across the vault and rattles right up our shins! Deep under the causeway, ancient sea-latches answer.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'fresnel-lens' && selectedItem === 'amber-prism') {
    removeItem('amber-prism');
    worldState.prismFitted = true;
    recordPlayerDeed(
      memory,
      'fitted_amber_prism',
      'Amber Prism Fitted',
      'Locked Tomas’s cut amber prism into the north Fresnel shutter, restoring its blazing golden sweep.',
    );
    if (worldState.bearingMark === 3) {
      worldState.beaconAligned = true;
      recordPlayerDeed(
        memory,
        'aligned_harbor_beacon',
        'Beacon Aligned to Mark III',
        'Locked the amber Fresnel beam onto Mark III (Slack Water), piercing the fog straight onto the sunken sea-steps.',
      );
      playSfx('reveal');
      triggerPulse(hotspot.cx, hotspot.cy, '#ffd873');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'SEAL BROKEN: BEACON ALIGNED',
          text: 'The amber wedge locks home against Mark III—Slack Water! A golden shaft plunges straight through storm-mist onto the Sunken Gate.',
        },
      ]);
      return;
    }
    playSfx('prism-lock');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffe082');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'DEED RECORDED: PRISM LOCKED',
        text: 'The cut amber prism snaps into the brass Fresnel cage! Warm golden shafts flare across the storm panes—now dial the telegraph to Mark III.',
      },
    ]);
    return;
  }

  if (hotspot.kind === 'npc') {
    playSfx('paper');
    if (hotspot.npcId === 'corvus' && selectedItem === 'tide-chart') {
      openDialogue([
        {
          speaker: 'HARBORMASTER CORVUS',
          speakerId: 'corvus',
          memoryTag: 'EXAMINED TIDE CHART',
          text: 'Aye, Tomas’s clipped sailor hand: outer sea-wheel, D-minor bell, and Mark III on the north shutter. Don’t let the salt ruin that ink.',
        },
      ]);
      return;
    }
    if (hotspot.npcId === 'orla' && selectedItem === 'rosin-wax') {
      openDialogue([
        {
          speaker: 'TUNER ORLA',
          speakerId: 'orla',
          text: 'Still steaming! Don’t hand it to me—feed that warm pine rosin straight into the hairline scar on the hanging bronze bell.',
        },
      ]);
      return;
    }
    openDialogue([
      {
        speaker: hotspot.npcId === 'orla' ? 'TUNER ORLA' : 'HARBORMASTER CORVUS',
        speakerId: hotspot.npcId === 'orla' ? 'orla' : 'corvus',
        text: 'Keep that dry in your satchel, Maren—Oakhaven’s brass and stone have keener use for it than an old harbor hand.',
      },
    ]);
    return;
  }

  playSfx('denied');
  if (selectedItem === 'harbor-key' && hotspot.id === 'cracked-bell') {
    openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Brass key on split bronze—rings like a dropped sixpence, not a fog-bell. Warm pine rosin heals a crack.' }]);
    return;
  }
  if (selectedItem === 'tide-chart') {
    openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Father’s chart belongs to the eye, not jammed in iron gears. Right-click it in my satchel or press L for the Ledger.' }]);
    return;
  }
  openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
      text: `That won’t answer the ${hotspot.displayName.toLowerCase()}—every seal on Father’s chart yields to one piece of harbor craft.`,
    },
  ]);
}

export function describeRightClickLook(hotspot, worldState) {
  const looks = {
    'tide-wheel': worldState.sluiceDrained
      ? 'Salt-whitened iron spokes pinned wide open. Cool gale wind roars down the culvert beneath our soles.'
      : 'Barnacle-furred iron sluice-wheel feeding the air duct straight beneath Orla’s foundry hearth.',
    'salvage-lockbox': worldState.lockboxOpened
      ? 'Oak staves strapped in sea-green brass, resting unlatched beside the wet pier stones.'
      : 'Tomas’s oak salvage chest, cinched in tarnished brass with the Vane diving-bell crest hammered over its keyhole.',
    'notice-board': 'Guild parchment nailed to wet granite under bruised crimson wax. The clerk’s ink is old and still bitter.',
    'exit-foundry': 'An arched belfry doorway breathing woodsmoke, hot beeswax, and the iron tang of old bronze.',
    'npc-corvus': 'Harbormaster Corvus grips his driftwood cane and brass harbor fob. He never once looks directly at the crimson wax.',
    'exit-chamber': worldState.sluiceDrained && worldState.bellRung && worldState.beaconAligned
      ? 'Barnacle-silvered stairs glowing turquoise under the amber shaft—open at last.'
      : 'Granite sea-steps disappearing into black tidewater until all three harbor seals yield.',
    'exit-pier': 'Copper-tinted dusk mist curls through the open arch back onto the Low-Tide Causeway.',
    'rosin-bowl': worldState.sluiceDrained
      ? 'Hammered copper basin brimming with warm, glowing pine rosin and beeswax.'
      : 'Cold, hard lumps of amber pine rosin sitting dull inside a soot-darkened copper basin.',
    'cracked-bell': worldState.bellRung
      ? 'Two tons of cathedral bronze humming quietly in D-minor, its cured scar inlaid with amber.'
      : 'Tomas Vane’s masterwork fog-bell, hanging mute on iron chains with a bright hairline crack down its cheek.',
    'chime-pipes': 'Three graduated bronze test-pipes bolted into the brick vault—tuned for A-natural, C-major, and D-minor.',
    'npc-orla': 'Tuner Orla holds her hand-forged copper tuning fork steady in soot-stained fingers. She hears flaws in bronze before eyes catch them.',
    'exit-lantern': 'Wrought-iron spiral steps winding upward into the gale-beaten watch-tower cupola.',
    'exit-foundry-down': 'Tight iron stairs dropping back toward the warmth of Orla’s casting fire.',
    'captains-desk': 'Charts pinned under brass calipers beside Tomas’s open harbor watch-log, pages stiff with sea-salt.',
    'fresnel-lens': worldState.prismFitted
      ? 'Concentric crystal rings blazing warm amber through Tomas’s restored north prism.'
      : 'Towering glass-and-brass Fresnel cage turning blind through storm rain with its north prism missing.',
    'bearing-console': 'Ship’s brass telegraph pedestal engraved with three tide bearings: Mark I, Mark II, and Mark III.',
    'signal-window': 'Rain-scored storm glass looking straight across Oakhaven Shoal toward the dark anchorage.',
    'exit-surface': 'Moss-veined stairs climbing back toward the causeway before the equinox tide returns.',
    'reliquary-ledger': 'Wave-carved granite plinth kept miraculously dry by the sunken vault’s air pocket.',
    'diving-bell': 'Six hundredweight of riveted brass and thick quartz glass—the bell that carried Tomas Vane down in ’94.',
    'npc-corvus-climax': 'Corvus stands across Tomas’s diving-bell, knuckles white around his driftwood cane, waiting for your verdict.',
  };
  return looks[hotspot.id] || `Salt, brass, and winter weather cling to the ${hotspot.displayName.toLowerCase()}.`;
}

export function evaluateHarborSeals(memory) {
  const remaining = [];
  if (!hasRecordedDeed(memory, 'freed_sluice_gate')) remaining.push('crack the outer sea-wheel');
  if (!hasRecordedDeed(memory, 'rang_true_bell')) remaining.push('mend and ring the foundry bell');
  if (!hasRecordedDeed(memory, 'aligned_harbor_beacon')) remaining.push('align the north amber prism to Mark III');
  return { unlocked: remaining.length === 0, remaining };
}

export function checkHarmonicBellDeduction(ctx) {
  const { worldState, memory, playSfx, triggerPulse, hotspot, openDialogue } = ctx;
  const pitches = [
    { id: 'pipe-a', label: 'Vent I · A-Natural', note: 'Thin and brittle—autumn fog swallows it ten yards off the quay.' },
    { id: 'pipe-c', label: 'Vent II · C-Major', note: 'Brisk and bright, meant for noon customs calls—never the sea-vault.' },
    { id: 'pipe-d', label: 'Vent III · D-Minor', note: 'Deep cathedral bronze! The exact third-vent pitch inked in Father’s chart.' },
  ];
  const index = worldState.chimePipeIndex % pitches.length;
  const pitch = pitches[index];
  worldState.chimePipeIndex = (index + 1) % pitches.length;
  recordPlayerDeed(
    memory,
    'tested_chime_pipes',
    'Harmonic Chime-Pipes',
    'Sounded the foundry pipes: Vent III (D-Minor) matches the pitch stamped in Tomas’s tide chart.',
  );
  playSfx(pitch.id);
  triggerPulse(hotspot.cx, hotspot.cy, index === 2 ? '#ffe082' : '#7ad2c4');
  openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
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
        memoryTag: 'BEACON LOCKED · MARK III',
        text: 'The brass telegraph stays pinned on Mark III—Slack Water. Warm amber light strikes straight onto the Sunken Gate.',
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
      'Locked the amber Fresnel beam onto Mark III (Slack Water), piercing the fog straight onto the sunken sea-steps.',
    );
    playSfx('reveal');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffd873');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'SEAL BROKEN: BEACON ALIGNED',
        text: 'The brass telegraph clicks into Mark III—Slack Water! Our amber shaft plunges through storm-mist straight onto the Sunken Gate.',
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
        text: `Dial set to ${label}—Father’s exact bearing! Still, the beam stays pale until I slot Tomas’s Amber Signal Prism into the Fresnel lens.`,
      },
    ]);
  } else {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: `The brass tide-telegraph ratchets to ${label}. Father’s salt-stained chart calls for Mark III—Slack Water.`,
      },
    ]);
  }
}
