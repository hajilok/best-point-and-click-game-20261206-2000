// Dynamic NPC memory ledger and literary story-reactive dialogue engine for SALT & BRASS.
// Tracks every player deed across rooms and weaves vivid callbacks into character speech & choices.

export function createNpcMemoryLedger() {
  return {
    deeds: [],
    deedSet: new Set(),
    metNpcs: new Set(),
    askedTopics: new Set(),
    notes: [
      {
        id: 'intro-tide',
        title: 'Equinox Low-Tide',
        text: 'For one hour the sea surrenders Oakhaven’s causeway. Seven autumns ago, my father Tomas Vane vanished into the Sunken Bell-Chamber below.',
      },
      {
        id: 'chart-bearings',
        title: 'Father’s Tide Chart',
        text: 'Three restoration marks inked along the damp margin: bleed the outer sluice, mend the foundry bell to D-minor, and set amber glass to Mark III.',
      },
    ],
  };
}

export function recordPlayerDeed(memory, deedId, ledgerTitle, ledgerText) {
  if (!memory.deedSet.has(deedId)) {
    memory.deedSet.add(deedId);
    memory.deeds.push({ id: deedId, order: memory.deeds.length + 1 });
  }
  if (ledgerTitle && ledgerText && !memory.notes.some((n) => n.id === deedId)) {
    memory.notes.push({ id: deedId, title: ledgerTitle, text: ledgerText });
  }
  return memory.deeds.length;
}

export function hasRecordedDeed(memory, deedId) {
  return memory.deedSet.has(deedId);
}

export function resolveMemoryReactiveDialogue(npcId, worldState, memory) {
  memory.metNpcs.add(npcId);
  if (npcId === 'corvus') {
    return buildCorvusGreeting(worldState, memory);
  }
  if (npcId === 'orla') {
    return buildOrlaGreeting(worldState, memory);
  }
  if (npcId === 'corvus-climax') {
    return buildClimaxConfrontation(worldState, memory);
  }
  return {
    entries: [{ speaker: 'MAREN VANE', speakerId: 'maren', text: 'Only salt wind and the gull’s thin cry answer back.' }],
    choices: [],
  };
}

