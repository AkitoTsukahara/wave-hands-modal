# wave-hands-modal 👋

[![npm バージョン](https://img.shields.io/npm/v/@akito_tsukahara/wave-hands-modal?logo=npm&logoColor=white)](https://www.npmjs.com/package/@akito_tsukahara/wave-hands-modal)
[![npm 累計ダウンロード数](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FAkitoTsukahara%2Fwave-hands-modal%2Fbadge-data%2Fdownloads.json)](https://github.com/AkitoTsukahara/wave-hands-modal/actions/workflows/downloads.yml)

クリック、ホバー、自動再生で手を振る小さなボタンです。Vue 3、React 18 / 19、Svelte 5、素の HTML で使えます。CSS の読み込みは不要です。

[デモでデザイン、メッセージ、再生方法を試す](https://akitotsukahara.github.io/wave-hands-modal/)

```sh
npm install @akito_tsukahara/wave-hands-modal
```

利用するフレームワークだけをアプリ側にインストールしてください。

## オプション

| 名前 | 既定値 | 設定 |
| --- | --- | --- |
| `variant` | `default` | ボタンのデザイン（0.3.0 以降） |
| `backgroundColor` | デザインごとの背景色 | `#RRGGBB` または `#RGB` |
| `color` | デザインごとの文字色 | `#RRGGBB` または `#RGB` |
| `size` | `100` | ボタン全体の倍率をパーセント単位の数値で指定（75〜150） |
| `message` | `Hello there!` | ボタンのテキスト。空文字で絵文字のみ |
| `sequence` | 未指定 | ジェスチャーとメッセージを再生順に並べた配列（0.7.0 以降） |
| `messages` | 未指定 | メッセージ候補の配列、またはジェスチャー別の設定（0.6.0 以降） |
| `trigger` | `click` | `click` クリック、`hover` ホバー、`auto` 自動再生 |
| `speed` | `1` | アニメーションの速度（0.5〜2 倍） |
| `interval` | `3000` | 自動再生で次の動きまで待つ時間（ミリ秒、最短 500） |
| `gesture` | `wave` | `wave` 通常、`quick` 速め、`bounce` 弾む、`high-five` ハイタッチ、`peace` ピース、`random` 毎回抽選 |
| `skinTone` | `default` | `default` 👋、`light` 👋🏻、`medium-light` 👋🏼、`medium` 👋🏽、`medium-dark` 👋🏾、`dark` 👋🏿 |

`skinTone` の `light` から `dark` までの5つの設定値は、[Unicode の公式一覧にある肌の色の英語表記](https://www.unicode.org/emoji/charts/full-emoji-modifiers.html)に準拠しています。このライブラリでは、`default` を指定すると[肌の色の修飾子](https://www.unicode.org/reports/tr51/#Diversity)を付けずに絵文字（👋）を表示します。

再生中の追加クリックは無視します。端末で「視差効果を減らす」などの設定が有効な場合は、短いフェードに切り替わります。絵文字の見た目は端末によって異なります。

## 設定した順番で再生（0.7.0 以降）

`sequence` にジェスチャーとメッセージの組を指定すると、再生するたびに1組ずつ進み、最後の次は先頭に戻ります。クリック、ホバー、自動再生のすべてで使えます。

```js
const options = {
  variant: 'bubble',
  trigger: 'auto',
  interval: 1500,
  sequence: [
    { gesture: 'wave', message: 'こんにちは！' },
    { gesture: 'high-five', message: 'ハイタッチ！' },
    { gesture: 'peace', message: 'またね！' },
  ],
}
```

各ステップの `gesture` は `wave`、`quick`、`bounce`、`high-five`、`peace` から選びます。ステップの `message` を省略すると共通の `message` を使い、空文字を指定すると絵文字だけを表示します。

有効なステップがある場合は `sequence` を `gesture` と `messages` より優先します。無効なジェスチャーはスキップします。リストの内容や順番を変更すると先頭から再生します。再生中の連打では順番は進みません。

[デモ](https://akitotsukahara.github.io/wave-hands-modal/)の「ジェスチャーとメッセージ」で「設定した順番で再生」を選ぶと、ステップの追加・並べ替え・削除ができます。

## メッセージの切り替え（0.6.0 以降）

`message` だけを指定すると、これまでどおり固定の文を表示します。`messages` に配列を渡すと、クリック、ホバー、自動再生のたびに候補から1件を選びます。

```js
const options = {
  message: 'ようこそ！',
  messages: ['こんにちは！', 'また会えたね！', '今日もおつかれさま！'],
}
```

ジェスチャーに合わせたい場合は、動きの名前ごとに文を指定します。例えば次の設定では、ハイタッチのときだけ2つの候補から選びます。

```js
const options = {
  variant: 'bubble',
  gesture: 'random',
  message: 'ようこそ！',
  messages: {
    wave: 'こんにちは！',
    quick: 'やっほー！',
    bounce: 'わーい！',
    'high-five': ['ハイタッチ！', 'やったね！'],
    peace: 'ピース！',
  },
}
```

初回の再生前と、選ばれた動きに候補がない場合は `message` を表示します。空白だけの候補は無視し、別の候補があれば直前と同じ文を避けます。選んだ文と手は再生後も次の動きまで保持します。

デモでは各欄に1行ずつ候補を入力できます。下のコード例を使うときは、Vue では `:messages="options.messages"`、React と Svelte では `messages={options.messages}` を指定できます。HTML では `mountWaveHands` の第2引数に `options` を渡します。

## アニメーション（0.5.0 以降）

どの再生方法でも、クリック、タップ、Enter、Space で再生できます。

- `hover` はマウスなどのポインターがボタンに入ったときにも1回再生します。
- `auto` は表示時に再生を開始し、動きが終わってから `interval` ミリ秒後に次の再生を始めます。タブが非表示の間や端末で動きを減らす設定が有効な間は、自動再生を停止します。
- `speed` は動きの速さだけを変えます。例えば `gesture: 'wave'`、`speed: 2`、`interval: 3000`、`trigger: 'auto'` なら、1秒間手を振って3秒待つ動きを繰り返します。

デモでは自動再生の待ち時間を 0.5〜10 秒で試せます。「プレビューを停止」を押してもコピーするコードの設定は変わりません。

## デザイン

`variant` と `gesture` は自由に組み合わせられます。

| `variant` | 表示と動作 |
| --- | --- |
| `default` | 従来のシンプルなテキストと絵文字 |
| `bubble` | 手の上に吹き出しを表示。クリックすると吹き出しも弾みます |
| `pop` | 押すと沈む立体的なボタン |
| `reaction` | ボタンごとに手動操作（ホバーを含む）の再生回数を 0 からカウント。自動再生は含みません。再生中の連打は数えず、再読み込みや再マウントでリセットします |
| `sticker` | 縁取りのあるステッカー。短いメッセージに向いています |
| `floating` | 丸いボタン。ホバー、キーボードフォーカス、再生中にメッセージを上に表示します。配置は親要素の CSS で指定できます |

## 配色とサイズ（0.4.0 以降）

全デザインで背景色、文字色、サイズを個別に設定できます。`bubble` の背景色は吹き出しに、`floating` の背景色は丸いボタンとメッセージに適用されます。吹き出しや押しボタンの縁も文字色に合わせて変わります。手の色は `skinTone` で指定します。

`size: 120` なら、文字・絵文字・余白を含むボタン全体が標準の 120% になります。範囲外の数値は 75〜150 に収めます。サイズ変更には CSS の `zoom` に対応したブラウザが必要です。

デモのカラーコード欄には `#` と6桁の16進数を入力できます。ページを開いている間はデザインごとに設定が残ります。「初期値に戻す」で選択中のデザインの配色とサイズをリセットできます。

## Vue 3

0.1.0 と同じくプラグイン登録で `<wave-hands />` を使えます。0.2.0 ではルート要素が `button` に変わりました。Vue はアプリ側のものを使います。

```js
import { createApp } from 'vue'
import WaveHandsPlugin from '@akito_tsukahara/wave-hands-modal'
import App from './App.vue'

createApp(App).use(WaveHandsPlugin).mount('#app')
```

```vue
<template>
  <wave-hands variant="bubble" background-color="#ffe1f2" color="#69265a" :size="120"
    message="こんにちは！" gesture="quick" trigger="hover" :speed="1.5" skin-tone="light" />
</template>
```

個別に使う場合は `import { WaveHands } from '@akito_tsukahara/wave-hands-modal'` で読み込めます。

## React

```jsx
import WaveHands from '@akito_tsukahara/wave-hands-modal/react'

export default function App() {
  return <WaveHands variant="pop" backgroundColor="#ffda83" color="#402310" size={110}
    message="やった！" gesture="high-five" trigger="hover" speed={1.2} skinTone="medium" />
}
```

## Svelte 5

```svelte
<script>
  import WaveHands from '@akito_tsukahara/wave-hands-modal/svelte'
</script>

<WaveHands variant="sticker" backgroundColor="#bde4ff" color="#152d45" size={90}
  gesture="random" trigger="auto" interval={4000} skinTone="dark" />
```

## HTML

ビルドなしで使う場合はパッケージ内の `dist/vanilla.mjs` を HTML と同じディレクトリにコピーして HTTP サーバーから開きます。

```html
<div id="hello"></div>
<script type="module">
  import { mountWaveHands } from './vanilla.mjs'

  const widget = mountWaveHands(document.querySelector('#hello'), {
    variant: 'reaction',
    backgroundColor: '#fff4dc',
    color: '#472606',
    size: 125,
    message: 'Hi!',
    messages: ['こんにちは！', 'やっほー！'],
    gesture: 'bounce',
    trigger: 'auto',
    speed: 1.5,
    interval: 3000,
    skinTone: 'medium-dark',
  })

  // 後から変更する場合
  // widget.update({ gesture: 'peace' })
  // 取り外す場合
  // widget.destroy()
</script>
```

バンドラーを使う場合は `@akito_tsukahara/wave-hands-modal/vanilla` からインポートできます。Web Animations API に対応したブラウザが必要です。

## フィードバック

不具合の報告や機能の提案は [Issues](https://github.com/AkitoTsukahara/wave-hands-modal/issues/new) で受け付けています。外部からのプルリクエストは受け付けていません。

## 開発

Node.js 24 で動作確認しています。

```sh
npm ci
npx playwright install chromium --only-shell
npm run serve   # 設定を試せるデモ
npm run lint
npm test        # ビルド、CommonJS、各環境のブラウザテスト
npm run build   # dist に出力
```

MIT
