import { gestures, mountWaveHands, variants } from './src/vanilla.js'
import { hand, tones } from './src/gestures.mjs'

const preview = mountWaveHands(document.querySelector('#preview'))
const design = document.querySelector('#variant')
const designs = ['シンプル', '吹き出し', '押しボタン', 'リアクション', 'ステッカー', 'フローティング']
variants.forEach((value, i) => design.add(new Option(designs[i], value)))
const select = document.querySelector('#gesture')
const names = ['手を振る', 'すばやく振る', '弾む', 'ハイタッチ', 'ピース', 'ランダム']
gestures.forEach((value, i) => select.add(new Option(names[i], value)))

const messageMode = document.querySelector('#messageMode')
const byGesture = document.querySelector('#byGesture')
const mixGestures = document.querySelector('#mixGestures')
mixGestures.onclick = () => {
  select.value = 'random'
  update()
}
const greetings = ['こんにちは！', 'やっほー！', 'わーい！', 'ハイタッチ！', 'ピース！']
gestures.filter(name => name !== 'random').forEach((name, i) => {
  const label = document.createElement('label')
  label.textContent = names[i]
  const field = document.createElement('textarea')
  field.name = name
  field.rows = 1
  field.value = greetings[i]
  label.append(field)
  byGesture.append(label)
})

const steps = document.querySelector('#steps')
function addStep(gesture, message) {
  const row = document.querySelector('#stepTemplate').content.firstElementChild.cloneNode(true)
  const menu = row.querySelector('select')
  gestures.forEach((value, i) => {
    if (value !== 'random') menu.add(new Option(names[i], value))
  })
  menu.value = gesture
  row.querySelector('input').value = message
  steps.append(row)
  return row
}

function numberSteps() {
  Array.from(steps.children).forEach((row, index) => {
    const prefix = (index + 1) + '番目の'
    row.querySelector('b').textContent = index + 1
    row.querySelector('select').setAttribute('aria-label', prefix + 'ジェスチャー')
    row.querySelector('input').setAttribute('aria-label', prefix + 'メッセージ')
    const labels = { up: '上に移動', down: '下に移動', remove: '削除' }
    for (const control of row.querySelectorAll('button')) {
      const move = control.dataset.move
      control.setAttribute('aria-label', prefix + 'ステップを' + labels[move])
      control.disabled = move === 'up' ? index === 0 :
        move === 'down' ? index === steps.children.length - 1 : steps.children.length === 1
    }
  })
}

addStep('wave', 'こんにちは！')
addStep('high-five', 'ハイタッチ！')
addStep('peace', 'またね！')
numberSteps()

document.querySelector('#addStep').onclick = () => {
  const row = addStep('bounce', 'わーい！')
  numberSteps()
  row.querySelector('input').select()
  update()
}
steps.onclick = event => {
  const control = event.target.closest('button')
  if (!control) return
  const row = control.closest('li')
  const move = control.dataset.move
  const neighbor = row.nextElementSibling || row.previousElementSibling
  if (move === 'up') row.previousElementSibling.before(row)
  if (move === 'down') row.nextElementSibling.after(row)
  if (move === 'remove') row.remove()
  numberSteps()
  if (move === 'remove') neighbor.querySelector('select').focus()
  else if (control.disabled) row.querySelector('select').focus()
  else control.focus()
  update()
}

function readSequence() {
  if (messageMode.value !== 'sequence') return undefined
  return Array.from(steps.children, row => ({
    gesture: row.querySelector('select').value,
    message: row.querySelector('input').value,
  }))
}

function candidates(field) {
  return field.value.split('\n').map(line => line.trim()).filter(Boolean)
}

function readMessages() {
  const mode = messageMode.value
  document.querySelector('#messageTitle').textContent = mode === 'fixed' ? 'メッセージ' : '初期メッセージ'
  document.querySelector('#singleGesture').hidden = mode === 'sequence'
  document.querySelector('#sequence').hidden = mode !== 'sequence'
  document.querySelector('#messageHelp').hidden = mode === 'fixed' || mode === 'sequence'
  document.querySelector('#listField').hidden = mode !== 'random'
  byGesture.hidden = mode !== 'gesture'
  mixGestures.hidden = mode !== 'gesture' || select.value === 'random'
  if (mode === 'random') return candidates(document.querySelector('#messageList'))
  if (mode === 'gesture') {
    const messages = {}
    for (const field of byGesture.querySelectorAll('textarea')) {
      const lines = candidates(field)
      if (lines.length) messages[field.name] = lines.length === 1 ? lines[0] : lines
    }
    return messages
  }
}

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
  import { mountWaveHands } from 'https://cdn.jsdelivr.net/npm/${packageName}@0.7.0/dist/vanilla.mjs'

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
  const lines = Object.entries(options)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `    ${name}: ${JSON.stringify(value, null, 2).replaceAll('\n', '\n    ').replaceAll('<', '\\u003c')}`)
  code.textContent = example.render(`{\n${lines.join(',\n')}\n  }`)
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

