// The atlas itself: four chapters of three illustrated places, each built
// from named objects on a 760x620 map. Builders place set dressing and a cast
// of "hero" objects; the scene table declares which heroes differ between
// the twin maps, how, and what Wren calls them in her inspection ledger.
// Differences are data, never pixels: the right map is the same scene with
// the declared mutations applied. (Densely laid out to fit the dossier.)

import { mulberry32, pick } from './rng.js';

export const SCENE_W = 760;
export const SCENE_H = 620;
export const KIND_WORDS = {
  hide: 'missing', extra: 'appeared', recolor: 'recoloured', move: 'moved',
  scale: 'resized', text: 're-lettered', pat: 'pattern changed', flip: 'turned about',
};

let uid = 0;
function add(list, type, x, y, opts = {}) {
  const o = {
    id: opts.id || `${type}-${uid++}`, type, x, y, s: opts.s ?? 1,
    c: opts.c || '#c95d4e', c2: opts.c2 || '#33405c', text: opts.text || '',
    text2: opts.text2 || '', pat: opts.pat ? 1 : 0, flip: !!opts.flip,
    layer: opts.layer ?? 2, altC: opts.altC || '', altC2: opts.altC2 || '',
    onlyRight: !!opts.onlyRight, snowy: !!opts.snowy,
  };
  list.push(o);
  return o;
}

function skyScatter(list, rng, { stars = 0, clouds = 3, cloudC = '#f6ecd2' } = {}) {
  for (let i = 0; i < stars; i++) {
    add(list, 'star', 30 + rng() * 700, 24 + rng() * 240, { s: 0.42 + rng() * 0.55, c: '#ffe9a8', layer: 0 });
  }
  for (let i = 0; i < clouds; i++) {
    add(list, 'cloud', 80 + rng() * 600, 46 + rng() * 110, { s: 0.7 + rng() * 0.8, c: cloudC, layer: 0 });
  }
}

function gullFlock(list, rng, n, c = '#f2ead8') {
  const gulls = [];
  for (let i = 0; i < n; i++) {
    gulls.push(add(list, 'bird', 90 + i * (560 / Math.max(1, n - 1)) + rng() * 36, 74 + rng() * 130,
      { id: `gull${i + 1}`, s: 0.62 + rng() * 0.4, c: '#5a6a8a', c2: c, layer: 1, flip: rng() > 0.6 }));
  }
  return gulls;
}

function houseRow(list, rng, y, palette, n = 6, s = 0.82) {
  for (let i = 0; i < n; i++) {
    add(list, 'house', 66 + i * (628 / (n - 1)) + (rng() - 0.5) * 14, y,
      { id: `house${i + 1}`, s: s * (0.9 + rng() * 0.22), c: palette[i % palette.length],
        c2: palette[(i + 2) % palette.length], pat: i % 2, layer: 1 });
  }
}

function lampRow(list, xs, y, s = 0.92) {
  return xs.map((x, i) => add(list, 'lamp', x, y, { id: `lamp${i + 1}`, s, c: '#ffd98c', layer: 3 }));
}

