# unchi-pairs

同じ絵柄のうんちを2枚つづけてタップし、全ペアを消すまでの時間を縮めるひとり用ゲーム。

## 遊ぶ

```sh
npm start   # http://localhost:8000 （python3 を使用）
```

ES Modules を使っているため、`index.html` を直接ダブルクリックしても動きません。
ビルドは不要で、GitHub Pages などにそのまま置けます。

## テスト

```sh
npm test
```

## CI（GitHub Actions）

- `.github/workflows/test.yml` main への push と PR でテストを実行
- `.github/workflows/assign-author.yml` PR を作ると作成者を Assignees に設定

## 構成

- `js/game.js` 難易度・配り方・ペア判定
- `js/records.js` 自己ベストの保存とタイム表示
- `js/art.js` うんちの絵柄（SVG）
- `js/sound.js` 効果音・BGM（Web Audio で合成）とON/OFF
- `assets/logo.svg` タイトル横のロゴ
- `js/countdown.js` 開始前の 3, 2, 1, GO!
- `js/main.js` 画面とタイマー
