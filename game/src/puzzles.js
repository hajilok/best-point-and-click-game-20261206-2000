// Story-driven puzzle resolver, literary right-click examination, and context-aware item reactions.
// Zero moon-logic: every action flows from narrative clues, harbor mechanics, and Tomas Vane's chart.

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
          text: `Black tidewater still locks the sea-steps. Father’s chart marks what remains: ${missing.join(', ')}.`,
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

  // Room I: Low-Tide Causeway
  if (hotspot.id === 'tide-wheel') {
    if (!hasRecordedDeed(memory, 'freed_sluice_gate')) {
      recordPlayerDeed(
        memory,
        'freed_sluice_gate',
        'Outer Sluice Drained',
        'Wrestled the rusted tide-wheel free. Culvert water dropped and a roaring wind-draft surged into Orla’s casting hearth.',
      );
      worldState.sluiceDrained = true;
      playSfx('sluice-wheel');
      triggerPulse(hotspot.cx, hotspot.cy, '#f5ba5c');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'DEED RECORDED: SLUICE DRAINED',
          text: 'Salt-crusted iron shrieks, then yields! Water drops down the stone culvert, pulling a brisk wind-draft straight toward Orla’s foundry fire.',
        },
      ]);
    } else {
      playSfx('sluice-wheel');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: 'The tide-wheel stands pinned open. Foam hisses along the stone arches while the foundry flue draws steady.',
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
          text: 'Tomas’s brass-bound chest sits open, smelling of cedar oil and salt. Stamped inside its lid: "North Shoal · Mark III · D-Minor."',
        },
      ]);
      return;
    }
    playSfx('denied');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: 'Salt-scarred oak strapped in brass, stamped with the Vane diving-bell crest. Its notched keyhole matches Father’s Brass Harbor Key.',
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
      '1894 Salvage Guild decree nailed under crimson wax: forbids sealing the cracked fog-bell or restoring the north amber lens.',
    );
    playSfx('paper');
    const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: firstRead ? 'DEED RECORDED: READ GUILD DECREE' : 'CLUE REVIEWED',
        text: 'A Salvage Guild decree under bruised red wax: "By charter of 1894, the fog-bell remains unmended and the north amber shutter unlit."',
      },
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        memoryTag: drained ? 'RECALLS: DECREE & SLUICE' : 'RECALLS: READ GUILD DECREE',
        text: drained
          ? 'You’ve already read their red wax and thrown the outer sluice, Maren. Step through Orla’s arch while the foundry flue still roars.'
          : 'I watched you peel the Guild’s red wax off that decree board, Maren. Seven winters they paid to keep the fog-bell split — bleed the outer sluice if you mean to wake Orla’s fire.',
      },
    ]);
    return;
  }

  // Room II: Drowned Bell-Foundry
  if (hotspot.id === 'rosin-bowl') {
    if (worldState.inventory.includes('rosin-wax') || hasRecordedDeed(memory, 'sealed_bell_seam')) {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: 'Pine rosin and beeswax shimmer gently beside the bricks. I already have all the warm tallow the bell’s fissure requires.',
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
          text: 'Hard as winter amber. Until the causeway’s outer tide-wheel opens the draft culvert, Orla’s furnace won’t burn hot enough to soften rosin.',
        },
      ]);
      return;
    }
    addItem('rosin-wax');
    recordPlayerDeed(
      memory,
      'scooped_rosin_wax',
      'Warm Rosin Wax Cake',
      'With the sluice draft roaring through the hearth, the pine-rosin bowl softened into pliable amber tallow for sealing bronze cracks.',
    );
    playSfx('pickup');
    triggerPulse(hotspot.cx, hotspot.cy, '#f5a847');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'RELIC GAINED: WARM ROSIN WAX',
        text: 'The roaring sluice draft softened the basin right through. I lift a pliable cake of golden Rosin Wax — warm enough to cure the bell’s hairline crack.',
      },
      {
        speaker: 'TUNER ORLA',
        speakerId: 'orla',
        memoryTag: 'RECALLS: FREED OUTER SLUICE',
        text: 'The flue roared the moment you threw Corvus’s sea-wheel — first honest draft since autumn! Press warm rosin into the bell’s crack before bronze forgets its pitch.',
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
          ? 'The great harbor bell still hums with golden D-minor overtones, its repaired fissure gleaming like inlaid honey.'
          : worldState.bellSealed
            ? 'The hairline crack cooled flush with cured rosin. Strike it with Orla’s Copper Tuning Fork to wake its true D-minor chord.'
            : 'Oakhaven’s colossal fog-bell hangs dead on iron chains. A hairline seam splits its throat — warm rosin wax from the hearth will bind it.',
      },
    ]);
    return;
  }

  if (hotspot.id === 'chime-pipes') {
    checkHarmonicBellDeduction({ worldState, memory, playSfx, triggerPulse, hotspot, openDialogue });
    return;
  }

  // Room III: Watch-Tower Lantern Loft
  if (hotspot.id === 'fresnel-lens') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: worldState.prismFitted
          ? 'The towering brass Fresnel lens pours warm amber fire through Tomas’s restored north prism.'
          : 'A cathedral of cut crystal and brass rings. Its north shutter bay gapes empty — sized cleanly for Tomas’s Amber Signal Prism.',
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
      'Tomas Vane’s Final Logbook',
      'October 1894: "The Guild darkened the north shutter to wreck the night-fleet. I hid the signed manifests inside my brass diving-bell."',
    );
    playSfx('paper');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: firstLog ? 'DEED RECORDED: FATHER’S LOG' : 'LOGBOOK ENTRY',
        text: 'Father’s hurried sepia hand: "Amber over North Shoal, slack water at Mark III, and the foundry bell answering below. The true manifests rest in my diving-bell."',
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
          ? 'Far beyond the black surf, three lantern-sails of the night-fleet hold clear of the reef, answering our amber beam.'
          : 'Rain lashes the curved cupola glass. Out past the shoal, three pale riding-lights drift blind in the dark.',
      },
    ]);
    return;
  }

  // Room IV: Sunken Bell-Chamber
  if (hotspot.id === 'diving-bell') {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: 'Father’s brass diving-bell rests dry upon barnacle-silvered granite beneath the amber shaft. Its bronze viewport was bolted from outside.',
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
        'Lifted Tomas Vane’s watertight iron-bound shipping ledger from the sunken plinth, bearing every Guild seal from the 1894 blackout.',
      );
      playSfx('pickup');
      triggerPulse(hotspot.cx, hotspot.cy, '#7ef5e2');
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          memoryTag: 'RELIC GAINED: BELL-DIVER’S LEDGER',
          text: 'Watertight brass clasps yield cleanly. Every Guild signature from the 1894 night-fleet blackout survives dry inside. Corvus waits beside the diving-bell.',
        },
      ]);
    } else {
      openDialogue([
        {
          speaker: 'MAREN VANE',
          speakerId: 'maren',
          text: 'The salt-carved plinth stands bare now that Father’s iron ledger rides safe in my satchel. Speak with Corvus to choose Oakhaven’s dawn.',
        },
      ]);
    }
  }
}

