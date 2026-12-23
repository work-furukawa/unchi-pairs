# うんちペア

同じ絵柄のうんちを2枚つづけてタップし、全ペアを消すまでの時間を縮めるひとり用ゲームです。

**▶ 遊ぶ: https://work-furukawa.github.io/unchi-pairs/**

| <img src="assets/icon-pc.svg" width="72" alt=""> | <img src="assets/icon-phone.svg" width="72" alt=""> |
|:---:|:---:|
| PC | スマホ |

PCでもスマホでも、ブラウザだけで遊べます。インストールは不要です。

## 遊び方

- 難易度(easy / normal / hard / super / hell)を選ぶと、カウントダウンのあとに始まります
- カードは最初からすべて表向きです。同じ絵柄を2枚つづけてタップするとペアになって消えます
- 違う絵柄をタップすると選択が外れます。ペナルティはありません
- 枚数が奇数の難易度では、真ん中のトイレのカードは選べません
- 全ペアを消すまでの時間が記録になります
- ベストタイムは難易度ごとに、遊んでいるブラウザに保存されます
- 右上のスピーカーのボタンで、効果音とBGMのON/OFFを切り替えられます

## 開発

ビルドは不要です。外部ライブラリも使っていません。

```sh
npm start   # http://localhost:8000 で開く(python3 を使用)
npm test    # テスト(Node.jsが必要)
```

ES Modules を使っているため、`index.html` を直接ダブルクリックしても動きません。

### CI(GitHub Actions)

- `.github/workflows/test.yml` main への push と PR でテストを実行
- `.github/workflows/assign-author.yml` PR を作ると作成者を Assignees に設定

### 構成

- `js/game.js` 難易度・配り方・ペア判定
- `js/records.js` 自己ベストの保存とタイム表示
- `js/art.js` うんちの絵柄(SVG)
- `js/sound.js` 効果音・BGM(Web Audio で合成)とON/OFF
- `js/countdown.js` 開始前の 3, 2, 1, GO!
- `js/main.js` 画面とタイマー
- `assets/` ロゴと README 用のアイコン
