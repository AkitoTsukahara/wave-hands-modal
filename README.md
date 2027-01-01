# wave-hands-modal 👋

クリック、タップ、Enter、Space で手を振る小さなボタンです。Vue 3、React 18 / 19、Svelte 5、素の HTML で使えます。CSS の読み込みは不要です。

[デモでジェスチャーと肌の色を試す](https://akitotsukahara.github.io/wave-hands-modal/)

```sh
npm install @akito_tsukahara/wave-hands-modal
```

利用するフレームワークだけをアプリ側にインストールしてください。

## オプション

| 名前 | 既定値 | 設定 |
| --- | --- | --- |
| `message` | `Hello there!` | ボタンのテキスト。空文字で絵文字のみ |
| `gesture` | `wave` | `wave` 通常、`quick` 速め、`bounce` 弾む、`high-five` ハイタッチ、`peace` ピース、`random` 毎回抽選 |
| `skinTone` | `default` | `default` 👋、`light` 👋🏻、`medium-light` 👋🏼、`medium` 👋🏽、`medium-dark` 👋🏾、`dark` 👋🏿 |

`skinTone` の `light` から `dark` までの5つの設定値は、[Unicode の公式一覧にある肌の色の英語表記](https://www.unicode.org/emoji/charts/full-emoji-modifiers.html)に準拠しています。このライブラリでは、`default` を指定すると[肌の色の修飾子](https://www.unicode.org/reports/tr51/#Diversity)を付けずに絵文字（👋）を表示します。

再生中の追加クリックは無視します。端末で「視差効果を減らす」などの設定が有効な場合は、短いフェードに切り替わります。絵文字の見た目は端末によって異なります。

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
  <wave-hands message="こんにちは！" gesture="quick" skin-tone="light" />
</template>
```

個別に使う場合は `import { WaveHands } from '@akito_tsukahara/wave-hands-modal'` で読み込めます。

## React

```jsx
import WaveHands from '@akito_tsukahara/wave-hands-modal/react'

export default function App() {
  return <WaveHands message="やった！" gesture="high-five" skinTone="medium" />
}
```

## Svelte 5

```svelte
<script>
  import WaveHands from '@akito_tsukahara/wave-hands-modal/svelte'
</script>

<WaveHands gesture="random" skinTone="dark" />
```

## HTML

ビルドなしで使う場合はパッケージ内の `dist/vanilla.mjs` を HTML と同じディレクトリにコピーして HTTP サーバーから開きます。

```html
<div id="hello"></div>
<script type="module">
  import { mountWaveHands } from './vanilla.mjs'

  const widget = mountWaveHands(document.querySelector('#hello'), {
    message: 'Hi!',
    gesture: 'bounce',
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
