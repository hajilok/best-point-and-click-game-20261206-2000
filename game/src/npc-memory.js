// Dynamic NPC memory ledger and story-reactive conversation engine for SALT & BRASS.
// Tracks every player deed across rooms and weaves exact callbacks into NPC replies and choices.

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
        text: 'Oakhaven causeway lies bare for one hour. My father Tomas Vane vanished into the Sunken Bell-Chamber seven autumns ago.',
      },
      {
        id: 'chart-bearings',
        title: 'Salt-Stained Tide Chart',
        text: 'Father inked three restoration marks along the margin: drain the outer sluice, heal the foundry bell to D-minor, and set amber glass to Mark III.',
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

export function resolveNpcDialogue(npcId, worldState, memory) {
  memory.metNpcs.add(npcId);
  if (npcId === 'corvus') {
    return buildCorvusDialogue(worldState, memory);
  }
  if (npcId === 'orla') {
    return buildOrlaDialogue(worldState, memory);
  }
  if (npcId === 'corvus-climax') {
    return buildClimaxDialogue(worldState, memory);
  }
  return {
    entries: [{ speaker: 'MAREN VANE', speakerId: 'maren', mood: 'thoughtful', text: 'Only the salt wind answers back.' }],
    choices: [],
  };
}

export function resolveNpcTopicReply(npcId, topicId, worldState, memory) {
  memory.askedTopics.add(`${npcId}:${topicId}`);

  if (npcId === 'corvus') {
    if (topicId === 'guild-decree') {
      const sawNotice = hasRecordedDeed(memory, 'read_harbor_decree');
      return {
        entries: [
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            mood: 'grim',
            memoryTag: sawNotice ? 'REMEMBERS: READ GUILD DECREE' : 'HARBOR RECORD',
            text: sawNotice
              ? 'You read the wax-sealed notice on the arch yourself, Maren. The Salvage Guild paid three winters of coal to keep that harbor bell split down its throat.'
              : 'Look at the brass-pinned notice by the foundry arch when you doubt me — the Salvage Guild barred anyone from mending the fog-bell.',
          },
          {
            speaker: 'MAREN VANE',
            speakerId: 'maren',
            mood: 'determined',
            text: 'No fog-bell means ships miss the outer shoal in autumn mist — and the Guild claims every timber that breaks on the causeway.',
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
            mood: 'somber',
            memoryTag: openedBox ? 'REMEMBERS: OPENED LOCKBOX' : '1894 EQUINOX',
            text: openedBox
              ? 'Seeing you pull that amber signal prism from Tomas’s lockbox brought the whole night back. He carried the true shipping ledger down in the brass diving-bell.'
              : 'Tomas Vane dove beneath these cobbles with a notched harbor key and a leather ledger. Check his salvage lockbox by the sea-steps if you kept his key.',
          },
          {
            speaker: 'HARBORMASTER CORVUS',
            speakerId: 'corvus',
            mood: 'warm',
            text: 'He told me: if the outer sluice drains, the bell rings true, and the amber shutter turns to Mark III, the sunken sea-steps will yield his vault.',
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
            mood: drained ? 'impressed' : 'cautious',
            memoryTag: rung ? 'REMEMBERS: BELL RANG TRUE' : drained ? 'REMEMBERS: FREED SLUICE GATE' : 'TIDE MECHANISM',
            text: rung
              ? 'By every lantern on the coast, I heard that D-minor chord shake the pier timbers! Orla always said only a Vane had the ear for it.'
              : drained
                ? 'Since you wrestled the tide-gate wheel free, the culvert below us is roaring air straight into Orla’s casting hearth. Her rosin wax will be warm by now.'
                : 'The outer tide-gate wheel on the west bollard feeds air beneath the foundry floor. Free it first, or Orla’s hearth won’t melt a fingernail of rosin.',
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
            mood: 'warm',
            memoryTag: drained ? 'REMEMBERS: SLUICE DRAFT DOUBLED' : 'FOUNDRY CRAFT',
            text: sealed
              ? 'You sealed the fissure cleanly with warm rosin tallow. Take my copper tuning fork and strike the great bell — listen for D-minor to wake the sea-steps.'
              : drained
                ? 'Since you opened Corvus’s outer sluice, the casting furnace is hot enough to soften the rosin wax in the brass basin. Take my copper fork too — you’ll need both.'
                : 'Take my copper tuning fork, Maren — your father forged its tines. Still, don’t strike the bell until we soften the rosin wax and cure that hairline seam.',
          },
        ],
        grantItem: 'tuning-fork',
        grantDeed: {
          id: 'earned_tuning_fork',
          title: "Orla's Copper Tuning Fork",
          text: 'Tuner Orla entrusted me with her resonant copper fork, tuned to the D-minor chime of Oakhaven Harbor.',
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
            mood: 'focused',
            memoryTag: testedPipes ? 'REMEMBERS: TESTED CHIME PIPES' : 'ACOUSTIC HARMONICS',
            text: testedPipes
              ? 'You already rang the three bronze chime-pipes on the north wall, didn’t you? Then you heard how the third vent sings pure D-minor without rattling the arches.'
              : 'Test the three bronze chime-pipes along the back brickwork. Low tide answers only to the third vent — D-minor — the pitch Tomas stamped into his chart.',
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
            mood: 'thoughtful',
            memoryTag: hasPrism ? 'REMEMBERS: AMBER PRISM RECOVERED' : 'LANTERN LOFT',
            text: hasPrism
              ? 'With Tomas’s amber signal prism in hand, climb the iron spiral stair to the Fresnel loft. Set the brass bearing wheel to Mark III once the prism locks home.'
              : 'The spiral iron stair leads up to the watch-tower Fresnel lens, though its north shutter stands empty since the Guild pried out Tomas’s amber prism.',
          },
        ],
        choices: buildOrlaChoices(worldState, memory),
      };
    }
  }

  return { entries: [], choices: [] };
}

