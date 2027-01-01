<script>
  import { buttonStyle, hand, handStyle, play } from './gestures.mjs'

  let { message = 'Hello there!', gesture = 'wave', skinTone = 'default' } = $props()
  let active = $state(null)
  let icon

  function styleString(styles) {
    return Object.entries(styles).map(([key, value]) =>
      key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ':' + value
    ).join(';')
  }
</script>

<button type="button" style={styleString(buttonStyle)} aria-label={message || 'Wave'}
  onclick={() => play(icon, gesture, action => active = action)}>
  {message}<span bind:this={icon} style={styleString(handStyle)} aria-hidden="true">{hand(active ?? gesture, skinTone)}</span>
</button>
