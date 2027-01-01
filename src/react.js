import { createElement, useRef, useState } from 'react'
import { buttonStyle, hand, handStyle, play } from './gestures.mjs'

export function WaveHands({ message = 'Hello there!', gesture, skinTone }) {
  const [active, setActive] = useState(null)
  const icon = useRef(null)
  return createElement('button', {
    type: 'button', style: buttonStyle, 'aria-label': message || 'Wave',
    onClick: () => play(icon.current, gesture, setActive),
  }, message, createElement('span', {
    style: handStyle, ref: icon, 'aria-hidden': true,
  }, hand(active ?? gesture, skinTone)))
}

export default WaveHands
