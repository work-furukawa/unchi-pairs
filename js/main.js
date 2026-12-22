import { LEVELS, createDeck, createGame, tap } from './game.js';
import { DESIGNS, renderDesign, renderSpare } from './art.js';
import { createRecords, formatTime } from './records.js';
import { createSound } from './sound.js';
import { startCountdown } from './countdown.js';

const $ = (id) => document.getElementById(id);

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null; // Cookie 等がブロックされた環境では参照だけで例外になる
  }
}

const storage = getStorage();
const records = createRecords(storage);
const sound = createSound({ storage, AudioContext: window.AudioContext ?? window.webkitAudioContext });
let level = null;
let game = null;
let startedAt = 0;
let frame = 0;
let playing = false; // カウントダウン中は false
let cancelCountdown = () => {};
let goTimer = 0;

/** 進行中のカウントダウン・タイマー・BGMをすべて止める */
function stopRound() {
  cancelCountdown();
  clearTimeout(goTimer);
  cancelAnimationFrame(frame);
  sound.stopBgm();
  playing = false;
  $('countdown').hidden = true;
}

function showMenu() {
  stopRound();
  game = null;
  $('game').hidden = true;
  $('menu').hidden = false;
  $('levels').innerHTML = LEVELS.map(({ id, short, long }) => {
    const best = records.get(id);
    return `<li><button type="button" class="level" data-level="${id}">
      <span><span class="level-name">${id}</span><span class="level-count">${short * long}枚</span></span>
      <span class="level-best">ベスト<b>${best === null ? '--' : formatTime(best)}</b></span>
    </button></li>`;
  }).join('');
}

function startGame(nextLevel) {
  stopRound();
  level = nextLevel;
  game = createGame(createDeck(level.short * level.long, DESIGNS.length));

  const board = $('board');
  board.style.setProperty('--short', level.short);
  board.style.setProperty('--long', level.long);
  board.innerHTML = game.deck.map((d, i) => (d === null
    ? `<div class="card spare" aria-hidden="true">${renderSpare()}</div>`
    : `<button type="button" class="card" data-index="${i}" aria-pressed="false" aria-label="${DESIGNS[d].name}">${renderDesign(d)}</button>`
  )).join('');

  const best = records.get(level.id);
  $('best-level').textContent = `${level.id} `;
  $('best').textContent = best === null ? '--' : formatTime(best);
  $('timer').textContent = formatTime(0);
  $('menu').hidden = true;
  $('game').hidden = false;

  // 絵柄はカウントダウンが終わるまで隠し、操作も受け付けない
  board.classList.add('is-waiting');
  board.inert = true;
  const countdown = $('countdown');
  cancelCountdown = startCountdown({
    onStep: (label) => {
      showCount(label);
      sound.play('count');
    },
    onGo: () => {
      showCount('GO!');
      sound.play('go');
      board.classList.remove('is-waiting');
      board.inert = false;
      playing = true;
      sound.startBgm();
      startedAt = performance.now();
      frame = requestAnimationFrame(tick);
      goTimer = setTimeout(() => { countdown.hidden = true; }, 600);
    },
  });
}

function showCount(label) {
  const countdown = $('countdown');
  countdown.hidden = false;
  countdown.textContent = label;
  countdown.classList.toggle('is-go', label === 'GO!');
  // 数字が変わるたびにアニメーションを最初から再生する
  countdown.classList.remove('pop');
  void countdown.offsetWidth;
  countdown.classList.add('pop');
}

function tick() {
  // rAF とイベントの時刻差で一瞬マイナスにならないよう now() を使う
  $('timer').textContent = formatTime(performance.now() - startedAt);
  frame = requestAnimationFrame(tick);
}

function tapCard(card) {
  if (!game || !playing || !card) return;
  const index = Number(card.dataset.index);
  const previous = game.selected;
  const result = tap(game, index);
  if (result === 'ignored') return;
  sound.play({ miss: 'miss', match: 'match', clear: 'match' }[result] ?? 'tap');

  const cards = $('board').children;
  const first = previous === null ? null : cards[previous];
  const mark = (el, on) => {
    el.classList.toggle('selected', on);
    el.setAttribute('aria-pressed', String(on));
  };

  if (result === 'selected') {
    card.classList.remove('miss');
    mark(card, true);
    return;
  }
  mark(first, false);
  if (result === 'miss') {
    for (const el of [first, card]) {
      el.classList.remove('miss');
      void el.offsetWidth; // 連続ミスでもアニメーションを最初から再生する
      el.classList.add('miss');
    }
  } else if (result === 'match' || result === 'clear') {
    for (const el of [first, card]) {
      el.classList.add('matched');
      el.setAttribute('aria-disabled', 'true');
    }
    if (result === 'clear') finish(performance.now() - startedAt);
  }
}

function finish(ms) {
  stopRound();
  const { time, previous, isBest } = records.submit(level.id, ms);
  $('timer').textContent = formatTime(time);
  $('result-level').textContent = level.id;
  $('result-time').textContent = formatTime(time);
  $('result').classList.toggle('is-best', isBest);
  if (previous === null) {
    $('result-note').textContent = '初めての記録！';
  } else if (isBest) {
    $('result-note').textContent = `新記録！ ${formatTime(previous - time)}秒ちぢめた`;
  } else {
    $('result-note').textContent = `ベスト ${formatTime(previous)}`;
  }
  // 最後のタップがそのままダイアログのボタンを押さないよう少し待つ
  const finished = game;
  setTimeout(() => {
    if (game === finished) $('result').showModal();
  }, 350);
}

const cardOf = (event) => event.target.closest('[data-index]');

// 両手での同時タップを取りこぼさないよう click ではなく pointerdown で受ける
$('board').addEventListener('pointerdown', (event) => {
  if (event.button === 0) tapCard(cardOf(event));
});
// キーボード操作（Enter / Space）の click は detail が 0 になる
$('board').addEventListener('click', (event) => {
  if (event.detail === 0) tapCard(cardOf(event));
});
$('board').addEventListener('contextmenu', (event) => event.preventDefault());

$('levels').addEventListener('click', (event) => {
  const button = event.target.closest('[data-level]');
  if (button) startGame(LEVELS.find(({ id }) => id === button.dataset.level));
});
$('back').addEventListener('click', showMenu);
$('restart').addEventListener('click', () => startGame(level));
$('again').addEventListener('click', () => {
  $('result').close();
  startGame(level);
});
$('to-menu').addEventListener('click', () => {
  $('result').close();
  showMenu();
});
$('result').addEventListener('cancel', showMenu); // Esc や端末の「戻る」

const soundButtons = document.querySelectorAll('.sound-toggle');
function showSoundState() {
  for (const button of soundButtons) {
    button.hidden = !sound.supported;
    button.setAttribute('aria-pressed', String(sound.enabled));
  }
}
for (const button of soundButtons) {
  button.addEventListener('click', () => {
    if (sound.toggle()) sound.play('tap');
    showSoundState();
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sound.pause();
  else sound.resume();
});
// iOS は裏から戻った後の再開にも指を離す操作が必要なことがある
document.addEventListener('click', () => sound.resume());
showSoundState();

$('menu-art').innerHTML = [2, 0, 11].map(renderDesign).join('');
showMenu();
