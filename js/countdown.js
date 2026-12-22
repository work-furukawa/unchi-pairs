// ゲーム開始前の「3, 2, 1, GO!」
export const COUNTDOWN_STEPS = ['3', '2', '1'];
export const STEP_MS = 800;

/**
 * 1つめの数字はすぐ、残りは STEP_MS ごとに onStep を呼び、最後に onGo を呼ぶ。
 * @returns {() => void} 途中で止める関数（何度呼んでもよい）
 */
export function startCountdown({ onStep, onGo }) {
  let timer = 0;
  const next = (i) => {
    if (i < COUNTDOWN_STEPS.length) {
      onStep(COUNTDOWN_STEPS[i]);
      timer = setTimeout(() => next(i + 1), STEP_MS);
    } else {
      onGo();
    }
  };
  next(0);
  return () => clearTimeout(timer);
}
