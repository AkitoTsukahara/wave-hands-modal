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

export const buttonStyle = {
  display: 'inline-flex', alignItems: 'center', gap: '0.25em',
  background: 'transparent', border: 'none', padding: '0.15em',
  font: 'inherit', fontSize: '32px', color: 'inherit', cursor: 'pointer',
}

export const handStyle = { display: 'inline-block', transformOrigin: '50% 80%' }

const playing = new WeakMap()

// The animated span belongs to one button. Ignore repeat clicks until it settles.
export function play(element, gesture, setActive) {
  if (playing.get(element)?.playState === 'running') return
  const action = gesture === 'random'
    ? gestures[Math.floor(Math.random() * (gestures.length - 1))]
    : Object.hasOwn(motions, gesture) ? gesture : 'wave'
  const { frames, duration } = motions[action]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const animation = element.animate(
    reduced ? [{ opacity: 0.55 }, { opacity: 1 }] :
      frames.map(transform => ({ transform, easing: 'ease-in-out' })),
    reduced ? 400 : duration,
  )
  playing.set(element, animation)
  setActive(action)
  animation.onfinish = animation.oncancel = () => {
    if (playing.get(element) !== animation) return
    playing.delete(element)
    setActive(null)
  }
}
