import { gestures, mountWaveHands, variants } from './src/vanilla.js'
import { hand, tones } from './src/gestures.mjs'

const preview = mountWaveHands(document.querySelector('#preview'))
const design = document.querySelector('#variant')
const designs = ['シンプル', '吹き出し', '押しボタン', 'リアクション', 'ステッカー', 'フローティング']
variants.forEach((value, i) => design.add(new Option(designs[i], value)))
const select = document.querySelector('#gesture')
const names = ['手を振る', 'すばやく振る', '弾む', 'ハイタッチ', 'ピース', 'ランダム']
gestures.forEach((value, i) => select.add(new Option(names[i], value)))

for (const tone of tones) {
  const label = document.createElement('label')
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'tone'
  radio.value = tone
  radio.checked = tone === 'default'
  radio.setAttribute('aria-label', tone)
  label.title = tone
  const icon = document.createElement('span')
  icon.textContent = hand('wave', tone)
  label.append(radio, icon)
  document.querySelector('#tones').append(label)
}

const packageName = '@akito_tsukahara/wave-hands-modal'
const examples = {
  html: {
    hint: 'index.html · CDN から読み込むためインストール不要',
    render: props => `<div id="hello"></div>
<script type="module">
  import { mountWaveHands } from 'https://cdn.jsdelivr.net/npm/${packageName}@0.3.0/dist/vanilla.mjs'

  mountWaveHands(document.querySelector('#hello'), ${props})
</script>`,
  },
  vue: {
    hint: 'App.vue · Vue 3',
    render: props => `<script setup>
  import { WaveHands } from '${packageName}'

  const options = ${props}
</script>

<template>
  <WaveHands v-bind="options" />
</template>`,
  },
  react: {
    hint: 'App.jsx · React 18 / 19',
    render: props => `import WaveHands from '${packageName}/react'

export default function App() {
  const options = ${props}

  return <WaveHands {...options} />
}`,
  },
  svelte: {
    hint: 'App.svelte · Svelte 5',
    render: props => `<script>
  import WaveHands from '${packageName}/svelte'

  const options = ${props}
</script>

<WaveHands {...options} />`,
  },
}

const tabs = [...document.querySelectorAll('[role=tab]')]
const panel = document.querySelector('#example')
const code = document.querySelector('#code')
const copy = document.querySelector('#copy')
let resetCopy
let options

function showCode() {
  const id = panel.getAttribute('aria-labelledby')
  const example = examples[id]
  document.querySelector('#hint').textContent = example.hint +
    (id === 'html' ? '' : ' · npm install ' + packageName)
  // Keep user text inside the JS string, even in an inline script.
  const message = JSON.stringify(options.message).replaceAll('<', '\\u003c')
  code.textContent = example.render(`{
    variant: "${options.variant}",
    message: ${message},
    gesture: "${options.gesture}",
    skinTone: "${options.skinTone}"
  }`)
  clearTimeout(resetCopy)
  copy.textContent = 'コードをコピー'
}

for (const [index, tab] of tabs.entries()) {
  tab.onclick = () => {
    for (const item of tabs) {
      item.setAttribute('aria-selected', String(item === tab))
      item.tabIndex = item === tab ? 0 : -1
    }
    panel.setAttribute('aria-labelledby', tab.id)
    showCode()
  }
  tab.onkeydown = event => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0, End: tabs.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    tabs[next].focus()
    tabs[next].click()
  }
}

copy.onclick = async () => {
  const snippet = code.textContent
  try {
    await navigator.clipboard.writeText(snippet)
    if (snippet !== code.textContent) return
    copy.textContent = 'コピーしました'
  } catch {
    if (snippet !== code.textContent) return
    window.getSelection().selectAllChildren(code)
    copy.textContent = '選択中のコードを手動でコピー'
  }
  clearTimeout(resetCopy)
  resetCopy = setTimeout(() => { copy.textContent = 'コードをコピー' }, 2500)
}

function update() {
  options = {
    variant: design.value,
    message: document.querySelector('#message').value,
    gesture: select.value,
    skinTone: document.querySelector('input[name=tone]:checked').value,
  }
  preview.update(options)
  showCode()
}

document.querySelector('aside').addEventListener('input', update)
update()
