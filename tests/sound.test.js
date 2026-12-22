import test from 'node:test';
import assert from 'node:assert/strict';
import { BGM, createSound } from '../js/sound.js';

const fakeStorage = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
};

/** 鳴らした音の数だけ数える AudioContext の代役 */
function fakeAudio() {
  const log = { contexts: 0, started: 0 };
  const param = () => ({
    value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
  });
  const node = (extra) => ({ connect: (to) => to, disconnect() {}, ...extra });
  class Context {
    constructor() { log.contexts++; this.currentTime = 0; this.state = 'running'; this.destination = node(); }
    createGain() { return node({ gain: param() }); }
    createBiquadFilter() { return node({ frequency: param() }); }
    createOscillator() {
      return node({ frequency: param(), start() { log.started++; }, stop() {} });
    }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
  }
  return { Context, log };
}

test('最初はON、切り替えは保存されて次回も有効', () => {
  const storage = fakeStorage();
  const { Context } = fakeAudio();
  const sound = createSound({ storage, AudioContext: Context });
  assert.equal(sound.enabled, true);
  assert.equal(sound.toggle(), false);
  assert.equal(createSound({ storage, AudioContext: Context }).enabled, false);
  assert.equal(sound.toggle(), true);
  assert.equal(createSound({ storage, AudioContext: Context }).enabled, true);
});

test('タップ・ペア・ミス・カウントダウンで音が鳴る', () => {
  for (const name of ['tap', 'match', 'miss', 'count', 'go']) {
    const { Context, log } = fakeAudio();
    createSound({ storage: fakeStorage(), AudioContext: Context }).play(name);
    assert.ok(log.started > 0, name);
  }
});

test('OFFなら効果音もBGMも鳴らない。プレイ中にONへ戻すとBGMが始まる', () => {
  const { Context, log } = fakeAudio();
  const sound = createSound({ storage: fakeStorage({ 'unchi-pairs:sound': 'off' }), AudioContext: Context });
  sound.startBgm();
  sound.play('tap');
  assert.equal(log.started, 0);
  sound.toggle();
  assert.ok(log.started > 0);
  sound.stopBgm();
});

test('BGMを止めた後にONへ切り替えても、BGMは始まらない', () => {
  const { Context, log } = fakeAudio();
  const sound = createSound({ storage: fakeStorage(), AudioContext: Context });
  sound.startBgm();
  sound.stopBgm();
  sound.toggle();
  const before = log.started;
  sound.toggle();
  assert.equal(log.started, before);
});

test('音や保存が使えない環境でも例外を出さない', () => {
  class Broken { constructor() { throw new Error('x'); } }
  const storage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  for (const AudioContext of [undefined, Broken]) {
    const sound = createSound({ storage, AudioContext });
    sound.startBgm();
    sound.play('tap');
    sound.toggle();
    sound.toggle();
    sound.stopBgm();
  }
  assert.equal(createSound({ storage: null, AudioContext: undefined }).supported, false);
});

test('BGMはメロディと伴奏の長さがそろっている', () => {
  assert.equal(BGM.melody.length, 64);
  assert.equal(BGM.bass.length, 64);
});
