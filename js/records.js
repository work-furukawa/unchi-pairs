const KEY = 'unchi-pairs:best:';

export function formatTime(ms) {
  const cs = Math.floor(ms / 10);
  const minutes = Math.floor(cs / 6000);
  const seconds = Math.floor(cs / 100) % 60;
  const rest = String(cs % 100).padStart(2, '0');
  return minutes > 0
    ? `${minutes}:${String(seconds).padStart(2, '0')}.${rest}`
    : `${seconds}.${rest}`;
}

export function createRecords(storage) {
  // プライベートモードなどで保存できなくても、開いている間は記録を保持する
  const memory = new Map();

  function get(level) {
    if (memory.has(level)) return memory.get(level);
    try {
      const value = Number(storage.getItem(KEY + level));
      return Number.isFinite(value) && value > 0 ? value : null;
    } catch {
      return null;
    }
  }

  function submit(level, ms) {
    const time = Math.floor(ms / 10) * 10; // 表示と同じ 0.01 秒単位で比べる
    const previous = get(level);
    const isBest = previous === null || time < previous;
    if (isBest) {
      memory.set(level, time);
      try {
        storage.setItem(KEY + level, String(time));
      } catch { /* memory 側に残っている */ }
    }
    return { time, previous, isBest };
  }

  return { get, submit };
}