// ------------------------------------------------------------------ harbor
function buildHarbor(variant, rng) {
  const list = [], heroes = {};
  skyScatter(list, rng, { clouds: 4, cloudC: variant === 2 ? '#e8d9c8' : '#fdf3dd' });
  heroes.sun = add(list, variant === 2 ? 'moon' : 'sun', variant === 1 ? 648 : 112, 96,
    { id: 'sun', s: 1.05, c: variant === 2 ? '#f2ead8' : '#ffcf6e', c2: '#e8a13c', layer: 0 });
  const gulls = gullFlock(list, rng, 6);
  heroes.gull3 = gulls[2]; heroes.gull5 = gulls[4];
  if (variant !== 2) {
    heroes.kite = add(list, 'kite', 520, 150,
      { id: 'kite', s: 0.9, c: '#c95d4e', c2: '#e8a13c', altC2: '#7fae5a', layer: 1 });
  } else {
    heroes.balloon = add(list, 'balloon', 528, 138,
      { id: 'balloon', s: 0.92, c: '#b07fc9', c2: '#f2ead8', altC2: '#ffd98c', layer: 1 });
  }
  houseRow(list, rng, 322, ['#e8c9a8', '#d9a08a', '#a8c3b8', '#e5d3a1', '#c9a8c0'], 6, 0.78);
  heroes.lighthouse = add(list, 'lighthouse', variant === 1 ? 96 : 668, 300,
    { id: 'lighthouse', s: 1.18, c: '#c95d4e', c2: '#33405c', altC: '#3f7d8c', layer: 2 });
  heroes.flag = add(list, 'flagpole', variant === 1 ? 196 : 566, 330,
    { id: 'flag', s: 0.95, c: '#3f7d8c', c2: '#ffd98c', text: '7', text2: '9', altC: '#c95d4e', altC2: '#f2ead8', layer: 2 });
  const boatCols = [['#f2ead8', '#c95d4e', 'A', 'R'], ['#fdf6e0', '#3f7d8c', 'K', 'M'], ['#f6ecd2', '#7a5aa0', 'S', 'T']];
  const boatX = variant === 0 ? [168, 392, 606] : variant === 1 ? [250, 478, 648] : [140, 356, 584];
  boatX.forEach((x, i) => {
    heroes[`boat${i + 1}`] = add(list, 'boat', x, 452 + (i % 2) * 34,
      { id: `boat${i + 1}`, s: 1.02 - i * 0.08, c: boatCols[i][0], c2: boatCols[i][1],
        text: boatCols[i][2], text2: boatCols[i][3],
        altC2: ['#7fae5a', '#c95d4e', '#e8a13c'][i], layer: 2, flip: i === 1 });
  });
  heroes.rowboat = add(list, 'rowboat', variant === 1 ? 120 : 300, 528,
    { id: 'rowboat', s: 0.94, c: '#7a9e7e', c2: '#c95d4e', altC2: '#e8a13c', layer: 3 });
  heroes.buoy1 = add(list, 'buoy', 84, 492, { id: 'buoy1', s: 0.9, c: '#c95d4e', c2: '#ffd98c', altC: '#3f7d8c', layer: 3 });
  heroes.buoy2 = add(list, 'buoy', 688, 470, { id: 'buoy2', s: 0.8, c: '#e8a13c', c2: '#c95d4e', altC: '#7fae5a', layer: 3 });
  const lamps = lampRow(list, [70, 380, 692], 556, 0.98);
  heroes.lamp2 = lamps[1]; heroes.lamp1 = lamps[0];
  add(list, 'bunting', 225, 486, { s: 1.5, c: '#c95d4e', c2: '#3f7d8c', layer: 3 });
  add(list, 'bunting', 536, 486, { s: 1.5, c: '#e8a13c', c2: '#7fae5a', layer: 3 });
  heroes.crate = add(list, 'crate', 168, 578,
    { id: 'crate', s: 0.95, c: '#b98a56', c2: '#5b4632', text: 'TEA', text2: 'COD', layer: 4 });
  add(list, 'crate', 232, 584, { s: 0.8, c: '#a87c4c', c2: '#5b4632', text: 'OIL', layer: 4 });
  heroes.barrel = add(list, 'barrel', 596, 576,
    { id: 'barrel', s: 0.95, c: '#8a6238', c2: '#5b4632', altC: '#3f7d8c', layer: 4 });
  add(list, 'barrel', 650, 582, { s: 0.82, c: '#7a5636', layer: 4 });
  heroes.cat = add(list, 'cat', 172, 532,
    { id: 'cat', s: 0.78, c: '#e8975a', c2: '#3f7d8c', altC2: '#c95d4e', layer: 5 });
  heroes.sign = add(list, 'sign', 452, 566,
    { id: 'sign', s: 1.0, c: '#3f7d8c', c2: '#f6ecd2', text: 'FERRY', text2: 'PIER 9', altC: '#7a3b4f', layer: 4 });
  heroes.pots = add(list, 'flowerpot', 322, 580,
    { id: 'pots', s: 0.86, c: '#c95d8e', c2: '#b96a44', altC: '#6a8fc9', layer: 4 });
  add(list, 'flowerpot', 520, 584, { s: 0.74, c: '#e8a13c', c2: '#a85f3c', layer: 4 });
  heroes.extraGull = add(list, 'bird', 452, 120,
    { id: 'extraGull', s: 0.72, c: '#5a6a8a', c2: '#f2ead8', layer: 1, onlyRight: true });
  return { list, heroes };
}

