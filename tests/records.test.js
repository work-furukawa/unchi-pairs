import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecords, formatTime } from '../js/records.js';

const fakeStorage = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
};

test('タイム表示', () => {
  assert.equal(formatTime(0), '0.00');
  assert.equal(formatTime(9876), '9.87');
  assert.equal(formatTime(62340), '1:02.34');
  assert.equal(formatTime(59999), '59.99');
});

test('初回と短縮時だけベスト更新、難易度別に保存', () => {
  const storage = fakeStorage();
  const records = createRecords(storage);
  assert.equal(records.get('easy'), null);
  assert.deepEqual(records.submit('easy', 10000), { time: 10000, previous: null, isBest: true });
  assert.equal(records.submit('easy', 12000).isBest, false);
  assert.deepEqual(records.submit('easy', 9000), { time: 9000, previous: 10000, isBest: true });
  assert.equal(records.get('hell'), null);
  assert.equal(createRecords(storage).get('easy'), 9000);
});

test('表示上の同タイムは更新扱いしない', () => {
  const records = createRecords(fakeStorage());
  records.submit('easy', 10009);
  assert.equal(records.submit('easy', 10001).isBest, false);
});

test('壊れた値は記録なしとして扱う', () => {
  for (const bad of ['abc', '', '-5', 'NaN', 'Infinity']) {
    assert.equal(createRecords(fakeStorage({ 'unchi-pairs:best:easy': bad })).get('easy'), null);
  }
});

test('保存できない環境でもページを開いている間は覚えている', () => {
  const broken = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  for (const storage of [broken, null]) {
    const records = createRecords(storage);
    assert.equal(records.submit('easy', 5000).isBest, true);
    assert.equal(records.get('easy'), 5000);
  }
});
