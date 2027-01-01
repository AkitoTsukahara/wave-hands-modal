<script>
  import { bindPlayback, hand } from './gestures.mjs'
  import { appearance, mountStyles, variantName } from './variants.mjs'

  /** @type {{ message?: string, gesture?: string, skinTone?: string, variant?: string,
   * trigger?: string, speed?: number, interval?: number,
   * color?: string, backgroundColor?: string, size?: number }} */
  let { message = 'Hello there!', gesture = 'wave', skinTone = 'default', variant = 'default',
    trigger, speed, interval, color, backgroundColor, size } = $props()
  let styles = $derived(appearance({ color, backgroundColor, size }))
  let active = $state(null)
  let count = $state(0)
  let icon

  $effect(() => bindPlayback(icon, { gesture, trigger, speed, interval }, (action, auto) => {
    if (action && !auto && variant === 'reaction') count++
    active = action
  }))
</script>

<button type="button" class="wh" use:mountStyles aria-label={message || 'Wave'}
  style:--wh-color={styles['--wh-color']} style:--wh-bg={styles['--wh-bg']}
  style:--wh-scale={styles['--wh-scale']}
  data-variant={variantName(variant)} data-active={active}>
  <span class="wh-label">{message}</span><span class="wh-icon" bind:this={icon} aria-hidden="true">{hand(active ?? gesture, skinTone)}</span>{#if variant === 'reaction'}<span class="wh-count" aria-live="polite">{count}</span>{/if}
</button>