// ------------------------------------------------------------------ market
function buildMarket(variant, rng) {
  const list = [], heroes = {};
  skyScatter(list, rng, { clouds: 3, cloudC: '#ffffff' });
  heroes.sun = add(list, 'sun', variant === 2 ? 664 : 96, 92,
    { id: 'sun', s: 1.0, c: '#ffcf6e', c2: '#e8a13c', layer: 0 });
  heroes.gull2 = gullFlock(list, rng, 5, '#e8ecf4')[1];
  heroes.tower = add(list, 'tower', variant === 1 ? 150 : 612, 300,
    { id: 'tower', s: 1.22, c: '#d9b48c', c2: '#7a3b4f', layer: 1 });
  houseRow(list, rng, 356, ['#f0d9b0', '#e3a68c', '#b8d0b0', '#e8c9d8', '#a8c8d8'], 5, 0.86);
  if (variant === 2) {
    heroes.windmill = add(list, 'windmill', 128, 318,
      { id: 'windmill', s: 1.05, c: '#e8dcc0', c2: '#8a5a44', layer: 1 });
    heroes.laundry = add(list, 'laundry', 392, 252,
      { id: 'laundry', s: 1.25, c: '#c95d4e', c2: '#6a8fc9', layer: 2 });
    heroes.chimney = add(list, 'chimney', 556, 268,
      { id: 'chimney', s: 0.95, c: '#b0705a', pat: 1, layer: 2 });
  }
  const stallDefs = [
    { x: 128, c: '#c95d4e', c2: '#e87f3c', text: 'SPICE', text2: 'HERBS' },
    { x: 330, c: '#3f7d8c', c2: '#c95d8e', text: 'SILK', text2: 'WOOL' },
    { x: 532, c: '#7fae5a', c2: '#e8a13c', text: 'FRUIT', text2: 'HONEY' },
  ];
  stallDefs.forEach((d, i) => {
    heroes[`stall${i + 1}`] = add(list, 'stall', d.x + variant * 14 - 14, 492,
      { id: `stall${i + 1}`, s: 1.12, c: d.c, c2: d.c2, text: d.text, text2: d.text2,
        altC: ['#6a8fc9', '#c95d4e', '#b07fc9'][i], layer: 3, pat: i % 2 });
  });
  if (variant === 1) {
    heroes.fountain = add(list, 'fountain', 392, 512,
      { id: 'fountain', s: 1.05, c: '#a8b8c8', c2: '#e8c584', altC2: '#c95d8e', layer: 3 });
  } else {
    heroes.cart = add(list, 'cart', 676, 540,
      { id: 'cart', s: 0.98, c: '#8a6238', c2: '#c95d4e', altC2: '#7fae5a', layer: 4 });
  }
  add(list, 'bunting', 230, 392, { s: 1.7, c: '#c95d4e', c2: '#e8a13c', layer: 2 });
  add(list, 'bunting', 540, 384, { s: 1.7, c: '#3f7d8c', c2: '#c95d8e', layer: 2 });
  heroes.lamp1 = lampRow(list, [56, 712], 520, 0.95)[0];
  heroes.tree = add(list, 'tree', variant === 0 ? 706 : 52, 452,
    { id: 'tree', s: 1.05, c: '#5d9151', c2: '#e87f3c', altC2: '#c95d4e', layer: 3 });
  heroes.bench = add(list, 'bench', 238, 584,
    { id: 'bench', s: 0.92, c: '#8a6238', c2: '#c95d4e', pat: 1, layer: 4 });
  heroes.cat = add(list, 'cat', 238, 548,
    { id: 'cat', s: 0.72, c: '#5a5f7a', c2: '#e8c584', altC2: '#3f7d8c', layer: 5 });
  heroes.pigeon = add(list, 'pigeon', 470, 592,
    { id: 'pigeon', s: 0.8, c: '#8a94b8', c2: '#3fae8c', altC2: '#c95d8e', layer: 5 });
  add(list, 'pigeon', 512, 600, { s: 0.66, c: '#7a84a8', c2: '#6a8fc9', layer: 5, flip: true });
  heroes.pumpkin = add(list, 'pumpkin', 96, 588, { id: 'pumpkin', s: 0.9, c: '#e87f3c', layer: 4 });
  heroes.umbrella = add(list, 'umbrella', 606, 572,
    { id: 'umbrella', s: 0.95, c: '#c95d8e', c2: '#f2ead8', altC2: '#ffd98c', layer: 4 });
  heroes.sign = add(list, 'sign', 392, 592,
    { id: 'sign', s: 0.88, c: '#7a3b4f', c2: '#f6ecd2', text: 'NOON', text2: 'DUSK', altC2: '#8fd8c8', layer: 4 });
  heroes.pots = add(list, 'flowerpot', 44, 592,
    { id: 'pots', s: 0.8, c: '#b07fc9', c2: '#b96a44', altC: '#e8a13c', layer: 4 });
  heroes.extraPigeon = add(list, 'pigeon', 428, 606,
    { id: 'extraPigeon', s: 0.7, c: '#98a4c4', c2: '#c95d8e', layer: 5, onlyRight: true });
  return { list, heroes };
}

