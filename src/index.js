import { defineComponent, h, ref } from 'vue'
import { buttonStyle, hand, handStyle, play } from './gestures.mjs'

export const WaveHands = defineComponent({
  name: 'wave-hands',
  props: {
    message: { type: String, default: 'Hello there!' },
    gesture: String,
    skinTone: String,
  },
  setup(props) {
    const active = ref(null)
    const icon = ref(null)
    function click() {
      play(icon.value, props.gesture, action => { active.value = action })
    }
    return () => h('button', {
      type: 'button', class: 'message', style: buttonStyle,
      'aria-label': props.message || 'Wave', onClick: click,
    }, [
      props.message,
      h('span', { class: 'hand', ref: icon, style: handStyle, 'aria-hidden': true },
        hand(active.value ?? props.gesture, props.skinTone)),
    ])
  },
})

export function install(app) {
  app.component(WaveHands.name, WaveHands)
}

export default { install }
