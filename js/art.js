// うんちの絵柄。形 × 色 × 表情 × 小物 の組み合わせを SVG 文字列として描く。
const INK = '#3b2216';

const COLORS = {
  brown: ['#a5673a', '#c98d5c'],
  choco: ['#6b3f2a', '#90604a'],
  gold: ['#f5bd1f', '#ffe27a'],
  pink: ['#f58bb0', '#ffc0d6'],
  green: ['#6fb23c', '#a5d977'],
  blue: ['#4a9be0', '#94cbf7'],
  purple: ['#9a6bd0', '#c8a6ee'],
  white: ['#f4efe6', '#ffffff'],
  black: ['#4b4a55', '#7b7a88'],
  red: ['#e2493b', '#fa8d80'],
  orange: ['#f08a2c', '#ffbd7d'],
  mint: ['#5fcbb0', '#a9ecdb'],
};

const line = (d, w = 3.5, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const blob = (d, fill, w = 3.5) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const dot = (x, y, r, fill = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ball = (x, y, r, fill) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>`;
const tier = (x, y, w, h, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>`;

// top: 小物をのせる位置 / face: [中心x, 目y, 目の間隔の半分, 口y]
const SHAPES = {
  // 定番の3段巻き
  swirl: {
    top: [51, 26], face: [50, 55, 13, 76],
    draw: ([c, h]) =>
      blob('M31 50C26 34 47 34 48 18C62 24 74 36 69 50Z', c) + tier(21, 42, 58, 27, c)
      + tier(9, 64, 82, 27, c) + line('M20 73Q24 70 30 70M31 48Q34 46 38 46', 4, h),
  },
  // 細長いソフトクリーム型
  soft: {
    top: [51, 19], face: [50, 56, 10, 72],
    draw: ([c, h]) =>
      blob('M38 32C34 22 49 22 50 9C60 15 66 24 62 32Z', c) + tier(32, 27, 36, 20, c)
      + tier(27, 43, 46, 22, c) + tier(22, 61, 56, 20, c) + tier(26, 77, 48, 16, c)
      + line('M40 32H45M31 67Q33 66 36 66', 4, h),
  },
  // 横たわる一本
  log: {
    top: [44, 40], face: [50, 57, 13, 69],
    draw: ([c, h]) =>
      blob('M20 42C34 34 44 42 54 38C68 33 84 36 91 48C97 62 88 76 74 78C62 80 54 84 40 84C22 88 6 80 6 63C6 52 12 45 20 42Z', c)
      + line('M17 53Q22 48 30 48', 4, h) + line('M77 45Q84 51 83 59M14 70Q20 75 27 76', 3),
  },
  // コロコロ
  pellets: {
    top: [50, 32], face: [50, 55, 10, 67],
    draw: ([c, h]) =>
      ball(20, 76, 13, c) + ball(80, 77, 13, c) + ball(17, 51, 10, c) + ball(84, 52, 10, c)
      + ball(50, 59, 28, c) + ball(37, 86, 9, c) + ball(64, 87, 9, c)
      + line('M31 50Q34 42 41 39M12 74Q13 70 17 69M73 74Q74 71 77 70', 4, h),
  },
  // べちゃっと広がる
  splat: {
    top: [50, 41], face: [50, 58, 14, 71],
    draw: ([c, h]) =>
      blob('M24 50C30 38 42 46 50 39C60 34 68 42 72 48C82 42 96 50 88 60C99 66 94 80 82 78C80 92 64 90 60 83C52 92 40 92 37 83C28 94 12 88 17 77C2 78 1 63 12 60C8 50 16 45 24 50Z', c)
      + ball(12, 38, 5, c) + ball(88, 37, 6, c) + line('M21 61Q24 55 31 55', 4, h),
  },
  // しずく型
  drop: {
    top: [51, 24], face: [50, 60, 13, 75],
    draw: ([c, h]) =>
      blob('M52 12C52 34 88 42 88 68C88 86 72 91 50 91C28 91 12 86 12 68C12 44 46 38 52 12Z', c)
      + line('M22 66Q22 56 31 50', 4, h),
  },
  // まっすぐ立つ一本
  stick: {
    top: [50, 17], face: [50, 42, 9, 55],
    draw: ([c, h]) =>
      blob('M32 28C32 8 68 8 68 28C71 38 66 46 69 56C72 68 66 74 69 82C69 95 31 95 31 82C28 72 34 66 31 56C28 44 34 40 32 28Z', c)
      + line('M39 27Q41 20 47 19', 4, h) + line('M32 67Q38 71 44 69M68 77Q62 81 56 79', 3),
  },
  // とぐろを上から見たうずまき
  coil: {
    top: [50, 23], face: [50, 52, 9, 63],
    draw: ([c, h]) =>
      ball(50, 56, 36, c) + blob('M78 77C86 92 96 90 95 79C94 70 88 70 84 64Z', c)
      + line('M24 68C14 40 40 24 60 32C82 42 80 76 54 79C34 80 26 62 32 50', 3.5)
      + line('M21 46Q26 33 37 28', 4, h),
  },
};

const eyes = (f) => [[f[0] - f[2], f[1]], [f[0] + f[2], f[1]]];
const white = ([x, y], r = 6.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
const smile = ([x, , , y], w = 8, d = 6) => line(`M${x - w} ${y - 2}Q${x} ${y + d} ${x + w} ${y - 2}`, 3.2);
const openMouth = ([x, , , y]) =>
  `<path d="M${x - 9} ${y - 4}H${x + 9}Q${x + 7} ${y + 7} ${x} ${y + 7}Q${x - 7} ${y + 7} ${x - 9} ${y - 4}Z" fill="#c22f3c" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
const star = (x, y, r, fill, w = 2) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.48 : r;
    return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${p}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
};
const heart = (x, y, s, fill, w = 2) =>
  `<path d="M${x} ${y + s}C${x - s * 1.9} ${y - s * 0.3} ${x - s * 0.8} ${y - s * 1.5} ${x} ${y - s * 0.4}C${x + s * 0.8} ${y - s * 1.5} ${x + s * 1.9} ${y - s * 0.3} ${x} ${y + s}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;

const FACES = {
  smile: (f) => eyes(f).map((e) => white(e) + dot(e[0], e[1], 3.4)).join('') + smile(f),
  laugh: (f) => eyes(f).map(([x, y]) => line(`M${x - 6} ${y + 3}Q${x} ${y - 7} ${x + 6} ${y + 3}`)).join('') + openMouth(f),
  angry: (f) => eyes(f).map((e) => white(e) + dot(e[0], e[1] + 1, 3.2)).join('')
    + line(`M${f[0] - f[2] - 8} ${f[1] - 11}L${f[0] - f[2] + 6} ${f[1] - 5}M${f[0] + f[2] + 8} ${f[1] - 11}L${f[0] + f[2] - 6} ${f[1] - 5}`, 4)
    + line(`M${f[0] - 8} ${f[3] + 3}Q${f[0]} ${f[3] - 6} ${f[0] + 8} ${f[3] + 3}`, 3.2),
  cry: (f) => eyes(f).map(([x, y]) =>
    `<path d="M${x - 4} ${y}V${y + 20}Q${x} ${y + 25} ${x + 4} ${y + 20}V${y}Z" fill="#8fdcff" stroke="${INK}" stroke-width="1.8"/>`
    + line(`M${x - 7} ${y - 3}Q${x} ${y + 5} ${x + 7} ${y - 3}`)).join('')
    + `<ellipse cx="${f[0]}" cy="${f[3]}" rx="4" ry="5" fill="${INK}"/>`,
  sleep: (f) => eyes(f).map(([x, y]) => line(`M${x - 6} ${y}Q${x} ${y + 6} ${x + 6} ${y}`)).join('')
    + dot(f[0], f[3], 3)
    + `<circle cx="${f[0] + 10}" cy="${f[3] - 1}" r="7" fill="#d9f3ff" fill-opacity=".9" stroke="${INK}" stroke-width="2"/>`,
  love: (f) => eyes(f).map(([x, y]) => heart(x, y, 7, '#ff3d68')).join('') + smile(f),
  dizzy: (f) => eyes(f).map(([x, y]) => line(`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`, 4)).join('')
    + line(`M${f[0] - 10} ${f[3]}q3.3 -6 6.6 0t6.6 0t6.6 0`, 3),
  wink: (f) => {
    const [a, b] = eyes(f);
    return white(a) + dot(a[0], a[1], 3.4) + line(`M${b[0] - 6} ${b[1] - 4}L${b[0] + 4} ${b[1]}L${b[0] - 6} ${b[1] + 4}`)
      + smile(f)
      + `<path d="M${f[0]} ${f[3] + 1}h7v5a3.5 3.5 0 0 1 -7 0Z" fill="#ff6f86" stroke="${INK}" stroke-width="2"/>`;
  },
  shock: (f) => eyes(f).map((e) => white(e, 8) + dot(e[0], e[1], 2)).join('')
    + `<ellipse cx="${f[0]}" cy="${f[3] + 2}" rx="5" ry="6.5" fill="${INK}"/>`,
  cool: ([x, y, g, m]) =>
    `<path d="M${x - g - 10} ${y - 6}H${x + g + 10}L${x + g + 7} ${y + 6}Q${x + g} ${y + 10} ${x + 4} ${y + 5}L${x} ${y - 1}L${x - 4} ${y + 5}Q${x - g} ${y + 10} ${x - g - 7} ${y + 6}Z" fill="#17151c" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`
    + line(`M${x - g - 3} ${y - 1}l4 -2M${x + g - 3} ${y - 1}l4 -2`, 2.5, '#fff') + line(`M${x - 5} ${m}Q${x + 3} ${m + 4} ${x + 8} ${m - 3}`, 3.2),
  cat: (f) => eyes(f).map(([x, y]) => dot(x, y, 4.2) + dot(x + 1.4, y - 1.4, 1.4, '#fff')).join('')
    + line(`M${f[0] - 8} ${f[3] - 3}Q${f[0] - 4} ${f[3] + 4} ${f[0]} ${f[3] - 3}Q${f[0] + 4} ${f[3] + 4} ${f[0] + 8} ${f[3] - 3}`, 3)
    + `<g opacity=".8">${dot(f[0] - f[2] - 6, f[3] - 5, 4, '#ff7d92')}${dot(f[0] + f[2] + 6, f[3] - 5, 4, '#ff7d92')}</g>`,
  star: (f) => eyes(f).map(([x, y]) => star(x, y, 9, '#fff36b')).join('') + openMouth(f),
  cyclops: ([x, y, , m]) => white([x, y], 12) + dot(x, y, 6) + dot(x + 2, y - 2, 2, '#fff') + line(`M${x - 6} ${m + 3}H${x + 6}`, 3.2),
};

// 小物は「のせる位置」を原点(0,0)として描く
const ITEMS = {
  none: () => '',
  crown: () => blob('M-17 2L-20 -17L-9 -8L0 -22L9 -8L20 -17L17 2Z', '#ffd93b', 3) + dot(0, -4, 3, '#e2493b'),
  ribbon: () => blob('M0 -5L-19 -16V7ZM0 -5L19 -16V7Z', '#ff4f7e', 3) + ball(0, -5, 5, '#ff9db6'),
  straw: () => `<ellipse cx="0" cy="0" rx="28" ry="7" fill="#f3cf6b" stroke="${INK}" stroke-width="3"/>`
    + blob('M-15 -1C-15 -23 15 -23 15 -1Z', '#f3cf6b', 3) + line('M-14 -5Q0 -1 14 -5', 5, '#d43d2f'),
  party: () => blob('M-14 3L2 -28L15 3Q0 8 -14 3Z', '#53c7f0', 3) + line('M-8 -6L10 0M-3 -16L7 -11', 3.5, '#ffe14d') + dot(2, -28, 5, '#ff4f7e'),
  flower: () => [0, 72, 144, 216, 288].map((a) =>
    `<ellipse cx="0" cy="-9" rx="6" ry="8" fill="#fff" stroke="${INK}" stroke-width="2.2" transform="translate(0 -8) rotate(${a})"/>`).join('')
    + `<circle cx="0" cy="-8" r="5" fill="#ffc31f" stroke="${INK}" stroke-width="2"/>`,
  halo: () => `<ellipse cx="0" cy="-15" rx="20" ry="6" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="0" cy="-15" rx="20" ry="6" fill="none" stroke="#ffe14d" stroke-width="4"/>`,
  horns: () => blob('M-10 5C-26 2 -27 -12 -23 -20C-19 -10 -12 -8 -5 -5ZM10 5C26 2 27 -12 23 -20C19 -10 12 -8 5 -5Z', '#d92b3a', 3),
  sprout: () => line('M0 4V-10', 4) + blob('M0 -9C-4 -24 -20 -22 -24 -16C-18 -6 -8 -5 0 -9ZM0 -9C4 -24 20 -22 24 -16C18 -6 8 -5 0 -9Z', '#7ed348', 3),
  tophat: () => blob('M-13 -1V-26H13V-1Z', '#2b2a38', 3) + `<rect x="-13" y="-10" width="26" height="6" fill="#e2493b"/>` + tier(-23, -4, 46, 8, '#2b2a38'),
  cherry: () => line('M0 -8Q2 -20 12 -24', 3) + ball(0, -3, 9, '#e8203f') + dot(-3, -6, 2.4, '#fff'),
  candle: () => `<rect x="-5" y="-16" width="10" height="20" fill="#fff" stroke="${INK}" stroke-width="2.8"/>`
    + line('M-4 -7L4 -11M-4 0L4 -4', 2.5, '#ff4f7e') + blob('M0 -32C8 -22 6 -17 0 -17C-6 -17 -8 -22 0 -32Z', '#ff9a1f', 2.5),
  antenna: () => line('M-5 3L-15 -16M5 3L15 -16', 3.2) + ball(-15, -18, 5, '#9bf03e') + ball(15, -18, 5, '#9bf03e'),
  santa: () => blob('M-17 0C-14 -24 8 -30 26 -10L18 -5Q14 -10 12 -9L16 0Z', '#e2342f', 3) + ball(25, -8, 6, '#fff') + tier(-21, -5, 42, 10, '#fff'),
  roll: () => blob('M10 -14H20V12L15 9L10 12Z', '#fff', 2.8) + blob('M-16 -22H13V0H-16Z', '#fff', 2.8)
    + `<ellipse cx="14" cy="-11" rx="6" ry="11" fill="#fff" stroke="${INK}" stroke-width="2.8"/><ellipse cx="14" cy="-11" rx="2" ry="4" fill="#c79a6b"/>`,
  flies: () => [[-32, -4], [30, -12], [-12, -16]].map(([x, y]) =>
    `<g transform="translate(${x} ${y})"><ellipse cx="-4" cy="-4" rx="5" ry="3" fill="#dff4ff" stroke="${INK}" stroke-width="1.5" transform="rotate(35 -4 -4)"/><ellipse cx="4" cy="-4" rx="5" ry="3" fill="#dff4ff" stroke="${INK}" stroke-width="1.5" transform="rotate(-35 4 -4)"/>${dot(0, 0, 4)}</g>`).join(''),
  steam: () => line('M-28 6q-7 -7 0 -13t0 -13M28 6q-7 -7 0 -13t0 -13', 4.5, '#8a9aa0'),
  sparkle: () => star(-33, -2, 9, '#ffe14d') + star(33, -8, 11, '#ffe14d') + star(-20, -14, 6, '#ffe14d'),
};

const design = (name, shape, color, face, item) => ({ name, shape, color, face, item });

export const DESIGNS = [
  design('いつものうんち', 'swirl', 'brown', 'smile', 'none'),
  design('王さまうんち', 'swirl', 'gold', 'laugh', 'crown'),
  design('リボンうんち', 'swirl', 'pink', 'love', 'ribbon'),
  design('天使うんち', 'swirl', 'white', 'sleep', 'halo'),
  design('悪魔うんち', 'swirl', 'black', 'angry', 'horns'),
  design('宇宙人うんち', 'swirl', 'green', 'cyclops', 'antenna'),
  design('ソフトうんち', 'soft', 'choco', 'cat', 'cherry'),
  design('誕生日うんち', 'soft', 'white', 'laugh', 'candle'),
  design('新芽うんち', 'soft', 'mint', 'smile', 'sprout'),
  design('おこりんぼうんち', 'soft', 'red', 'angry', 'steam'),
  design('花つきうんち', 'soft', 'purple', 'wink', 'flower'),
  design('紳士な一本', 'log', 'choco', 'cool', 'tophat'),
  design('ハエまみれの一本', 'log', 'brown', 'dizzy', 'flies'),
  design('麦わらの一本', 'log', 'orange', 'laugh', 'straw'),
  design('ねむい一本', 'log', 'blue', 'sleep', 'none'),
  design('きらきらの一本', 'log', 'gold', 'star', 'sparkle'),
  design('ころころうんち', 'pellets', 'choco', 'shock', 'none'),
  design('いちごころころ', 'pellets', 'pink', 'cat', 'sprout'),
  design('王さまころころ', 'pellets', 'purple', 'cool', 'crown'),
  design('パーティーころころ', 'pellets', 'orange', 'star', 'party'),
  design('べちゃうんち', 'splat', 'brown', 'cry', 'none'),
  design('毒べちゃうんち', 'splat', 'green', 'dizzy', 'steam'),
  design('海べちゃうんち', 'splat', 'blue', 'laugh', 'ribbon'),
  design('鬼べちゃうんち', 'splat', 'red', 'cyclops', 'horns'),
  design('しずくうんち', 'drop', 'blue', 'cry', 'sprout'),
  design('サンタうんち', 'drop', 'brown', 'wink', 'santa'),
  design('みかんうんち', 'drop', 'orange', 'smile', 'flower'),
  design('おばけうんち', 'drop', 'white', 'shock', 'flies'),
  design('紙のせうんち', 'drop', 'mint', 'cat', 'roll'),
  design('のっぽうんち', 'stick', 'brown', 'love', 'halo'),
  design('のっぽサンタ', 'stick', 'green', 'angry', 'santa'),
  design('のっぽ紳士', 'stick', 'purple', 'laugh', 'tophat'),
  design('うずまきうんち', 'coil', 'pink', 'dizzy', 'party'),
  design('うずまき番長', 'coil', 'black', 'cool', 'straw'),
  design('うずまき長者', 'coil', 'gold', 'sleep', 'roll'),
];

const svg = (body) =>
  `<svg viewBox="-4 -13 108 112" aria-hidden="true" focusable="false">${body}</svg>`;

export function renderDesign(index) {
  const d = DESIGNS[index];
  const { top, face, draw } = SHAPES[d.shape];
  return svg(
    draw(COLORS[d.color])
    + FACES[d.face](face)
    + `<g transform="translate(${top[0]} ${top[1]})">${ITEMS[d.item]()}</g>`,
  );
}

/** 中央の飾りカード用のトイレ */
export function renderSpare() {
  return svg(
    blob('M24 2H76V40H24Z', '#fff') + line('M34 12H42', 4)
    + blob('M30 62H70L66 90H34Z', '#fff')
    + `<ellipse cx="50" cy="54" rx="34" ry="17" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`
    + `<ellipse cx="50" cy="54" rx="22" ry="9" fill="#7cc9e8" stroke="${INK}" stroke-width="3"/>`,
  );
}