// ------------------------------------------------------------- observatory
function buildObservatory(variant, rng) {
  const list = [], heroes = {};
  skyScatter(list, rng, { stars: 58, clouds: 2, cloudC: '#8a94c4' });
  heroes.moon = add(list, 'moon', variant === 1 ? 120 : 648, 100,
    { id: 'moon', s: 1.1, c: '#f2ead8', c2: '#3a4470', layer: 0 });
  heroes.planet = add(list, 'planet', variant === 2 ? 150 : 452, 128,
    { id: 'planet', s: 0.95, c: '#b07fc9', c2: '#e8c584', altC2: '#c95d8e', layer: 0 });
  heroes.comet = add(list, 'comet', 300, 84, { id: 'comet', s: 0.95, c: '#dceefc', layer: 0 });
  heroes.bigStar = add(list, 'star', 566, 206,
    { id: 'bigStar', s: 1.15, c: '#ffe9a8', altC: '#ffb8c8', layer: 0 });
  add(list, 'star', 196, 196, { s: 0.8, c: '#ffe9a8', layer: 0 });
  add(list, 'star', 700, 268, { s: 0.7, c: '#fff3cf', layer: 0 });
  heroes.dome = add(list, 'dome', variant === 1 ? 560 : 218, 392,
    { id: 'dome', s: 1.28, c: '#cbb8a0', c2: '#5a6a9a', layer: 2 });
  heroes.telescope = add(list, 'telescope', variant === 1 ? 560 : 218, 268,
    { id: 'telescope', s: 0.92, c: '#8a6238', c2: '#e8c584', altC2: '#c95d4e', layer: 3 });
  if (variant === 1) {
    heroes.shelf = add(list, 'bookshelf', 150, 420,
      { id: 'shelf', s: 1.05, c: '#c95d4e', c2: '#3f7d8c', layer: 2 });
    heroes.arch = add(list, 'arch', 368, 428,
      { id: 'arch', s: 1.0, c: '#9a8ab0', c2: '#ffd98c', text: 'COMETS', text2: 'MOONS', layer: 2 });
  } else {
    heroes.arch = add(list, 'arch', 520, 428,
      { id: 'arch', s: 1.02, c: '#8a94b8', c2: '#ffd98c', text: 'STARS', text2: 'TIDES', layer: 2 });
  }
  [52, 108, 664, 716, 612].forEach((x, i) => {
    const p = add(list, 'pine', x, 452 + (i % 2) * 26,
      { id: `pine${i + 1}`, s: 1.0 + (i % 3) * 0.16, c: '#3d6a58', c2: '#e8c584', layer: 2 });
    if (i === 0) heroes.pine1 = p;
  });
  heroes.owl = add(list, 'owl', 108, 372,
    { id: 'owl', s: 0.82, c: '#a87c56', c2: '#e8c584', altC: '#8a7290', layer: 4 });
  heroes.stone1 = add(list, 'stone', 330, 540,
    { id: 'stone1', s: 0.95, c: '#8a94a8', c2: '#ffd98c', text: 'IV', text2: 'IX', layer: 3 });
  add(list, 'stone', 404, 552, { s: 0.8, c: '#7a8498', c2: '#ffd98c', text: 'II', layer: 3 });
  add(list, 'stone', 262, 556, { s: 0.72, c: '#98a2b4', c2: '#ffd98c', text: 'VII', layer: 3 });
  heroes.moth = add(list, 'moth', 452, 330,
    { id: 'moth', s: 0.85, c: '#e8d8a8', c2: '#c95d8e', altC2: '#e8a13c', layer: 4 });
  add(list, 'moth', 140, 300, { s: 0.6, c: '#d8c898', c2: '#7a5aa0', layer: 4 });
  heroes.jar = add(list, 'jar', 586, 566,
    { id: 'jar', s: 0.95, c: '#ffe98c', c2: '#7a3b4f', altC2: '#3f7d8c', layer: 4 });
  heroes.mushroom = add(list, 'mushroom', 96, 572,
    { id: 'mushroom', s: 0.92, c: '#c95d4e', c2: '#7a3b4f', altC: '#7a5aa0', layer: 4 });
  add(list, 'mushroom', 164, 590, { s: 0.62, c: '#b07fc9', c2: '#5a4470', layer: 4 });
  heroes.lamp1 = lampRow(list, [212, 700], 556, 0.9)[0];
  heroes.lantern = add(list, 'lantern', 452, 452,
    { id: 'lantern', s: 0.9, c: '#e87f3c', c2: '#7a3b4f', altC2: '#33405c', layer: 4 });
  add(list, 'lantern', 330, 430, { s: 0.72, c: '#c95d8e', c2: '#5a2f45', layer: 4 });
  heroes.bench = add(list, 'bench', 500, 592,
    { id: 'bench', s: 0.88, c: '#6a5638', c2: '#5aa8a0', pat: 1, layer: 4 });
  heroes.cat = add(list, 'cat', 500, 556,
    { id: 'cat', s: 0.7, c: '#3a3f58', c2: '#e8c584', altC2: '#c95d4e', layer: 5 });
  heroes.sign = add(list, 'sign', 648, 586,
    { id: 'sign', s: 0.9, c: '#33405c', c2: '#ffd98c', text: 'VALE', text2: 'PEAK', altC2: '#8fd8c8', layer: 4 });
  heroes.extraStar = add(list, 'star', 392, 168,
    { id: 'extraStar', s: 0.9, c: '#ffe9a8', layer: 0, onlyRight: true });
  heroes.extraMoth = add(list, 'moth', 620, 300,
    { id: 'extraMoth', s: 0.66, c: '#f0e0b0', c2: '#3f7d8c', layer: 4, onlyRight: true });
  return { list, heroes };
}

