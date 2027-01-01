<script>
  import { hand, play } from './gestures.mjs'
  import { mountStyles, variantName } from './variants.mjs'

  let { message = 'Hello there!', gesture = 'wave', skinTone = 'default', variant = 'default' } = $props()
  let active = $state(null)
  let count = $state(0)
  let icon

  function click() {
    play(icon, gesture, action => {
      if (action && variant === 'reaction') count++
      active = action
    })
  }
</script>

<button type="button" class="wh" use:mountStyles aria-label={message || 'Wave'}
  data-variant={variantName(variant)} data-active={active} onclick={click}>
  <span class="wh-label">{message}</span><span class="wh-icon" bind:this={icon} aria-hidden="true">{hand(active ?? gesture, skinTone)}</span>{#if variant === 'reaction'}<span class="wh-count" aria-live="polite">{count}</span>{/if}
</button>
