import { gestures, mountWaveHands } from './src/vanilla.js'
import { hand, tones } from './src/gestures.mjs'

const preview = mountWaveHands(document.querySelector('#preview'))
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

function update() {
  const options = {
    message: document.querySelector('#message').value,
    gesture: select.value,
    skinTone: document.querySelector(':checked[type="radio"]').value,
  }
  preview.update(options)
  document.querySelector('#code').textContent =
    `mountWaveHands(document.querySelector('#hello'), ${JSON.stringify(options, null, 2)})`
}

document.querySelector('aside').addEventListener('input', update)
update()
