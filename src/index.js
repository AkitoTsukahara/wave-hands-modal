import { computed, defineComponent, h, ref, watchPostEffect } from 'vue'
import { bindPlayback, hand } from './gestures.mjs'
import { appearance, mountStyles, variantName } from './variants.mjs'

export const WaveHands = defineComponent({
  name: 'wave-hands',
  props: {
    message: { type: String, default: 'Hello there!' },
    messages: [Array, Object],
    sequence: Array,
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
    const frame = ref({})
    const label = computed(() => frame.value.text ?? props.message)
    const count = ref(0)
    const icon = ref(null)
    watchPostEffect(onCleanup => {
      if (!icon.value) return
      onCleanup(bindPlayback(icon.value, props, (next, manual) => {
        if (manual && props.variant === 'reaction') count.value++
        frame.value = next
      }))
    })
    return () => h('button', {
      type: 'button', class: 'message wh', ref: mountStyles, style: appearance(props),
      'data-variant': variantName(props.variant), 'data-active': frame.value.active,
      'aria-label': label.value || 'Wave',
    }, [
      h('span', { class: 'wh-label' }, label.value),
      h('span', { class: 'hand wh-icon', ref: icon, 'aria-hidden': true },
        hand(frame.value.active ?? frame.value.gesture ?? props.gesture, props.skinTone)),
      props.variant === 'reaction' && h('span', { class: 'wh-count', 'aria-live': 'polite' }, count.value),
    ])
  },
})

export function install(app) {
  app.component(WaveHands.name, WaveHands)
}

export default { install }
