import { bindPlayback, hand } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'
export { gestures } from './gestures.mjs'
export { variants } from './variants.mjs'

export function mountWaveHands(target, options = {}) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'wh'
  const message = document.createElement('span')
  message.className = 'wh-label'
  const icon = document.createElement('span')
  icon.className = 'wh-icon'
  icon.setAttribute('aria-hidden', 'true')
  const counter = document.createElement('span')
  counter.className = 'wh-count'
  counter.setAttribute('aria-live', 'polite')
  counter.textContent = '0'
  button.append(message, icon)
  let settings = { message: 'Hello there!' }

  let unbind
  let destroyed = false

  function render({ active, text, gesture }, manual) {
    message.textContent = text ?? settings.message
    button.setAttribute('aria-label', message.textContent || 'Wave')
    if (active) button.dataset.active = active
    else delete button.dataset.active
    if (manual && settings.variant === 'reaction') {
      counter.textContent = String(Number(counter.textContent) + 1)
    }
    icon.textContent = hand(active ?? gesture ?? settings.gesture, settings.skinTone)
  }

  function update(next) {
    if (destroyed) return
    unbind?.()
    settings = { ...settings, ...next }
    for (const [name, value] of Object.entries(appearance(settings))) {
      button.style.setProperty(name, value ?? '')
    }
    button.dataset.variant = variantName(settings.variant)
    if (settings.variant === 'reaction') button.append(counter)
    else counter.remove()
    unbind = bindPlayback(icon, settings, render)
  }

  update(options)
  target.append(button)
  mountStyles(button)
  return {
    update,
    destroy() {
      destroyed = true
      unbind()
      button.remove()
    },
  }
}
