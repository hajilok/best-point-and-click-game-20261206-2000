// Offline painted asset preloader for SALT & BRASS (room plates, sprites, oil portraits & gouache relics).
// Loads local relative files strictly inside game/assets/ with zero network requests.

export function loadPaintedAssets() {
  const bank = {
    ready: false,
    scenes: {},
    sprites: {},
    portraits: {},
    relics: {},
    promise: null,
  };

  const manifest = [
    ['scenes', 'causeway-pier', './assets/scenes/causeway.webp'],
    ['scenes', 'bell-foundry', './assets/scenes/foundry.webp'],
    ['scenes', 'lantern-loft', './assets/scenes/watchtower.webp'],
    ['scenes', 'sunken-vestibule', './assets/scenes/chamber.webp'],
    ['sprites', 'maren', './assets/sprites/maren.png'],
    ['sprites', 'corvus', './assets/sprites/corvus.png'],
    ['sprites', 'orla', './assets/sprites/orla.png'],
    ['portraits', 'maren', './assets/portraits/maren.webp'],
    ['portraits', 'corvus', './assets/portraits/corvus.webp'],
    ['portraits', 'orla', './assets/portraits/orla.webp'],
    ['relics', 'harbor-key', './assets/relics/harbor-key.png'],
    ['relics', 'tide-chart', './assets/relics/tide-chart.png'],
    ['relics', 'rosin-wax', './assets/relics/rosin-wax.png'],
    ['relics', 'tuning-fork', './assets/relics/tuning-fork.png'],
    ['relics', 'amber-prism', './assets/relics/amber-prism.png'],
    ['relics', 'divers-ledger', './assets/relics/divers-ledger.png'],
  ];

  const loaders = manifest.map(([group, id, src]) => loadLocalImage(src).then((img) => {
    bank[group][id] = img;
  }));

  bank.promise = Promise.all(loaders).then(() => {
    bank.ready = true;
    return bank;
  });
  return bank;
}

export function getRoomBackdrop(bank, roomId) {
  return bank && bank.scenes ? bank.scenes[roomId] || null : null;
}

export function getCharacterSprite(bank, actorId) {
  if (!bank || !bank.sprites) return null;
  const key = actorId === 'corvus-climax' ? 'corvus' : actorId;
  return bank.sprites[key] || null;
}

export function getPortraitImage(bank, speakerId) {
  if (!bank || !bank.portraits) return null;
  const key = speakerId === 'corvus-climax' ? 'corvus' : speakerId;
  return bank.portraits[key] || null;
}

export function getRelicIllustration(bank, relicId) {
  return bank && bank.relics ? bank.relics[relicId] || null : null;
}

export function areAssetsReady(bank) {
  return Boolean(bank && bank.ready);
}

function loadLocalImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load local asset: ${src}`));
    img.src = src;
  });
}