// -------------------------------------------------------------------- fair
function buildFair(variant, rng) {
  const list = [], heroes = {};
  skyScatter(list, rng, { stars: 46, clouds: 2, cloudC: '#6a76a8' });
  heroes.moon = add(list, 'moon', variant === 0 ? 92 : 668, 92,
    { id: 'moon', s: 1.0, c: '#f2ead8', c2: '#2e3860', layer: 0 });
  heroes.ferris = add(list, 'ferris', variant === 1 ? 196 : 574, 262,
    { id: 'ferris', s: 1.32, c: '#c95d8e', c2: '#e8c584', text: '★', text2: '☾', altC2: '#c95d4e', layer: 1 });
  heroes.carousel = add(list, 'carousel', variant === 1 ? 548 : 196, 430,
    { id: 'carousel', s: 1.06, c: '#c95d4e', c2: '#3f7d8c', altC2: '#e87f3c', layer: 3 });
  houseRow(list, rng, 402, ['#8a7aa8', '#7a6a98', '#98a0c0', '#a88aa0'], 4, 0.72);
  heroes.tent = add(list, 'tent', 392, 452,
    { id: 'tent', s: 0.98, c: '#3f7d8c', c2: '#e8c584', text: 'TEA', text2: 'COCOA', altC2: '#c95d4e', layer: 3 });
  heroes.stall = add(list, 'stall', variant === 1 ? 392 : 700, 512,
    { id: 'stall', s: 0.94, c: '#c95d4e', c2: '#e8a13c', text: 'CANDY', text2: 'NUTS', altC: '#3f7d8c', layer: 3, pat: 1 });
  if (variant === 1) {
    heroes.stall2 = add(list, 'stall', 84, 524,
      { id: 'stall2', s: 0.88, c: '#7fae5a', c2: '#c95d8e', text: 'TOYS', text2: 'BELLS', altC: '#b07fc9', layer: 3 });
  }
  [[44, 470], [716, 452], [316, 486], [472, 478]].forEach(([x, y], i) => {
    const p = add(list, 'pine', x, y,
      { id: `pine${i + 1}`, s: 1.02, c: '#2f5a4c', c2: '#ffd98c', pat: 1, snowy: true, layer: 2 });
    if (i === 2) heroes.pine3 = p;
  });
  add(list, 'bunting', 392, 330, { s: 2.1, c: '#ffd98c', c2: '#c95d8e', layer: 2 });
  heroes.snowman = add(list, 'snowman', variant === 2 ? 640 : 96, 556,
    { id: 'snowman', s: 0.98, c: '#c95d4e', c2: '#33405c', altC: '#3f7d8c', layer: 4 });
  heroes.skater = add(list, 'skater', 330, 566,
    { id: 'skater', s: 0.92, c: '#c95d8e', c2: '#f2ead8', altC2: '#5aa8a0', layer: 4 });
  add(list, 'skater', 486, 580, { s: 0.74, c: '#6a8fc9', c2: '#c95d4e', layer: 4, flip: true });
  heroes.reindeer = add(list, 'reindeer', variant === 0 ? 640 : 120, 566,
    { id: 'reindeer', s: 0.9, c: '#a87c56', c2: '#c95d4e', altC2: '#e8c584', layer: 4 });
  heroes.gift = add(list, 'gift', 548, 592,
    { id: 'gift', s: 0.92, c: '#3f7d8c', c2: '#e8c584', altC2: '#c95d4e', layer: 5 });
  add(list, 'gift', 598, 600, { s: 0.68, c: '#b07fc9', c2: '#ffd98c', layer: 5 });
  heroes.lamp2 = lampRow(list, [150, 612], 540, 0.92)[1];
  heroes.wreath = add(list, 'wreath', 150, 452,
    { id: 'wreath', s: 0.9, c: '#3d7a52', c2: '#c95d4e', altC2: '#e8c584', layer: 4 });
  heroes.sign = add(list, 'sign', 392, 584,
    { id: 'sign', s: 0.92, c: '#7a3b4f', c2: '#ffd98c', text: 'FROSTFAIR', text2: 'ICE FAIR', altC2: '#8fd8c8', layer: 5 });
  heroes.lantern = add(list, 'lantern', 252, 392,
    { id: 'lantern', s: 0.8, c: '#e8a13c', c2: '#7a3b4f', altC2: '#33405c', layer: 4 });
  add(list, 'lantern', 532, 392, { s: 0.8, c: '#5aa8a0', c2: '#2f4a5a', layer: 4 });
  heroes.cat = add(list, 'cat', 700, 592,
    { id: 'cat', s: 0.7, c: '#e8e2d4', c2: '#c95d4e', altC2: '#e8c584', layer: 5 });
  heroes.bench = add(list, 'bench', 196, 598,
    { id: 'bench', s: 0.84, c: '#6a5638', c2: '#c95d8e', pat: 1, layer: 4 });
  heroes.extraGift = add(list, 'gift', 500, 604,
    { id: 'extraGift', s: 0.62, c: '#e8a13c', c2: '#c95d4e', layer: 5, onlyRight: true });
  heroes.extraStar = add(list, 'star', 268, 120,
    { id: 'extraStar', s: 0.95, c: '#ffe9a8', layer: 0, onlyRight: true });
  return { list, heroes };
}

const BUILDERS = { harbor: buildHarbor, market: buildMarket, observatory: buildObservatory, fair: buildFair };

// ------------------------------------------------------------ the chapters
export const CHAPTERS = [
  { name: 'Harbor Dawn', colour: '#e8a13c', event: 'Gull tide at first light' },
  { name: 'Market Noon', colour: '#c95d4e', event: 'Saffron bell at twelve' },
  { name: 'Observatory Dusk', colour: '#8a7fc9', event: 'Comet due after supper' },
  { name: 'Winter Fair Night', colour: '#6ab8d8', event: 'Frost in three nights' },
];