export function resolveDialogueTopic(npcId, topicId, worldState, memory) {
  memory.askedTopics.add(`${npcId}:${topicId}`);

  if (npcId === 'corvus') {
    if (topicId === 'guild-decree') {
      const sawNotice = hasRecordedDeed(memory, 'read_harbor_decree');
      return {
        entries: [
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            memoryTag: sawNotice ? 'RECALLS: READ GUILD DECREE' : '1894 CHARTER',
            text: sawNotice
              ? 'You read their fine hand on the stone yourself, Maren. Three winters of cheap coal bought every signature on that wax — all to keep the fog-bell mute.'
              : 'Read the red-waxed parchment nailed beside the foundry arch. The Salvage Guild outlawed mending the bell the same week your father vanished.',
          },
          {
            speaker: 'MAREN VANE',
            speakerId: 'maren',
            text: 'A silent bell turns autumn fog into a butcher’s bill — and every hull that splits on Oakhaven shoal pays the Guild in timber and bronze.',
          },
        ],
        choices: buildCorvusChoices(worldState, memory),
      };
    }

    if (topicId === 'father-dive') {
      const openedBox = hasRecordedDeed(memory, 'opened_salvage_box');
      return {
        entries: [
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            memoryTag: openedBox ? 'RECALLS: OPENED LOCKBOX' : 'TOMAS VANE',
            text: openedBox
              ? 'Watching you lift that honey-amber prism out of Tomas’s chest brought back the smell of storm-lamp oil. He took the true manifest down in the brass bell.'
              : 'Tomas Vane walked down those sea-steps with a notched brass key and a leather-bound manifest. Try his salvage lockbox by the quay if you still wear his key.',
          },
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            text: 'Three oaths open his vault, he swore: drain the outer sluice, let the great bell sing D-minor, and aim amber glass onto Mark III.',
          },
        ],
        choices: buildCorvusChoices(worldState, memory),
      };
    }

    if (topicId === 'sluice-and-foundry') {
      const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
      const rung = hasRecordedDeed(memory, 'rang_true_bell');
      return {
        entries: [
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            memoryTag: rung ? 'RECALLS: BELL RANG TRUE' : drained ? 'RECALLS: FREED OUTER SLUICE' : 'HARBOR SLUICE',
            text: rung
              ? 'Mercy above, that D-minor chord rattled the salt right off my lantern glass! Orla swore only a Vane could coax honest bronze out of that vault.'
              : drained
                ? 'Since you wrestled the west tide-wheel free, wind is howling under the quay straight into Orla’s casting fire. Her rosin basin will be soft as honey.'
                : 'That rusted tide-wheel on the west bollard feeds the foundry’s draft tunnel. Bleed it first, or Orla’s fire won’t melt a thimble of rosin.',
          },
        ],
        choices: buildCorvusChoices(worldState, memory),
      };
    }
  }

  if (npcId === 'orla') {
    if (topicId === 'ask-tuning-fork') {
      const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
      const sealed = hasRecordedDeed(memory, 'sealed_bell_seam');
      return {
        entries: [
          {
            speaker: 'TUNER ORLA',
            speakerId: 'orla',
            memoryTag: drained ? 'RECALLS: SLUICE DRAFT DOUBLED' : 'FOUNDRY CRAFT',
            text: sealed
              ? 'Clean hand with the rosin tallow — the fissure cooled flush as river ice. Take my copper fork and wake the bell before the tide turns.'
              : drained
                ? 'With Corvus’s sluice bleeding air beneath us, the rosin bowl is soft enough to work. Take my copper fork too — Tomas himself tempered its tines.'
                : 'Take my copper fork, Maren — your father forged it for true D-minor. Just cure that hairline crack with warm rosin before you strike a note.',
          },
        ],
        grantItem: 'tuning-fork',
        grantDeed: {
          id: 'earned_tuning_fork',
          title: 'Orla’s Copper Tuning Fork',
          text: 'Tuner Orla placed her resonant copper fork in my hand — forged by Tomas Vane for Oakhaven’s D-minor harbor pitch.',
        },
        choices: buildOrlaChoices({ ...worldState, inventory: [...worldState.inventory, 'tuning-fork'] }, memory),
      };
    }

    if (topicId === 'ask-bell-pitch') {
      const testedPipes = hasRecordedDeed(memory, 'tested_chime_pipes');
      return {
        entries: [
          {
            speaker: 'TUNER ORLA',
            speakerId: 'orla',
            memoryTag: testedPipes ? 'RECALLS: TESTED CHIME PIPES' : 'HARMONIC PITCH',
            text: testedPipes
              ? 'You already sounded the three bronze pipes along the north wall, didn’t you? Then you felt the third vent hum D-minor right in your ribs.'
              : 'Try the three bronze chime-pipes against the brickwork. Oakhaven’s sunken latches ignore customs calls — only Vent III, D-minor, wakes the stone.',
          },
        ],
        choices: buildOrlaChoices(worldState, memory),
      };
    }

    if (topicId === 'ask-watchtower') {
      const hasPrism = worldState.inventory.includes('amber-prism') || hasRecordedDeed(memory, 'fitted_amber_prism');
      return {
        entries: [
          {
            speaker: 'TUNER ORLA',
            speakerId: 'orla',
            memoryTag: hasPrism ? 'RECALLS: AMBER PRISM FOUND' : 'WATCH-TOWER',
            text: hasPrism
              ? 'That cut amber wedge in your satchel belongs in the Fresnel cage upstairs. Climb the iron stair and turn the brass telegraph to Mark III.'
              : 'The iron spiral stair climbs straight to the Fresnel lantern loft, though its north shutter gapes hollow since the Guild pried out Tomas’s amber glass.',
          },
        ],
        choices: buildOrlaChoices(worldState, memory),
      };
    }
  }

  return { entries: [], choices: [] };
}

function buildCorvusGreeting(worldState, memory) {
  const sawNotice = hasRecordedDeed(memory, 'read_harbor_decree');
  const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
  const openedBox = hasRecordedDeed(memory, 'opened_salvage_box');
  const rung = hasRecordedDeed(memory, 'rang_true_bell');
  const aligned = hasRecordedDeed(memory, 'aligned_harbor_beacon');

  let line;
  let memoryTag;

  if (drained && rung && aligned) {
    memoryTag = 'RECALLS: ALL THREE SEALS BROKEN';
    line = 'The culvert’s dry, bronze shook the cobbles, and amber light is stabbing straight down the sea-steps. Go first, Maren — I’ll carry witness behind you.';
  } else if (sawNotice && openedBox) {
    memoryTag = 'RECALLS: DECREE & LOCKBOX';
    line = 'You read the Guild’s black wax and lifted Tomas’s amber prism without waking a gull. Step inside Orla’s foundry before the flood-tide swallows our hour.';
  } else if (sawNotice) {
    memoryTag = 'RECALLS: READ GUILD DECREE';
    line = 'I watched you peel the Guild’s red wax off that decree board, Maren. Seven winters they paid to keep the fog-bell split — bleed the outer sluice if you mean to wake Orla’s fire.';
  } else if (drained) {
    memoryTag = 'RECALLS: FREED OUTER SLUICE';
    line = 'Strong wrists on that salt-seized wheel, Maren. You dropped the culvert two feet — Orla’s hearth beyond the arch will be roaring bright enough to melt rosin.';
  } else if (openedBox) {
    memoryTag = 'RECALLS: OPENED LOCKBOX';
    line = 'So Tomas’s brass harbor key still remembers its own chest! Keep that honey-amber prism dry — the watch-tower shutter has waited seven autumns for it.';
  } else {
    memoryTag = 'HARBORMASTER · OAKHAVEN';
    line = 'Seven autumns gone, and you still walk wet granite like Tomas Vane. Low tide lends us one hour, Maren — read the quay before the sea takes it back.';
  }

  return {
    entries: [{ speaker: 'HARBORMASTER CORVUS', speakerId: 'corvus', memoryTag, text: line }],
    choices: buildCorvusChoices(worldState, memory),
  };
}