const defaults = {
  default: { color: '#192e25' },
  bubble: { color: '#192e25', backgroundColor: '#ffffff' },
  pop: { color: '#192e25', backgroundColor: '#c7f49d' },
  reaction: { color: '#192e25', backgroundColor: '#ffffff' },
  sticker: { color: '#352448', backgroundColor: '#d6c2ff' },
  floating: { color: '#ffffff', backgroundColor: '#284b41' },
}
const size = document.querySelector('#size')
const custom = new Map()
const colors = ['color', 'backgroundColor']

function restore() {
  const saved = custom.get(design.value) ?? {}
  size.value = saved.size ?? 100
  for (const name of colors) {
    const value = saved[name] ?? defaults[design.value][name]
    document.getElementById(name).value = value ?? '#ffffff'
    document.getElementById(name + 'Hex').value = value ?? ''
  }
}

for (const name of colors) {
  const picker = document.getElementById(name)
  const hex = document.getElementById(name + 'Hex')
  picker.oninput = () => { hex.value = picker.value }
  hex.oninput = () => {
    if (hex.value && hex.validity.valid) picker.value = hex.value
  }
  hex.onchange = () => {
    if (!hex.validity.valid || !hex.value) restore()
  }
}

design.oninput = restore
document.querySelector('#reset').onclick = () => {
  custom.delete(design.value)
  restore()
  update()
}

const trigger = document.querySelector('#trigger')
const speed = document.querySelector('#speed')
const interval = document.querySelector('#interval')
const pause = document.querySelector('#pause')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = false

function updatePlayback() {
  const auto = trigger.value === 'auto'
  document.querySelector('#wait').hidden = !auto
  pause.hidden = !auto || reduced.matches
  pause.textContent = paused ? 'プレビューを再開' : 'プレビューを停止'
  document.querySelector('output[for=speed]').value = speed.value + '倍'
  document.querySelector('output[for=interval]').value = interval.valueAsNumber / 1000 + '秒'
  const hints = {
    click: '手をクリックしてみよう',
    hover: '手にカーソルを合わせるか、タップしてみよう',
    auto: reduced.matches ? '端末の設定により自動再生はオフです' :
      paused ? 'プレビューを停止中' : '自動再生中',
  }
  document.querySelector('#playHint').textContent = hints[trigger.value]
}

function update() {
  const saved = custom.get(design.value) ?? {}
  saved.size = size.valueAsNumber
  for (const name of colors) {
    const hex = document.getElementById(name + 'Hex')
    if (!hex.validity.valid) continue
    const value = hex.value.toLowerCase()
    saved[name] = value && value !== defaults[design.value][name] ? value : undefined
  }
  custom.set(design.value, saved)
  document.querySelector('output[for=size]').value = saved.size + '%'

  options = {
    variant: design.value,
    message: document.querySelector('#message').value,
    messages: readMessages(),
    sequence: readSequence(),
    gesture: messageMode.value === 'sequence' ? undefined : select.value,
    trigger: trigger.value,
    speed: speed.valueAsNumber,
    interval: trigger.value === 'auto' ? interval.valueAsNumber : undefined,
    skinTone: document.querySelector('input[name=tone]:checked').value,
    ...saved,
  }
  updatePlayback()
  preview.update(paused ? { ...options, trigger: 'click' } : options)
  showCode()
}

// The floating label can wrap differently after each play.
const previewLabel = document.querySelector('#preview .wh-label')
new ResizeObserver(() => {
  if (options.variant !== 'floating') return
  const space = previewLabel.getBoundingClientRect().height + 24 * options.size / 100
  document.querySelector('#preview').style.setProperty('--tooltip-space', space + 'px')
}).observe(previewLabel)

trigger.oninput = () => { paused = false }
pause.onclick = () => {
  paused = !paused
  update()
}
reduced.addEventListener('change', updatePlayback)
document.querySelector('.playback').addEventListener('input', update)
document.querySelector('aside').addEventListener('input', update)
restore()
update()
