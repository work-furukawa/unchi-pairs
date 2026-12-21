import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, createDeck, createGame, tap } from '../js/game.js';

test('難易度ごとの枚数と縦横の列数', () => {
  assert.deepEqual(
    LEVELS.map(({ id, short, long }) => [id, short, long]),
    [['easy', 4, 4], ['normal', 5, 5], ['hard', 5, 7], ['super', 7, 7], ['hell', 7, 10]],
  );
});

for (const { id, short, long } of LEVELS) {
  test(`${id}: 全絵柄がちょうど2枚、奇数なら中央だけ余る`, () => {
    const count = short * long;
    const deck = createDeck(count, 35);
    assert.equal(deck.length, count);
    const seen = new Map();
    deck.forEach((d, i) => {
      if (d === null) {
        assert.equal(count % 2, 1);
        assert.equal(i, (count - 1) / 2);
      } else {
        assert.ok(d >= 0 && d < 35);
        seen.set(d, (seen.get(d) ?? 0) + 1);
      }
    });
    assert.equal(seen.size, Math.floor(count / 2));
    assert.ok([...seen.values()].every((n) => n === 2));
  });
}

test('絵柄が足りなければエラー', () => {
  assert.throws(() => createDeck(16, 7));
});

test('違う絵柄なら選択が消え、次のタップは1枚目になる', () => {
  const game = createGame([0, 1, 0, 1]);
  assert.equal(tap(game, 0), 'selected');
  assert.equal(tap(game, 1), 'miss');
  assert.equal(game.selected, null);
  assert.equal(tap(game, 2), 'selected');
});

test('同じカードの再タップは選択解除で、ペアにはならない', () => {
  const game = createGame([0, 0]);
  tap(game, 0);
  assert.equal(tap(game, 0), 'deselected');
  assert.equal(game.matched.size, 0);
});

test('ペアは消え、最後のペアで clear', () => {
  const game = createGame([0, 1, 0, 1]);
  tap(game, 0);
  assert.equal(tap(game, 2), 'match');
  tap(game, 1);
  assert.equal(tap(game, 3), 'clear');
});

test('消えたカードと中央の飾りカードは選択に影響しない', () => {
  const game = createGame([0, 0, null, 1, 1]);
  tap(game, 0);
  tap(game, 1);
  tap(game, 3);
  assert.equal(tap(game, 0), 'ignored');
  assert.equal(tap(game, 2), 'ignored');
  assert.equal(game.selected, 3);
  assert.equal(tap(game, 4), 'clear');
});
