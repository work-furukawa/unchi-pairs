// 効果音とBGM。音源ファイルは使わず Web Audio で合成する。
const KEY = 'unchi-pairs:sound';

// 8分音符 × 64（8小節）のループ。数値は MIDI ノート番号、0 は休み
export const BGM = {
  stepSec: 60 / 126 / 2,
  melody: [
    72, 0, 76, 0, 79, 0, 76, 0, 77, 76, 74, 0, 71, 0, 67, 0,
    69, 0, 72, 0, 76, 0, 72, 0, 74, 72, 71, 0, 67, 0, 0, 0,
    72, 0, 76, 0, 79, 0, 76, 0, 81, 79, 77, 0, 74, 0, 77, 0,
    76, 0, 72, 0, 74, 0, 71, 0, 72, 0, 67, 0, 72, 0, 0, 0,
  ],
  bass: [
    48, 0, 55, 0, 52, 0, 55, 0, 43, 0, 50, 0, 47, 0, 50, 0,
    45, 0, 52, 0, 48, 0, 52, 0, 43, 0, 50, 0, 47, 0, 50, 0,
    48, 0, 55, 0, 52, 0, 55, 0, 41, 0, 48, 0, 45, 0, 48, 0,
    43, 0, 50, 0, 43, 0, 47, 0, 48, 0, 43, 0, 48, 0, 0, 0,
  ],
};
const LOOKAHEAD_SEC = 0.25;
const TICK_MS = 80;

const hz = (note) => 440 * 2 ** ((note - 69) / 12);

export function createSound({ storage, AudioContext }) {
  let enabled = true;
  try {
    enabled = storage.getItem(KEY) !== 'off';
  } catch { /* 読めなければ既定のON */ }

  let ctx = null;
  let bgmWanted = false; // OFFの間も「プレイ中か」を覚えておき、ONに戻したら再開する
  let bgm = null;

  /** ブラウザの制限により、最初の呼び出しはユーザー操作の中で行う必要がある */
  function context() {
    if (!enabled || !AudioContext) return null;
    try {
      ctx ??= new AudioContext();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  function note(c, out, { type = 'sine', from, to = from, at = c.currentTime, length, volume }) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  const EFFECTS = {
    // ポコッ
    tap: (c) => note(c, c.destination, { from: 380, to: 720, length: 0.08, volume: 0.28 }),
    // ピコーン
    match: (c) => {
      const t = c.currentTime;
      note(c, c.destination, { type: 'triangle', from: hz(84), at: t, length: 0.12, volume: 0.26 });
      note(c, c.destination, { type: 'triangle', from: hz(91), at: t + 0.08, length: 0.35, volume: 0.26 });
    },
    // カウントダウンの「ピッ」
    count: (c) => note(c, c.destination, { type: 'triangle', from: hz(76), length: 0.15, volume: 0.25 }),
    // GO! の「ポーン」
    go: (c) => note(c, c.destination, { type: 'triangle', from: hz(88), length: 0.5, volume: 0.28 }),
    // ブブッ
    miss: (c) => {
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 700;
      filter.connect(c.destination);
      const t = c.currentTime;
      note(c, filter, { type: 'sawtooth', from: 130, to: 95, at: t, length: 0.09, volume: 0.4 });
      note(c, filter, { type: 'sawtooth', from: 115, to: 65, at: t + 0.1, length: 0.2, volume: 0.4 });
    },
  };

  function schedule() {
    const { out } = bgm;
    // タブが裏に回るなどで遅れたら、溜まった音を一気に鳴らさず現在から続ける
    if (bgm.nextAt < ctx.currentTime) bgm.nextAt = ctx.currentTime + 0.05;
    while (bgm.nextAt < ctx.currentTime + LOOKAHEAD_SEC) {
      const at = bgm.nextAt;
      const melody = BGM.melody[bgm.step];
      const bass = BGM.bass[bgm.step];
      if (melody) note(ctx, out, { type: 'square', from: hz(melody), at, length: 0.16, volume: 0.035 });
      if (bass) note(ctx, out, { type: 'triangle', from: hz(bass), at, length: 0.2, volume: 0.13 });
      bgm.step = (bgm.step + 1) % BGM.melody.length;
      bgm.nextAt += BGM.stepSec;
    }
  }

  function silenceBgm() {
    if (!bgm) return;
    clearInterval(bgm.timer);
    bgm.out.disconnect(); // 予約済みの音もここで止まる
    bgm = null;
  }

  function startBgm() {
    bgmWanted = true;
    silenceBgm();
    const c = context();
    if (!c) return;
    const out = c.createGain();
    out.connect(c.destination);
    bgm = { out, step: 0, nextAt: c.currentTime + 0.05, timer: 0 };
    schedule();
    bgm.timer = setInterval(schedule, TICK_MS);
  }

  function stopBgm() {
    bgmWanted = false;
    silenceBgm();
  }

  function play(name) {
    const c = context();
    if (c) EFFECTS[name](c);
  }

  function toggle() {
    enabled = !enabled;
    try {
      storage.setItem(KEY, enabled ? 'on' : 'off');
    } catch { /* 保存できなくても今回の切り替えは効く */ }
    if (!enabled) silenceBgm();
    else if (bgmWanted) startBgm();
    return enabled;
  }

  return {
    supported: Boolean(AudioContext),
    get enabled() { return enabled; },
    play,
    startBgm,
    stopBgm,
    toggle,
    /** 画面が隠れている間は止める */
    pause() { ctx?.suspend().catch(() => {}); },
    resume() { if (ctx) context(); },
  };
}
