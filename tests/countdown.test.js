import test from 'node:test';
import assert from 'node:assert/strict';
import { startCountdown, COUNTDOWN_STEPS, STEP_MS } from '../js/countdown.js';

test('3, 2, 1 を一定間隔で出し、その次に GO', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const log = [];
  startCountdown({ onStep: (label) => log.push(label), onGo: () => log.push('GO') });
  assert.deepEqual(COUNTDOWN_STEPS, ['3', '2', '1']);
  assert.deepEqual(log, ['3']); // 1つめはすぐ出す
  t.mock.timers.tick(STEP_MS - 1);
  assert.deepEqual(log, ['3']);
  t.mock.timers.tick(1);
  assert.deepEqual(log, ['3', '2']);
  t.mock.timers.tick(STEP_MS);
  assert.deepEqual(log, ['3', '2', '1']);
  t.mock.timers.tick(STEP_MS);
  assert.deepEqual(log, ['3', '2', '1', 'GO']);
  t.mock.timers.tick(STEP_MS * 5);
  assert.equal(log.length, 4);
});

test('途中で止めたら、その後は何も呼ばれない', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const log = [];
  const cancel = startCountdown({ onStep: (label) => log.push(label), onGo: () => log.push('GO') });
  t.mock.timers.tick(STEP_MS);
  cancel();
  cancel(); // 2回呼んでも問題ない
  t.mock.timers.tick(STEP_MS * 5);
  assert.deepEqual(log, ['3', '2']);
});