function buildCorvusDialogue(worldState, memory) {
  const sawNotice = hasRecordedDeed(memory, 'read_harbor_decree');
  const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
  const openedBox = hasRecordedDeed(memory, 'opened_salvage_box');
  const rung = hasRecordedDeed(memory, 'rang_true_bell');
  const aligned = hasRecordedDeed(memory, 'aligned_harbor_beacon');

  let line;
  let memoryTag;

  if (drained && rung && aligned) {
    memoryTag = 'REMEMBERS: ALL THREE SEALS BROKEN';
    line = 'The sluice is drained, the foundry bell shook the quay, and amber light is stabbing straight into the sea-steps. Lead the way down, Maren — I’ll stand witness.';
  } else if (sawNotice && openedBox) {
    memoryTag = 'REMEMBERS: DECREE & LOCKBOX';
    line = 'You read the Guild’s storm-decree and unlocked Tomas’s salvage box without waking a gull, Maren. Now step through the foundry arch before the flood-tide turns.';
  } else if (sawNotice) {
    memoryTag = 'REMEMBERS: READ HARBOR DECREE';
    line = 'Saw you studying the Guild’s harbor decree without waking the bell, Maren. If you mean to chase Tomas’s ledger below the shoal, bleed the outer sluice first — Orla’s hearth hasn’t drawn breath since dusk.';
  } else if (drained) {
    memoryTag = 'REMEMBERS: FREED SLUICE GATE';
    line = 'Bold work on that rusted tide-wheel, Maren. You’ve dropped the harbor culvert two feet — Orla’s furnace inside the foundry will finally roar hot enough to melt rosin.';
  } else if (openedBox) {
    memoryTag = 'REMEMBERS: OPENED LOCKBOX';
    line = 'So Tomas’s brass harbor key still turns his salvage chest! Guard that amber prism well — the watch-tower Fresnel loft has waited seven years for its match.';
  } else {
    memoryTag = 'HARBORMASTER · OAKHAVEN';
    line = 'Seven autumns gone, and you still walk the wet stones like Tomas Vane. Low tide gives us an hour, Maren — inspect the causeway before the sea reclaims the steps.';
  }

  return {
    entries: [
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        mood: aligned ? 'impressed' : 'warm',
        memoryTag,
        text: line,
      },
    ],
    choices: buildCorvusChoices(worldState, memory),
  };
}

