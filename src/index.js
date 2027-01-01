import { defineComponent, h, ref } from 'vue'
import { hand, play } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'

export const WaveHands = defineComponent({
  name: 'wave-hands',
  props: {
    message: { type: String, default: 'Hello there!' },
    gesture: String,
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
    function click() {
      play(icon.value, props.gesture, action => {
        if (action && props.variant === 'reaction') count.value++
        active.value = action
      })
    }
    return () => h('button', {
      type: 'button', class: 'message wh', ref: mountStyles, style: appearance(props),
      'data-variant': variantName(props.variant), 'data-active': active.value,
      'aria-label': props.message || 'Wave', onClick: click,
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
