import { defineComponent, h, ref, watchPostEffect } from 'vue'
import { bindPlayback, hand } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'

export const WaveHands = defineComponent({
  name: 'wave-hands',
  props: {
    message: { type: String, default: 'Hello there!' },
    gesture: String,
    trigger: String,
    speed: Number,
    interval: Number,
    skinTone: String,
    variant: String,
    color: String,
    backgroundColor: String,
    size: Number,
  },
  setup(props) {
    const active = ref(null)
    const count = ref(0)
    const icon = ref(null)
    watchPostEffect(onCleanup => {
      if (!icon.value) return
      onCleanup(bindPlayback(icon.value, props, (action, auto) => {
        if (action && !auto && props.variant === 'reaction') count.value++
        active.value = action
      }))
    })
    return () => h('button', {
      type: 'button', class: 'message wh', ref: mountStyles, style: appearance(props),
      'data-variant': variantName(props.variant), 'data-active': active.value,
      'aria-label': props.message || 'Wave',
    }, [
      h('span', { class: 'wh-label' }, props.message),
      h('span', { class: 'hand wh-icon', ref: icon, 'aria-hidden': true },
        hand(active.value ?? props.gesture, props.skinTone)),
      props.variant === 'reaction' && h('span', { class: 'wh-count', 'aria-live': 'polite' }, count.value),
    ])
  },
})

export function install(app) {
  app.component(WaveHands.name, WaveHands)
}

export default { install }
