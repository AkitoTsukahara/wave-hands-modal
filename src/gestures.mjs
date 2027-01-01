const motions = {
  wave: {
    emoji: '👋', duration: 2000,
    frames: [0, 14, -8, 14, -4, 10, 0, 0, 0, 0, 0].map(angle => `rotate(${angle}deg)`),
  },
  quick: {
    emoji: '👋', duration: 720,
    frames: [0, 28, -18, 26, -16, 24, -10, 0].map(angle => `rotate(${angle}deg)`),
  },
  bounce: {
    emoji: '👋', duration: 900,
    frames: ['none', 'translateY(-40%) rotate(-15deg)', 'scale(1.12,.86)',
      'translateY(-22%) rotate(15deg)', 'none'],
  },
  'high-five': {
    emoji: '✋', duration: 800,
    frames: ['none', 'scale(.75) rotate(-10deg)', 'scale(1.65)', 'scale(.94)', 'scale(1.1)', 'none'],
  },
  peace: {
    emoji: '✌', duration: 950,
    frames: ['none', 'rotate(-18deg) scale(1.25)', 'rotate(12deg) scale(1.25)', 'none'],
  },
}

export const gestures = [...Object.keys(motions), 'random']
export const tones = ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark']

export function hand(gesture, skinTone) {
  const { emoji } = Object.hasOwn(motions, gesture) ? motions[gesture] : motions.wave
  const index = tones.indexOf(skinTone)
  const modifier = index > 0 ? String.fromCodePoint(0x1f3fa + index) : ''
  return emoji + (modifier || (emoji === '✌' ? '\uFE0F' : ''))
}

// A list applies to every gesture. A map uses the actual gesture drawn for this play.
export function pickMessage(messages, action, previous) {
  const entry = Array.isArray(messages) ? messages : messages?.[action]
  const values = Array.isArray(entry) ? entry : [entry]
  const choices = values.filter(value => typeof value === 'string' && value.trim())
  if (!choices.length) return undefined
  const fresh = choices.filter(value => value !== previous)
  if (!fresh.length) return previous
  return fresh.length === 1 ? fresh[0] : fresh[Math.floor(Math.random() * fresh.length)]
}

// Preserve the current step when a framework rebinds the same list or playback is paused.
const sequences = new WeakMap()

function sequenceFor(icon, sequence) {
  const steps = Array.isArray(sequence)
    ? sequence.filter(step => step && Object.hasOwn(motions, step.gesture))
      .map(({ gesture, message }) => ({ gesture, text: typeof message === 'string' ? message : undefined }))
    : []
  if (!steps.length) {
    sequences.delete(icon)
    return null
  }
  const previous = sequences.get(icon)
  if (previous && previous.steps.length === steps.length &&
      steps.every((step, i) => step.gesture === previous.steps[i].gesture && step.text === previous.steps[i].text)) {
    return previous
  }
  const state = { steps, index: -1 }
  sequences.set(icon, state)
  return state
}

// Each mounted button owns its listeners, animations and next scheduled play.
export function bindPlayback(icon, { gesture, trigger, speed, interval, messages, sequence }, render) {
  const button = icon.parentElement
  const doc = icon.ownerDocument
  const reduced = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const rate = Number.isFinite(speed) ? Math.min(2, Math.max(0.5, speed)) : 1
  const delay = Number.isFinite(interval) ? Math.min(2147483647, Math.max(500, interval)) : 3000
  let animation
  let bubble
  let timer
  let automatic = false
  const order = sequenceFor(icon, sequence)
  let selection = order?.steps[order.index] ?? {}

  function schedule(wait) {
    clearTimeout(timer)
    if (trigger === 'auto' && !doc.hidden && !reduced.matches && !animation) {
      timer = setTimeout(() => start(true), wait)
    }
  }

  function stop() {
    if (!animation) return
    animation.onfinish = animation.oncancel = null
    animation.cancel()
    bubble?.cancel()
    animation = bubble = null
  }

  function finish() {
    stop()
    // Keep the last caption and matching hand readable between plays.
    render(selection)
    schedule(delay)
  }

  function start(auto) {
    if (animation || (auto && (doc.hidden || reduced.matches))) return
    clearTimeout(timer)
    automatic = auto
    if (order) order.index = (order.index + 1) % order.steps.length
    const step = order?.steps[order.index]
    const action = step?.gesture ?? (gesture === 'random'
      ? gestures[Math.floor(Math.random() * (gestures.length - 1))]
      : Object.hasOwn(motions, gesture) ? gesture : 'wave')
    const { frames, duration } = motions[action]
    animation = icon.animate(
      reduced.matches ? [{ opacity: 0.55 }, { opacity: 1 }] :
        frames.map(transform => ({ transform, easing: 'ease-in-out' })),
      reduced.matches ? 400 : duration / rate,
    )
    if (!reduced.matches && button.dataset.variant === 'bubble') {
      bubble = button.querySelector('.wh-label').animate(
        { transform: ['none', 'translateY(-7px)', 'none'] }, 430 / rate,
      )
    }
    animation.onfinish = animation.oncancel = finish
    if (step) {
      selection = step
    } else {
      const text = pickMessage(messages, action, button.querySelector('.wh-label').textContent)
      selection = text === undefined ? {} : { text, gesture: action }
    }
    render({ ...selection, active: action }, !auto)
  }

  function manual() { start(false) }
  function hover(event) {
    if (event.pointerType !== 'touch') manual()
  }
  function sync() {
    if (automatic && animation && (doc.hidden || reduced.matches)) finish()
    schedule(0)
  }

  render(selection)
  button.addEventListener('click', manual)
  if (trigger === 'hover') button.addEventListener('pointerenter', hover)
  if (trigger === 'auto') {
    doc.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    sync()
  }
  return () => {
    clearTimeout(timer)
    stop()
    button.removeEventListener('click', manual)
    button.removeEventListener('pointerenter', hover)
    doc.removeEventListener('visibilitychange', sync)
    reduced.removeEventListener('change', sync)
  }
}
