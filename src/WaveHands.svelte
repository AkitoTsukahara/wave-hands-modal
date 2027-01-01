<script>
  import { bindPlayback, hand } from './gestures.mjs'
  import { appearance, mountStyles, variantName } from './variants.mjs'

  /** @type {{ message?: string, gesture?: string, skinTone?: string, variant?: string,
   * sequence?: Array<{ gesture: string, message?: string }>,
   * messages?: string[] | Record<string, string | string[]>,
   * trigger?: string, speed?: number, interval?: number,
   * color?: string, backgroundColor?: string, size?: number }} */
  let { message = 'Hello there!', gesture = 'wave', skinTone = 'default', variant = 'default',
    messages, sequence, trigger, speed, interval, color, backgroundColor, size } = $props()
  let styles = $derived(appearance({ color, backgroundColor, size }))
  /** @type {{ active?: string, text?: string, gesture?: string }} */
  let frame = $state({})
  let label = $derived(frame.text ?? message)
  let count = $state(0)
  let icon

  $effect(() => bindPlayback(icon, { gesture, trigger, speed, interval, messages, sequence }, (next, manual) => {
    if (manual && variant === 'reaction') count++
    frame = next
  }))
</script>

<button type="button" class="wh" use:mountStyles aria-label={label || 'Wave'}
  style:--wh-color={styles['--wh-color']} style:--wh-bg={styles['--wh-bg']}
  style:--wh-scale={styles['--wh-scale']}
  data-variant={variantName(variant)} data-active={frame.active}>
  <span class="wh-label">{label}</span><span class="wh-icon" bind:this={icon} aria-hidden="true">{hand(frame.active ?? frame.gesture ?? gesture, skinTone)}</span>{#if variant === 'reaction'}<span class="wh-count" aria-live="polite">{count}</span>{/if}
</button>
