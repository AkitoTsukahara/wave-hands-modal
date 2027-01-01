import { buttonStyle, hand, handStyle, play } from './gestures.mjs'
export { gestures } from './gestures.mjs'

export function mountWaveHands(target, options = {}) {
  const button = document.createElement('button')
  button.type = 'button'
  Object.assign(button.style, buttonStyle)
  const message = document.createTextNode('')
  const icon = document.createElement('span')
  icon.setAttribute('aria-hidden', 'true')
  Object.assign(icon.style, handStyle)
  button.append(message, icon)
  let settings = { message: 'Hello there!' }

  function render(action) {
    icon.textContent = hand(action ?? settings.gesture, settings.skinTone)
  }

  function update(next) {
    icon.getAnimations().forEach(animation => animation.cancel())
    settings = { ...settings, ...next }
    message.data = settings.message
    button.setAttribute('aria-label', settings.message || 'Wave')
    render()
  }

  button.onclick = () => play(icon, settings.gesture, render)
  update(options)
  target.append(button)
  return {
    update,
    destroy() {
      button.onclick = null
      icon.getAnimations().forEach(animation => animation.cancel())
      button.remove()
    },
  }
}
