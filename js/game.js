// short / long は盤面の短辺・長辺の枚数。縦長画面では short が列数、横長画面では long が列数になる。
export const LEVELS = [
  { id: 'easy', short: 4, long: 4 },
  { id: 'normal', short: 5, long: 5 },
  { id: 'hard', short: 5, long: 7 },
  { id: 'super', short: 7, long: 7 },
  { id: 'hell', short: 7, long: 10 },
];

function shuffle(items, rng) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 絵柄番号の配列を返す。枚数が奇数なら中央は null（選べない飾りカード）。 */
export function createDeck(count, designCount, rng = Math.random) {
  const pairs = Math.floor(count / 2);
  if (pairs > designCount) throw new Error(`絵柄が足りません: ${pairs}種必要、${designCount}種のみ`);
  const chosen = shuffle(Array.from({ length: designCount }, (_, i) => i), rng).slice(0, pairs);
  const deck = shuffle([...chosen, ...chosen], rng);
  if (count % 2 === 1) deck.splice(pairs, 0, null);
  return deck;
}

export function createGame(deck) {
  return { deck, selected: null, matched: new Set() };
}

/** @returns {'ignored'|'selected'|'deselected'|'miss'|'match'|'clear'} */
export function tap(game, index) {
  const { deck, matched, selected } = game;
  if (deck[index] == null || matched.has(index)) return 'ignored';
  if (selected === null) {
    game.selected = index;
    return 'selected';
  }
  game.selected = null;
  if (selected === index) return 'deselected';
  if (deck[selected] !== deck[index]) return 'miss';
  matched.add(selected).add(index);
  return matched.size === deck.filter((d) => d !== null).length ? 'clear' : 'match';
}