export function solveStoryClueDeduction(ctx) {
  const { worldState, memory, hotspot, selectedItem, callbacks } = ctx;
  const { addItem, removeItem, openDialogue, playSfx, triggerPulse } = callbacks;

  // Exact story-driven solutions
  if (hotspot.id === 'salvage-lockbox' && selectedItem === 'harbor-key') {
    if (hasRecordedDeed(memory, 'opened_salvage_box')) {
      openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Father’s salvage chest is already unlatched and empty.' }]);
      return;
    }
    recordPlayerDeed(
      memory,
      'opened_salvage_box',
      'Amber Signal Prism Recovered',
      'Unlocked Tomas’s chest with his harbor key. Inside lay a cut Amber Signal Prism and a margin note: "North Shoal · Mark III."',
    );
    worldState.lockboxOpened = true;
    addItem('amber-prism');
    playSfx('lock-open');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffca66');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'RELIC GAINED: AMBER SIGNAL PRISM',
        text: 'Father’s notched key turns smooth as oiled clockwork! Wrapped in waxed sailcloth rests a cut Amber Signal Prism and a scrap reading: "Mark III — Slack Water."',
      },
    ]);
    return;
  }

  if (hotspot.id === 'cracked-bell' && selectedItem === 'rosin-wax') {
    if (hasRecordedDeed(memory, 'sealed_bell_seam')) {
      openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'The hairline fissure is already cured flush with amber rosin.' }]);
      return;
    }
    removeItem('rosin-wax');
    worldState.bellSealed = true;
    recordPlayerDeed(
      memory,
      'sealed_bell_seam',
      'Bell Fissure Sealed',
      'Pressed warm pine-rosin tallow down the harbor bell’s hairline crack; it cooled into an acoustic seal.',
    );
    playSfx('wax-seal');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffcf6e');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'DEED RECORDED: BELL SEALED',
        text: 'Warm rosin hisses into the hairline crack and sets like amber glass! The bronze throat is whole again — strike it with Orla’s copper fork.',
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
          text: 'Hear that dull iron rattle? The crack bleeds every overtone dry! Cure that seam with warm rosin wax before you strike the pitch.',
        },
      ]);
      return;
    }
    worldState.bellRung = true;
    recordPlayerDeed(
      memory,
      'rang_true_bell',
      'Harbor Bell Rang in D-Minor',
      'Struck the cured bronze bell with Orla’s copper fork. Its golden D-minor chord shook loose the latches beneath the causeway.',
    );
    playSfx('bell-true');
    triggerPulse(hotspot.cx, hotspot.cy, '#ffd97d');
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        memoryTag: 'SEAL BROKEN: BELL RINGS TRUE',
        text: 'One golden D-minor chord blooms across the vault and rattles right through our boots! Deep beneath the causeway, ancient stone latches answer in unison.',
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
      'Amber Prism Fitted in Fresnel Lamp',
      'Locked Tomas’s cut amber prism into the watch-tower Fresnel housing, turning its pale sweep into blazing golden light.',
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
          text: 'The cut amber prism snaps home against Mark III — Slack Water! A blazing golden shaft plunges straight through the mist onto the Sunken Sea-Steps.',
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
        text: 'The cut amber prism snaps home inside the brass Fresnel cage! Warm golden shafts flare across the rain-streaked glass — now set the telegraph dial to Mark III.',
      },
    ]);
    return;
  }

  // NPC relic show reactions
  if (hotspot.kind === 'npc') {
    playSfx('paper');
    if (hotspot.npcId === 'corvus' && selectedItem === 'tide-chart') {
      openDialogue([
        {
          speaker: 'HARBORMASTER CORVUS',
          speakerId: 'corvus',
          memoryTag: 'EXAMINED TIDE CHART',
          text: 'Aye, Tomas’s tight sailor hand: outer sluice, D-minor bell, and Mark III on the north shutter. Keep that vellum close, Maren.',
        },
      ]);
      return;
    }
    if (hotspot.npcId === 'orla' && selectedItem === 'rosin-wax') {
      openDialogue([
        {
          speaker: 'TUNER ORLA',
          speakerId: 'orla',
          text: 'Still warm and gleaming! Don’t hand it to me — press that rosin tallow straight into the hairline crack on the hanging bell.',
        },
      ]);
      return;
    }
    openDialogue([
      {
        speaker: hotspot.npcId === 'orla' ? 'TUNER ORLA' : 'HARBORMASTER CORVUS',
        speakerId: hotspot.npcId === 'orla' ? 'orla' : 'corvus',
        text: 'Keep that dry in your satchel, Maren — Oakhaven’s brass and stone have better use for it than an old harbor keeper.',
      },
    ]);
    return;
  }

  // Witty story-grounded non-matches (never generic "you can't do that")
  playSfx('denied');
  if (selectedItem === 'harbor-key' && hotspot.id === 'cracked-bell') {
    openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Brass key on split bronze — rings like a dropped sixpence, not a fog-bell. Warm rosin is what heals a crack.' }]);
    return;
  }
  if (selectedItem === 'tide-chart') {
    openDialogue([{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Father’s chart is meant to be read, not stuffed into iron gears. Right-click it in my satchel or press L for the Ledger.' }]);
    return;
  }
  openDialogue([
    {
      speaker: 'MAREN VANE',
      speakerId: 'maren',
      text: `Using that on the ${hotspot.displayName.toLowerCase()} won’t answer Oakhaven’s seals — every lock in Father’s chart fits one honest piece of harbor craft.`,
    },
  ]);
}

export function describeRightClickLook(hotspot, worldState) {
  const looks = {
    'tide-wheel': worldState.sluiceDrained
      ? 'Salt-whitened iron spokes locked wide open. You can feel cool sea-air rushing down the culvert beneath your soles.'
      : 'An iron sluice-wheel furred in barnacles and brine. Its conduit feeds air straight under the Bell-Foundry floor.',
    'salvage-lockbox': worldState.lockboxOpened
      ? 'Oak staves and brass corner-straps, resting unlatched beside the sea-steps.'
      : 'Father’s oak salvage chest, cinched in sea-green brass. The Vane diving-bell emblem is hammered right over the keyhole.',
    'notice-board': 'Guild parchment nailed to wet granite under heavy crimson sealing-wax. The ink is seven years old and still bitter.',
    'exit-foundry': 'An arched belfry doorway breathing woodsmoke, melted beeswax, and the iron scent of old bronze.',
    'npc-corvus': 'Harbormaster Corvus leans into his ash staff, oil-lamp steady in a scarred fist. He never once looks away from the sea-steps.',
    'exit-chamber': worldState.sluiceDrained && worldState.bellRung && worldState.beaconAligned
      ? 'Sea-steps gleaming turquoise under the amber oculus beam — open at last for the first time in seven autumns.'
      : 'Barnacle-slick granite stairs disappearing beneath black harbor water until all three seals yield.',
    'exit-pier': 'Cold twilight mist curls through the arched doorway back to the Low-Tide Causeway.',
    'rosin-bowl': worldState.sluiceDrained
      ? 'A hammered brass cauldron steaming gently with golden pine rosin and beeswax.'
      : 'Hard amber lumps of pine rosin sitting dull inside a cold brass basin.',
    'cracked-bell': worldState.bellRung
      ? 'Two tons of cathedral bronze humming quietly in D-minor, its hairline scar inlaid with cured gold.'
      : 'Tomas Vane’s masterwork fog-bell, hanging silent on oiled chains with a single bright hairline fissure down its cheek.',
    'chime-pipes': 'Three graduated bronze test-pipes bolted into the brick vault — tuned for A-natural, C-major, and cathedral D-minor.',
    'npc-orla': 'Tuner Orla keeps soot on her apron and a copper tuning fork tucked in her belt. She hears cracks in bronze before eyes ever spot them.',
    'exit-lantern': 'Wrought-iron spiral steps winding upward into the wind-beaten watch-tower cupola.',
    'exit-foundry-down': 'Tight iron stairs dropping back toward the warmth of Orla’s casting hearth.',
    'captains-desk': 'Charts weighted down with brass calipers and Tomas’s open harbor logbook, pages buckled by sea-damp.',
    'fresnel-lens': worldState.prismFitted
      ? 'Concentric crystal rings blazing warm amber through Tomas’s restored north wedge.'
      : 'A towering glass-and-brass Fresnel cage turning blind through the storm with its north prism missing.',
    'bearing-console': 'A ship’s brass telegraph pedestal engraved with three tide bearings: Mark I, Mark II, and Mark III.',
    'signal-window': 'Rain-scored storm glass looking straight across Oakhaven Shoal toward the dark anchorage.',
    'exit-surface': 'Moss-veined stairs climbing back toward the causeway air before the equinox tide returns.',
    'reliquary-ledger': 'A wave-carved stone plinth kept miraculously dry by the vault’s air pocket.',
    'diving-bell': 'Six hundredweight of hammered brass and thick quartz viewports — the diving-bell that carried Tomas Vane down in ’94.',
    'npc-corvus-climax': 'Corvus stands hat in hand beside Tomas’s brass bell, waiting to see what kind of dawn you choose for Oakhaven.',
  };
  return looks[hotspot.id] || `Salt, brass, and seven autumns of weather cling to the ${hotspot.displayName.toLowerCase()}.`;
}

export function evaluateHarborSeals(memory) {
  const remaining = [];
  if (!hasRecordedDeed(memory, 'freed_sluice_gate')) remaining.push('bleed the outer tide-sluice');
  if (!hasRecordedDeed(memory, 'rang_true_bell')) remaining.push('mend and ring the foundry bell');
  if (!hasRecordedDeed(memory, 'aligned_harbor_beacon')) remaining.push('align the north amber prism to Mark III');
  return { unlocked: remaining.length === 0, remaining };
}

export function checkHarmonicBellDeduction(ctx) {
  const { worldState, memory, playSfx, triggerPulse, hotspot, openDialogue } = ctx;
  const pitches = [
    { id: 'pipe-a', label: 'Vent I · A-Natural', note: 'Thin and brittle — autumn fog swallows it ten yards off the quay.' },
    { id: 'pipe-c', label: 'Vent II · C-Major', note: 'Brisk and bright, used for noon customs calls — never the sea-vault.' },
    { id: 'pipe-d', label: 'Vent III · D-Minor', note: 'Deep cathedral bronze! The exact third-vent pitch inked in Father’s chart.' },
  ];
  const index = worldState.chimePipeIndex % pitches.length;
  const pitch = pitches[index];
  worldState.chimePipeIndex = (index + 1) % pitches.length;
  recordPlayerDeed(
    memory,
    'tested_chime_pipes',
    'Harmonic Chime-Pipes',
    'Sounded the foundry pipes: Vent III (D-Minor) matches the resonance stamped in Tomas’s tide chart.',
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
        text: 'The brass telegraph stays pinned on Mark III — Slack Water. Warm amber light strikes straight into the Sunken Sea-Steps.',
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
        text: 'The brass telegraph clicks into Mark III — Slack Water! Our amber shaft swings downward, piercing sea-fog straight onto the Sunken Sea-Steps.',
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
        text: `Dial set to ${label} — Father’s exact mark! Still, the beam stays pale until I slot the Amber Signal Prism into the Fresnel lens above.`,
      },
    ]);
  } else {
    openDialogue([
      {
        speaker: 'MAREN VANE',
        speakerId: 'maren',
        text: `The brass tide-telegraph ratchets to ${label}. Father’s salt-stained chart calls for Mark III — Slack Water.`,
      },
    ]);
  }
}
