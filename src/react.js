import { createElement, useEffect, useRef, useState } from 'react'
import { bindPlayback, hand } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'

export function WaveHands({
  trigger, speed, interval, message = 'Hello there!', gesture, skinTone, variant, color, backgroundColor, size,
}) {
  const [active, setActive] = useState(null)
  const [count, setCount] = useState(0)
  const icon = useRef(null)

  useEffect(() => bindPlayback(icon.current, { gesture, trigger, speed, interval }, (action, auto) => {
    if (action && !auto && variant === 'reaction') setCount(value => value + 1)
    setActive(action)
  }), [gesture, trigger, speed, interval, variant])

  return createElement('button', {
    type: 'button', ref: mountStyles, className: 'wh', 'aria-label': message || 'Wave',
    style: appearance({ color, backgroundColor, size }),
    'data-variant': variantName(variant), 'data-active': active,
  },
  createElement('span', { className: 'wh-label' }, message),
  createElement('span', {
    className: 'wh-icon', ref: icon, 'aria-hidden': true,
  }, hand(active ?? gesture, skinTone)),
  variant === 'reaction' && createElement('span', {
    className: 'wh-count', 'aria-live': 'polite',
  }, count))
}

export default WaveHands
