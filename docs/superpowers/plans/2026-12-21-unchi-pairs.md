# うんちペア 実装計画

**Goal:** 表向きのうんちカードのペアを消すタイムアタックを静的サイトとして作る。
**Spec:** `docs/superpowers/specs/2026-12-21-unchi-pairs-design.md`
**制約:** 依存パッケージなし、ビルドなし、外部通信なし。

- [x] **1. ロジック** `js/game.js` / `tests/game.test.js` — `LEVELS`, `createDeck(count, designCount, rng)`, `createGame(deck)`, `tap(game, index)` → `ignored|selected|deselected|miss|match|clear`
- [x] **2. 記録** `js/records.js` / `tests/records.test.js` — `formatTime(ms)`, `createRecords(storage)` の `get(level)` / `submit(level, ms)` → `{ time, previous, isBest }`
- [x] **3. 絵柄** `js/art.js` / `tests/art.test.js` — `DESIGNS`(35種), `renderDesign(i)`, `renderSpare()`。どの2種も形・色・表情・小物のうち2つ以上が違うこと
- [x] **4. 画面** `index.html`, `style.css`, `js/main.js`
- [x] **5. ブラウザ確認** PC・スマホ縦/横で全難易度の表示とクリアまでの操作

## Review Focus
- 両手の同時タップでも取りこぼさない（click ではなく pointerdown）
- 画面回転しても配置と中央の飾りカードが崩れない
- localStorage が使えない/壊れている場合も遊べる
- 消えたカードや飾りカードのタップで選択が変わらない
- 表示上の同タイムを「新記録」にしない
