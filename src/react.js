import { createElement, useRef, useState } from 'react'
import { hand, play } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'

export function WaveHands({ message = 'Hello there!', gesture, skinTone, variant, color, backgroundColor, size }) {
  const [active, setActive] = useState(null)
  const [count, setCount] = useState(0)
  const icon = useRef(null)

  function click() {
    play(icon.current, gesture, action => {
      if (action && variant === 'reaction') setCount(value => value + 1)
      setActive(action)
    })
  }
  return createElement('button', {
    type: 'button', ref: mountStyles, className: 'wh', 'aria-label': message || 'Wave',
    style: appearance({ color, backgroundColor, size }),
    'data-variant': variantName(variant), 'data-active': active, onClick: click,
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