// palette: [sky top, sky mid, sky low, far shore, ground, ground shade, water]
// diffs: [hero, kind, ledger name, parameter?] — two to a line.
export const SCENES = [
  { name: 'Gullwater Harbor', theme: 'harbor', variant: 0, seed: 1101, chapter: 0,
    palette: ['#7fb2d9', '#f2c99a', '#fbe3bb', '#8aa8b8', '#9a7a5a', '#7a5f45', '#4f8fa8'],
    diffs: [['gull3', 'hide', 'the third gull'], ['boat2', 'text', 'the middle sail’s letter'],
      ['crate', 'text', 'the tea crate’s stencil'], ['cat', 'recolor', 'the quay cat’s collar'],
      ['buoy1', 'recolor', 'the harbour buoy'], ['sign', 'text', 'the ferry sign'],
      ['kite', 'recolor', 'the kite’s tail bows']] },
  { name: 'Lantern Quay', theme: 'harbor', variant: 1, seed: 1102, chapter: 0,
    palette: ['#6fa8d8', '#bcd9ea', '#f6e8c8', '#7a9ab0', '#8a6f52', '#6f5740', '#3f7d9c'],
    diffs: [['lighthouse', 'recolor', 'the lighthouse bands'], ['boat1', 'text', 'the first sail’s letter'],
      ['flag', 'text', 'the quay flag’s number'], ['rowboat', 'move', 'the little rowboat', [30, -8]],
      ['pots', 'recolor', 'the quay flowerpots'], ['barrel', 'recolor', 'the big barrel'],
      ['gull5', 'hide', 'the fifth gull'], ['extraGull', 'extra', 'a seventh gull']] },
  { name: 'The Ferry Steps', theme: 'harbor', variant: 2, seed: 1103, chapter: 0,
    palette: ['#3a4470', '#b07a8a', '#f2b88a', '#4a5578', '#6a563f', '#52402e', '#2f5a74'],
    diffs: [['sun', 'scale', 'the rising moon', 0.85], ['balloon', 'recolor', 'the balloon’s stripe'],
      ['boat3', 'recolor', 'the third boat’s hull'], ['sign', 'text', 'the ferry sign'],
      ['cat', 'move', 'the quay cat', [32, 6]], ['buoy2', 'move', 'the outer buoy', [-28, 10]],
      ['lamp1', 'hide', 'the first quay lamp'], ['flag', 'flip', 'the quay flag'],
      ['gull3', 'hide', 'the third gull']] },
  { name: 'Saffron Market', theme: 'market', variant: 0, seed: 2201, chapter: 1,
    palette: ['#79b5e0', '#c4e2f2', '#fdf0d0', '#a8bfae', '#d9b98a', '#c2a273', '#7fc4d8'],
    diffs: [['stall1', 'pat', 'the spice stall’s awning'], ['stall2', 'text', 'the silk stall’s sign'],
      ['tower', 'pat', 'the clocktower’s hands'], ['pumpkin', 'pat', 'the market pumpkin'],
      ['cat', 'recolor', 'the market cat’s collar'], ['umbrella', 'recolor', 'the umbrella’s stripes'],
      ['sign', 'text', 'the noon sign'], ['tree', 'recolor', 'the square tree’s fruit']] },
  { name: 'Clocktower Square', theme: 'market', variant: 1, seed: 2202, chapter: 1,
    palette: ['#8ab8dc', '#f2d9a8', '#fbe8c0', '#b0a88e', '#dcb98c', '#c8a878', '#7fc4d8'],
    diffs: [['fountain', 'recolor', 'the fountain’s orb'], ['stall3', 'text', 'the fruit stall’s sign'],
      ['bench', 'pat', 'the scarf on the bench'], ['pigeon', 'recolor', 'the pigeon’s neck ring'],
      ['gull2', 'hide', 'the second gull'], ['pots', 'hide', 'the corner flowerpots'],
      ['sun', 'scale', 'the noon sun', 0.86], ['extraPigeon', 'extra', 'a third pigeon'],
      ['lamp1', 'hide', 'the square’s lamp']] },
  { name: 'Rooftop Gardens', theme: 'market', variant: 2, seed: 2203, chapter: 1,
    palette: ['#6a9fd0', '#f2c184', '#fbd9a8', '#9a9a86', '#cfa87e', '#b89268', '#7fc4d8'],
    diffs: [['laundry', 'pat', 'the rooftop laundry'], ['chimney', 'pat', 'the chimney smoke'],
      ['windmill', 'pat', 'the windmill sails'], ['stall1', 'text', 'the spice stall’s sign'],
      ['cart', 'recolor', 'the cart’s apples'], ['bench', 'pat', 'the scarf on the bench'],
      ['cat', 'move', 'the market cat', [36, 4]], ['umbrella', 'flip', 'the striped umbrella'],
      ['sign', 'recolor', 'the noon sign'], ['pigeon', 'hide', 'the bold pigeon']] },
  { name: 'Starfall Observatory', theme: 'observatory', variant: 0, seed: 3301, chapter: 2,
    palette: ['#232c52', '#4a4478', '#8a6a92', '#333c66', '#3d4a63', '#2c3750', '#2f5a74'],
    diffs: [['dome', 'pat', 'the observatory slit'], ['telescope', 'recolor', 'the telescope’s front cap'],
      ['owl', 'hide', 'the pine owl'], ['comet', 'hide', 'the evening comet'],
      ['stone1', 'text', 'the standing stone’s rune'], ['jar', 'recolor', 'the firefly jar’s lid'],
      ['mushroom', 'recolor', 'the toadstool cap'], ['moth', 'recolor', 'the moonmoth’s wing spots'],
      ['sign', 'text', 'the vale sign']] },
  { name: 'The Comet Library', theme: 'observatory', variant: 1, seed: 3302, chapter: 2,
    palette: ['#1d2547', '#3d3866', '#6a5583', '#2c3358', '#37425c', '#28324a', '#2f5a74'],
    diffs: [['shelf', 'pat', 'the library shelves'], ['arch', 'text', 'the comet arch'],
      ['planet', 'recolor', 'the planet’s bands'], ['bigStar', 'recolor', 'the great star'],
      ['lantern', 'recolor', 'the path lantern’s caps'], ['bench', 'pat', 'the scarf on the bench'],
      ['cat', 'recolor', 'the library cat’s collar'], ['extraStar', 'extra', 'a new star'],
      ['lamp1', 'hide', 'the path lamp'], ['moth', 'move', 'the moonmoth', [-30, -16]]] },
  { name: 'Moonmoth Vale', theme: 'observatory', variant: 2, seed: 3303, chapter: 2,
    palette: ['#1a2145', '#35406e', '#5a5a8c', '#2a3358', '#33455a', '#26334a', '#2f5a74'],
    diffs: [['moon', 'scale', 'the vale moon', 0.85], ['planet', 'move', 'the ringed planet', [28, 14]],
      ['dome', 'pat', 'the observatory slit'], ['owl', 'recolor', 'the pine owl'],
      ['extraMoth', 'extra', 'a second moonmoth'], ['jar', 'move', 'the firefly jar', [-32, -5]],
      ['mushroom', 'hide', 'the toadstool'], ['stone1', 'scale', 'the standing stone', 1.18],
      ['sign', 'recolor', 'the vale sign'], ['telescope', 'flip', 'the brass telescope'],
      ['bench', 'pat', 'the scarf on the bench']] },
  { name: 'Frostfair Lights', theme: 'fair', variant: 0, seed: 4401, chapter: 3,
    palette: ['#232c52', '#3d4478', '#6a5583', '#333c66', '#dfe8f2', '#c2d2e4', '#a8c8dc'],
    diffs: [['ferris', 'text', 'the great wheel’s hub'], ['snowman', 'recolor', 'the snowman’s scarf'],
      ['tent', 'text', 'the tea tent’s sign'], ['sign', 'text', 'the frostfair sign'],
      ['gift', 'recolor', 'the tall gift’s ribbon'], ['wreath', 'recolor', 'the wreath’s berries'],
      ['skater', 'recolor', 'the first skater’s scarf'], ['pine3', 'pat', 'the snowy pine'],
      ['lantern', 'recolor', 'the fair lantern’s caps'], ['cat', 'hide', 'the fair cat']] },
  { name: 'The Ice Carousel', theme: 'fair', variant: 1, seed: 4402, chapter: 3,
    palette: ['#1d2547', '#35406e', '#5a4a7a', '#2c3358', '#e6eef6', '#c9daea', '#a8c8dc'],
    diffs: [['carousel', 'recolor', 'the carousel trim'], ['stall2', 'text', 'the toy stall’s sign'],
      ['stall', 'pat', 'the candy stall’s awning'], ['reindeer', 'recolor', 'the reindeer’s saddle'],
      ['bench', 'pat', 'the scarf on the bench'], ['extraGift', 'extra', 'a third gift'],
      ['moon', 'scale', 'the fair moon', 0.86], ['lamp2', 'hide', 'the east fair lamp'],
      ['gift', 'move', 'the tall gift’s ribbon', [-28, -4]], ['skater', 'flip', 'the first skater'],
      ['sign', 'recolor', 'the frostfair sign']] },
  { name: 'Midnight Atlas Fair', theme: 'fair', variant: 2, seed: 4403, chapter: 3,
    palette: ['#161d3d', '#2c3358', '#4a4470', '#242c4e', '#d5e2ef', '#b8cbdf', '#a8c8dc'],
    diffs: [['ferris', 'recolor', 'the great wheel’s cabins'], ['carousel', 'flip', 'the carousel horses'],
      ['tent', 'recolor', 'the tea tent’s flag'], ['snowman', 'move', 'the snowman', [30, 3]],
      ['skater', 'move', 'the first skater', [34, -6]], ['gift', 'recolor', 'the tall gift’s ribbon'],
      ['wreath', 'hide', 'the lamp wreath'], ['lantern', 'hide', 'the fair lantern'],
      ['extraStar', 'extra', 'a midnight star'], ['cat', 'recolor', 'the fair cat’s collar'],
      ['sign', 'text', 'the frostfair sign'], ['pine3', 'pat', 'the snowy pine']] },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
const BIG_TYPES = new Set(['ferris', 'carousel', 'dome', 'lighthouse', 'tower', 'windmill', 'arch', 'bookshelf']);

// Where the changed part actually sits, in painter units [dx, dy, radius]:
// a recoloured ribbon is clicked on the ribbon, not anywhere on the gift.
const PART_HITS = {
  'ferris:recolor': [[68, 36, 34], [28, -60, 34]],
  'tent:recolor': [[13, -71, 36]], 'tent:text': [[0, -30, 40]],
  'skater:recolor': [[0, -36, 38]], 'snowman:recolor': [[0, -22, 40]],
  'gift:recolor': [[0, -12, 42]], 'lantern:recolor': [[0, -32, 34], [0, 32, 34]],
  'cat:recolor': [[-20, 8, 34]], 'carousel:recolor': [[-40, -30, 38], [40, -30, 38]],
  'reindeer:recolor': [[0, 2, 40], [60, -20, 32]],
  'telescope:recolor': [[46, -36, 40]], 'moth:recolor': [[-28, -16, 32], [28, -16, 32]],
  'jar:recolor': [[0, -32, 38]], 'fountain:recolor': [[0, -34, 38]],
  'sign:recolor': [[0, -20, 44]], 'sign:text': [[0, -20, 44]],
  'mushroom:recolor': [[0, -16, 42]], 'boat:recolor': [[0, 30, 44]],
  'boat:text': [[17, -16, 40]], 'kite:recolor': [[0, 24, 46]],
  'cart:recolor': [[0, -26, 42]], 'stall:text': [[0, 64, 42]],
  'stall:pat': [[0, -20, 46]], 'flagpole:text': [[20, -52, 38]],
  'arch:text': [[0, -78, 44]], 'dome:pat': [[22, -24, 44]],
  'tower:pat': [[0, -30, 42]], 'chimney:pat': [[10, -68, 42]],
  'windmill:pat': [[0, -44, 48]], 'planet:recolor': [[0, 0, 44]],
  'pigeon:recolor': [[12, -2, 36]], 'rowboat:recolor': [[0, -6, 40]],
};

function resolveDiff(hero, kind, label, param, index) {
  const move = kind === 'move' ? (param || [30, -10]) : [0, 0];
  const r = BIG_TYPES.has(hero.type) ? 66 : Math.max(34, Math.min(56, 30 * hero.s + 18));
  const parts = PART_HITS[`${hero.type}:${kind}`];
  const hits = parts
    ? parts.map(([dx, dy, pr]) => ({ x: hero.x + dx * hero.s, y: hero.y + dy * hero.s, r: pr * hero.s + 8 }))
    : [{ x: hero.x, y: hero.y, r }];
  return {
    id: `diff-${index}`, objId: hero.id, kind, label,
    x: hero.x, y: hero.y, x2: hero.x + move[0], y2: hero.y + move[1],
    r, hits,
    hits2: hits.map((h) => ({ x: h.x + move[0], y: h.y + move[1], r: h.r })),
    param: param ?? null,
  };
}

// Build one scene: objects plus declared differences resolved to heroes.
export function buildScene(def) {
  uid = 0;
  const { list, heroes } = BUILDERS[def.theme](def.variant, mulberry32(def.seed));
  const diffs = def.diffs.map(([key, kind, label, param], i) => {
    const hero = heroes[key];
    if (!hero) throw new Error(`scene ${def.name}: missing hero ${key}`);
    return resolveDiff(hero, kind, label, param, i);
  });
  return { def, objects: list, heroes, diffs };
}

// Endless Atlas remix: same places, fresh differences from offered heroes.
const TYPE_LABELS = {
  boat: 'a fishing boat', cat: 'the resident cat', lamp: 'a lamp', sign: 'a painted sign',
  stall: 'a market stall', tree: 'the old tree', bench: 'the bench', pigeon: 'a pigeon',
  owl: 'the owl', moth: 'a moonmoth', lantern: 'a lantern', gift: 'a wrapped gift',
  snowman: 'the snowman', skater: 'a skater', dome: 'the observatory dome',
  telescope: 'the telescope', ferris: 'the great wheel', carousel: 'the carousel',
  tent: 'the fair tent', lighthouse: 'the lighthouse', tower: 'the clocktower',
  moon: 'the moon', sun: 'the sun', planet: 'the ringed planet', star: 'a bright star',
  jar: 'the firefly jar', mushroom: 'a toadstool', stone: 'a standing stone',
  arch: 'the stone arch', bookshelf: 'the bookshelves', windmill: 'the windmill',
  laundry: 'the laundry line', chimney: 'the chimney', fountain: 'the fountain',
  cart: 'the produce cart', umbrella: 'the umbrella', pumpkin: 'the pumpkin',
  crate: 'a crate', barrel: 'a barrel', buoy: 'a buoy', rowboat: 'the rowboat',
  flagpole: 'the flag', kite: 'the kite', balloon: 'the balloon', bird: 'a gull',
  flowerpot: 'the flowerpots', pine: 'a pine', wreath: 'the wreath',
  reindeer: 'the reindeer', comet: 'the comet',
};
const PAT_TYPES = new Set(['house', 'stall', 'tower', 'dome', 'pine', 'bench', 'laundry', 'chimney', 'windmill', 'pumpkin', 'bookshelf', 'bunting']);

export function buildRemix(def, seed, count = 9) {
  uid = 0;
  const { list, heroes } = BUILDERS[def.theme](def.variant, mulberry32(def.seed));
  const remixRng = mulberry32(seed);
  const shuffled = Object.values(heroes).filter((h) => !h.onlyRight);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(remixRng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const diffs = [];
  for (const hero of shuffled) {
    if (diffs.length >= count) break;
    const kinds = ['hide', 'move', 'scale'];
    if (hero.altC) kinds.push('recolor', 'recolor');
    if (hero.text2) kinds.push('text');
    if (PAT_TYPES.has(hero.type)) kinds.push('pat');
    const kind = pick(remixRng, kinds);
    const param = kind === 'move'
      ? [Math.round((remixRng() - 0.5) * 72), Math.round((remixRng() - 0.5) * 36)]
      : kind === 'scale' ? (remixRng() > 0.5 ? 1.2 : 0.84) : null;
    diffs.push(resolveDiff(hero, kind, TYPE_LABELS[hero.type] || 'something', param, diffs.length));
  }
  return { def, objects: list, heroes, diffs };
}