function buildCorvusChoices(worldState, memory) {
  const choices = [
    { id: 'guild-decree', label: hasRecordedDeed(memory, 'read_harbor_decree') ? 'Press him on the Guild storm-decree' : 'Ask why the harbor bell sits silent' },
    { id: 'father-dive', label: hasRecordedDeed(memory, 'opened_salvage_box') ? 'Show him the recovered amber prism' : 'Ask about Tomas Vane’s final dive' },
    { id: 'sluice-and-foundry', label: hasRecordedDeed(memory, 'freed_sluice_gate') ? 'Mention the drained outer sluice' : 'Ask how to wake Orla’s foundry hearth' },
    { id: 'close', label: 'Step back to the causeway' },
  ];
  return choices;
}

function buildOrlaDialogue(worldState, memory) {
  const drained = hasRecordedDeed(memory, 'freed_sluice_gate');
  const sealed = hasRecordedDeed(memory, 'sealed_bell_seam');
  const rung = hasRecordedDeed(memory, 'rang_true_bell');
  const sawNotice = hasRecordedDeed(memory, 'read_harbor_decree');

  let line;
  let memoryTag;

  if (rung) {
    memoryTag = 'REMEMBERS: BELL RANG IN D-MINOR';
    line = 'Listen to the brickwork still humming, Maren! That pure D-minor overtone just echoed clear down into the flooded vault. Climb the spiral stair to align the Fresnel lamp.';
  } else if (sealed) {
    memoryTag = 'REMEMBERS: SEALED HAIRLINE SEAM';
    line = 'Fine steadiness with the hot rosin wax — the fissure cooled flush with the bronze. Strike the bell with my copper tuning fork and let Oakhaven hear its voice again.';
  } else if (drained) {
    memoryTag = 'REMEMBERS: FREED OUTER SLUICE';
    line = 'Corvus sent word you bled the outer sluice — my furnace draft doubled at once! Press warm rosin wax into the bell’s hairline fissure before striking the pitch.';
  } else if (sawNotice) {
    memoryTag = 'REMEMBERS: SAW GUILD NOTICE';
    line = 'You saw the Guild’s wax-sealed decree outside, didn’t you? They ordered this bell left split. Free the tide-gate wheel on the pier so my hearth burns hot enough to mend it.';
  } else {
    memoryTag = 'FOUNDRY TUNER · OAKHAVEN';
    line = 'Maren Vane — standing beneath your father’s bronze bell at last. My casting hearth is too starved of air to melt rosin wax while the pier’s outer sluice stays shut.';
  }

  return {
    entries: [
      {
        speaker: 'TUNER ORLA',
        speakerId: 'orla',
        mood: rung ? 'joyful' : 'focused',
        memoryTag,
        text: line,
      },
    ],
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
    { id: 'ask-watchtower', label: 'Ask about the Watch-Tower Lantern Room' },
    { id: 'close', label: 'Return to the foundry floor' },
  );
  return choices;
}

function buildClimaxDialogue(worldState, memory) {
  const readLog = hasRecordedDeed(memory, 'read_fathers_log');
  const sawDecree = hasRecordedDeed(memory, 'read_harbor_decree');

  const recallLine = readLog && sawDecree
    ? 'You read the Guild’s storm-decree, drained the sluice, mended Orla’s bell, and uncovered Tomas’s watch-tower log — nothing in Oakhaven is hidden from you now.'
    : 'You drained the sluice, healed the bronze bell, and aimed the amber prism down to this vault. Tomas’s iron ledger rests dry beside his diving-bell.';

  return {
    entries: [
      {
        speaker: 'HARBORMASTER CORVUS',
        speakerId: 'corvus',
        mood: 'somber',
        memoryTag: 'REMEMBERS: YOUR FULL JOURNEY',
        text: `${recallLine} The night-fleet waits beyond the shoal — how shall we answer them, Maren?`,
      },
    ],
    choices: [
      { id: 'ending-beacon', label: '1. Publish the ledger & ring the harbor bell wide' },
      { id: 'ending-quiet', label: '2. Seal the ledger & guide the fleet in silence' },
    ],
  };
}
