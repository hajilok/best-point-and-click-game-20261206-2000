// Dynamic NPC memory ledger and literary story-reactive dialogue engine for SALT & BRASS.
// Tracks player deeds across all four rooms and weaves complicity, recall, and moral weight into speech.

export function createNpcMemoryLedger() {
  return {
    deeds: [],
    deedSet: new Set(),
    metNpcs: new Set(),
    askedTopics: new Set(),
    notes: [
      {
        id: 'intro-tide',
        title: 'Equinox Slack Water',
        text: 'For one hour the bay gives back Oakhaven’s causeway. Somewhere under these stones lies the diving-bell my father Tomas Vane never rode up.',
      },
      {
        id: 'chart-bearings',
        title: 'Tomas’s Salt-Stained Chart',
        text: 'Three restoration marks inked along the soaked margin: crack the outer sea-wheel, mend the foundry bell to D-minor, and turn amber glass to Mark III.',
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
  if (npcId === 'corvus') return buildCorvusGreeting(worldState, memory);
  if (npcId === 'orla') return buildOrlaGreeting(worldState, memory);
  if (npcId === 'corvus-climax') return buildClimaxConfrontation(worldState, memory);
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
            memoryTag: sawNotice ? 'RECALLS: PEELED GUILD WAX' : '1894 CHARTER',
            text: sawNotice
              ? 'You read their clean clerk’s script yourself, Maren. Three winters of cheap coal bought every signature under that crimson wax—until even the fog-bell learned to keep quiet.'
              : 'Read the red-waxed parchment nailed beside the foundry arch. The Salvage Guild outlawed mending that bell the same week your father took his last dive.',
          },
          {
            speaker: 'MAREN VANE',
            speakerId: 'maren',
            text: 'A mute bell turns equinox mist into salvage money—every collier that rips its keel on Oakhaven shoal feeds the Guild’s yard.',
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
              ? 'Watching you lift that cut amber glass out of Tomas’s chest brought back the stink of storm-lamp oil. He carried the real cargo ledger straight down in his brass bell.'
              : 'Tomas Vane walked down those sea-steps with a notched brass key and a leather manifest. Try his oak lockbox on the quay if you still keep his key.',
          },
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            text: 'Three locks hold his vault dry: the outer sea-wheel, a cured D-minor bell, and amber light set dead on Mark III.',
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
            memoryTag: rung ? 'RECALLS: HEALED HARBOR BELL' : drained ? 'RECALLS: CRACKED SEA-WHEEL' : 'OUTER SLUICE',
            text: rung
              ? 'Mercy above, that D-minor chord shook brine straight off the pier stones! Orla always swore only a Vane could pull pure bronze out of a cracked throat.'
              : drained
                ? 'Since you wrestled the west sea-wheel free, gale air is roaring under the cobbles straight into Orla’s casting flue. Her rosin basin will be soft as warm honey.'
                : 'That rusted wheel on the west bollard feeds the foundry’s draft tunnel. Crack it open first, or Orla’s hearth won’t soften a thumbnail of rosin.',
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
            memoryTag: drained ? 'RECALLS: CRACKED SEA-WHEEL' : 'FOUNDRY CRAFT',
            text: sealed
              ? 'Steady hand with that warm rosin—the scar set smooth as winter glass. Take my copper fork and wake the bell before the flood-tide climbs back.'
              : drained
                ? 'With Corvus’s wheel feeding air beneath our boots, the rosin basin is soft enough to work. Take my copper fork too—Tomas tempered its tines himself.'
                : 'Take my copper fork, Maren—your father cut its tines for true D-minor. Just mend that hairline scar with warm rosin before you strike bronze.',
          },
        ],
        grantItem: 'tuning-fork',
        grantDeed: {
          id: 'earned_tuning_fork',
          title: 'Orla’s Copper Tuning Fork',
          text: 'Tuner Orla placed her forged copper fork in my hand—tempered by Tomas Vane to Oakhaven’s D-minor harbor pitch.',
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
            memoryTag: testedPipes ? 'RECALLS: SOUNDED CHIME PIPES' : 'HARMONIC PITCH',
            text: testedPipes
              ? 'You already sounded the three bronze pipes along the brickwork, didn’t you? Then you felt Vent III sing D-minor right inside your ribs.'
              : 'Sound the three bronze pipes along the north wall. The sea-vault ignores customs calls—only Vent III, D-minor, wakes the stone latches.',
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
            memoryTag: hasPrism ? 'RECALLS: AMBER PRISM RECOVERED' : 'LANTERN LOFT',
            text: hasPrism
              ? 'That cut amber prism in your satchel fits the Fresnel bay upstairs. Climb the iron spiral and set the brass telegraph to Mark III.'
              : 'The spiral stair climbs straight into the Fresnel cupola, though its north shutter gapes blind since the Guild pried out Tomas’s amber glass.',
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
    line = 'The culvert’s dry, bronze shook the quay, and amber light is stabbing straight down the sea-steps. Go first, Maren—I’ll face what waits below.';
  } else if (sawNotice && openedBox) {
    memoryTag = 'RECALLS: GUILD WAX & LOCKBOX';
    line = 'You peeled the Guild’s wax and lifted Tomas’s amber prism without waking a gull. Step inside Orla’s foundry before the flood-tide steals our hour.';
  } else if (sawNotice) {
    memoryTag = 'RECALLS: PEELED GUILD WAX';
    line = 'Saw your nail under the Guild’s wax, Maren. Three winters back they bought every deaf ear here—mine too. Crack the sea-wheel if you mean to wake Orla’s hearth.';
  } else if (drained) {
    memoryTag = 'RECALLS: CRACKED SEA-WHEEL';
    line = 'Strong wrists on that salt-seized wheel, Maren. You dropped the culvert two feet—Orla’s fire behind the arch will finally draw breath enough to melt rosin.';
  } else if (openedBox) {
    memoryTag = 'RECALLS: OPENED LOCKBOX';
    line = 'So Tomas’s notched brass key still knows its own chest! Keep that honey-amber glass dry—the watch-tower north shutter has waited since ’94.';
  } else {
    memoryTag = 'HARBORMASTER · OAKHAVEN';
    line = 'You still walk wet granite with Tomas Vane’s stride, Maren. Slack water lends us one hour—read the pier before the Atlantic reclaims the steps.';
  }

  return {
    entries: [{ speaker: 'HARBORMASTER CORVUS', speakerId: 'corvus', memoryTag, text: line }],
    choices: buildCorvusChoices(worldState, memory),
  };
}