function buildCorvusChoices(worldState, memory) {
  return [
    { id: 'guild-decree', label: hasRecordedDeed(memory, 'read_harbor_decree') ? 'Press him on the Guild storm-decree' : 'Ask why Oakhaven’s fog-bell stays mute' },
    { id: 'father-dive', label: hasRecordedDeed(memory, 'opened_salvage_box') ? 'Show him Tomas’s amber signal prism' : 'Ask about Tomas Vane’s final dive' },
    { id: 'sluice-and-foundry', label: hasRecordedDeed(memory, 'freed_sluice_gate') ? 'Mention the drained tide-sluice' : 'Ask how to wake Orla’s furnace hearth' },
    { id: 'close', label: 'Step back onto the causeway' },
  ];
}

function buildOrlaGreeting(worldState, memory) {
  const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
  const sealed = hasRecordedDeed(memory, 'sealed_bell_seam');
  const rung = hasRecordedDeed(memory, 'rang_true_bell');
  const sawNotice = hasRecordedDeed(memory, 'read_harbor_decree');

  let line;
  let memoryTag;

  if (rung) {
    memoryTag = 'RECALLS: BELL RANG IN D-MINOR';
    line = 'Hear the mortar still singing, Maren? That true D-minor chord dropped straight into the sunken sea-steps. Climb the iron stair and give the lens its amber eye.';
  } else if (sealed) {
    memoryTag = 'RECALLS: SEALED BELL FISSURE';
    line = 'Steady work with the warm rosin — the seam cooled flush as blown glass. Strike the bronze with my copper fork and let Oakhaven hear an honest note.';
  } else if (drained) {
    memoryTag = 'RECALLS: FREED OUTER SLUICE';
    line = 'The flue roared the moment you threw Corvus’s sea-wheel — first honest draft since autumn! Press warm rosin into the bell’s crack before bronze forgets its pitch.';
  } else if (sawNotice) {
    memoryTag = 'RECALLS: READ GUILD DECREE';
    line = 'Saw the Guild’s crimson seal outside, did you? They paid to leave this bell crippled. Bleed the pier’s tide-wheel so my hearth burns hot enough to melt rosin.';
  } else {
    memoryTag = 'BELL-TUNER · OAKHAVEN';
    line = 'Maren Vane — standing beneath your father’s bronze bell at last. My hearth is starved of wind while the pier’s outer tide-wheel stays rusted shut.';
  }

  return {
    entries: [{ speaker: 'TUNER ORLA', speakerId: 'orla', memoryTag, text: line }],
    choices: buildOrlaChoices(worldState, memory),
  };
}

function buildOrlaChoices(worldState, memory) {
  const hasFork = worldState.inventory.includes('tuning-fork') || hasRecordedDeed(memory, 'earned_tuning_fork');
  const choices = [];
  if (!hasFork) {
    choices.push({ id: 'ask-tuning-fork', label: 'Ask to borrow her copper tuning fork' });
  }
  choices.push(
    { id: 'ask-bell-pitch', label: 'Ask which pitch answers the tidal vault' },
    { id: 'ask-watchtower', label: 'Ask about the Watch-Tower Lantern Loft' },
    { id: 'close', label: 'Return to the foundry floor' },
  );
  return choices;
}

function buildClimaxConfrontation(worldState, memory) {
  const readLog = hasRecordedDeed(memory, 'read_fathers_log');
  const sawDecree = hasRecordedDeed(memory, 'read_harbor_decree');

  const recallLine = readLog && sawDecree
    ? 'You read the Guild’s decree, healed your father’s bell, and brought his iron log up dry.'
    : 'You drained the sluice, healed the bronze bell, and aimed amber light straight into your father’s vault.';

  return {
    entries: [
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        memoryTag: readLog && sawDecree ? 'RECALLS: DECREE · BELL · TOMAS’S LOG' : 'RECALLS: ALL THREE HARBOR SEALS',
        text: `${recallLine} The night-fleet waits beyond the reef — will Oakhaven wake in flame or silence?`,
      },
    ],
    choices: [
      { id: 'ending-beacon', label: 'I. Unseal the Ledger & Ring Oakhaven Wide' },
      { id: 'ending-quiet', label: 'II. Lock the Ledger & Guide the Fleet Quietly' },
    ],
  };
}
