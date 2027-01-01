import { createElement, useEffect, useRef, useState } from 'react'
import { bindPlayback, hand } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'

export function WaveHands({
  trigger, speed, interval, message = 'Hello there!', messages, sequence,
  gesture, skinTone, variant, color, backgroundColor, size,
}) {
  const [frame, setFrame] = useState({})
  const label = frame.text ?? message
  const [count, setCount] = useState(0)
  const icon = useRef(null)

  useEffect(() => bindPlayback(icon.current, { gesture, trigger, speed, interval, messages, sequence }, (next, manual) => {
    if (manual && variant === 'reaction') setCount(value => value + 1)
    setFrame(next)
  }), [gesture, trigger, speed, interval, variant, messages, sequence])

  return createElement('button', {
    type: 'button', ref: mountStyles, className: 'wh', 'aria-label': label || 'Wave',
    style: appearance({ color, backgroundColor, size }),
    'data-variant': variantName(variant), 'data-active': frame.active,
  },
  createElement('span', { className: 'wh-label' }, label),
  createElement('span', {
    className: 'wh-icon', ref: icon, 'aria-hidden': true,
  }, hand(frame.active ?? frame.gesture ?? gesture, skinTone)),
  variant === 'reaction' && createElement('span', {
    className: 'wh-count', 'aria-live': 'polite',
  }, count))
}

export default WaveHands