function buildCorvusChoices(worldState, memory) {
  return [
    { id: 'guild-decree', label: hasRecordedDeed(memory, 'read_harbor_decree') ? 'Press him on the Guild’s crimson seal' : 'Ask why Oakhaven’s fog-bell sits silent' },
    { id: 'father-dive', label: hasRecordedDeed(memory, 'opened_salvage_box') ? 'Show him Tomas’s amber signal prism' : 'Ask about Tomas Vane’s final dive' },
    { id: 'sluice-and-foundry', label: hasRecordedDeed(memory, 'freed_sluice_gate') ? 'Mention the open outer sea-wheel' : 'Ask how to wake Orla’s foundry hearth' },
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
    memoryTag = 'RECALLS: HEALED BELL RANG TRUE';
    line = 'Hear the mortar still humming, Maren? That clean D-minor chord dropped straight into the sea-steps. Climb the iron stair and give the lens its amber eye.';
  } else if (sealed) {
    memoryTag = 'RECALLS: CURED BELL FISSURE';
    line = 'Clean work with the hot pine rosin—the fissure set flush as river ice. Strike the bronze with my copper fork and let the bay hear truth again.';
  } else if (drained) {
    memoryTag = 'RECALLS: CRACKED SEA-WHEEL';
    line = 'Felt the bricks shiver when you freed Corvus’s wheel—first wind down my flue since October! Press warm rosin into that scar; bronze forgives a hammer, never a lie.';
  } else if (sawNotice) {
    memoryTag = 'RECALLS: PEELED GUILD WAX';
    line = 'Read the Guild’s crimson seal outside, did you? They paid to leave this bell crippled. Throw the pier’s sea-wheel so my hearth burns hot enough to melt rosin.';
  } else {
    memoryTag = 'BELL-TUNER · OAKHAVEN';
    line = 'Maren Vane—standing under your father’s bronze bell at last. My flue stays starved of wind while the pier’s outer sea-wheel sits rusted shut.';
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
    { id: 'ask-bell-pitch', label: 'Ask which pitch wakes the tidal vault' },
    { id: 'ask-watchtower', label: 'Ask about the Watch-Tower Lantern Loft' },
    { id: 'close', label: 'Return to the foundry floor' },
  );
  return choices;
}

function buildClimaxConfrontation(worldState, memory) {
  const readLog = hasRecordedDeed(memory, 'read_fathers_log');
  const sawDecree = hasRecordedDeed(memory, 'read_harbor_decree');

  const line = readLog && sawDecree
    ? 'My name’s on page four of Tomas’s log—right under the crimson wax you peeled off the pier. Three colliers feel for the shoal: burn my sins clean, or spare Oakhaven’s bread?'
    : 'My name’s on page four of Tomas’s iron ledger, Maren—bought with winter coal. Three colliers feel for the shoal in the dark: burn my sins clean, or spare Oakhaven’s bread?';

  return {
    entries: [
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        memoryTag: readLog && sawDecree ? 'RECALLS: GUILD WAX · HEALED BELL · TOMAS’S LOG' : 'RECALLS: ALL THREE HARBOR SEALS',
        text: line,
      },
    ],
    choices: [
      { id: 'ending-beacon', label: 'I. Ring Oakhaven Wide & Publish Corvus’s Name' },
      { id: 'ending-quiet', label: 'II. Pocket the Ledger & Light the Safe Channel' },
    ],
  };
}
