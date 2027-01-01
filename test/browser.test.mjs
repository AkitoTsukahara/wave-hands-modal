import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { compile } from 'svelte/compiler'
import { gestures, hand, pickMessage } from '../dist/gestures.mjs'

test('message pools skip blanks and avoid immediate repeats', () => {
  assert.equal(pickMessage(['Hi', 'Hi', 'Hey'], 'wave', 'Hi'), 'Hey')
  assert.equal(pickMessage({ wave: ['Hi', 'Hey'] }, 'wave', 'Hey'), 'Hi')
  assert.equal(pickMessage({ peace: 'OK' }, 'peace', 'OK'), 'OK')
  assert.equal(pickMessage({ peace: 'OK' }, 'bounce'), undefined)
  assert.equal(pickMessage([' ', null], 'quick'), undefined)
})

test('tones, emoji presentation and unknown options', () => {
  const tones = ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark']
  assert.deepEqual(tones.map(t => hand('wave', t)), ['👋','👋🏻','👋🏼','👋🏽','👋🏾','👋🏿'])
  assert.equal(hand('constructor', 'unknown'), '👋')
  assert.equal(hand('peace'), '✌️')
})

test('CommonJS plugin and subpaths', () => {
  const require = createRequire(import.meta.url)
  const name = '@akito_tsukahara/wave-hands-modal'
  assert.equal(typeof require(name).install, 'function')
  assert.equal(typeof require(name + '/react').WaveHands, 'function')
  assert.equal(typeof require(name + '/vanilla').mountWaveHands, 'function')
})

test('browser entry points', async t => {
  const bundle = await build({
    stdin: { resolveDir: process.cwd(), contents: `
      import { createApp, h, resolveComponent } from 'vue'
      import { createElement } from 'react'
      import { createRoot } from 'react-dom/client'
      import { mount } from 'svelte'
      import plugin from '@akito_tsukahara/wave-hands-modal'
      import ReactHand from '@akito_tsukahara/wave-hands-modal/react'
      import SvelteHand from '@akito_tsukahara/wave-hands-modal/svelte'
      import { mountWaveHands } from '@akito_tsukahara/wave-hands-modal/vanilla'
      const props = { gesture:'high-five', skinTone:'medium', message:'Hi' }
      createApp({ render: () => h(resolveComponent('wave-hands')) }).use(plugin).mount('#vue')
      createRoot(document.querySelector('#react')).render(createElement(ReactHand, props))
      mount(SvelteHand, {target:document.querySelector('#svelte'),props})
      window.widget = mountWaveHands(document.querySelector('#html'), props)
    ` },
    bundle: true, write: false,
    plugins: [{ name: 'svelte', setup(builder) {
      builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => ({
        contents: compile(await readFile(path, 'utf8'), { filename: path }).js.code,
      }))
    } }],
  })
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.setContent('<div id="vue"></div><div id="react"></div><div id="svelte"></div><div id="html"></div>')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  assert.deepEqual(errors, [])
  await page.waitForSelector('#react button', {timeout: 3000})
  for (const id of ['vue', 'react', 'svelte', 'html']) {
    const button = page.locator('#' + id + ' button')
    assert.equal((await button.textContent()).trim(), id === 'vue' ? 'Hello there!👋' : 'Hi✋🏽')
    await button.press('Enter')
    assert.equal(await button.evaluate(b => b.getAnimations({subtree:true}).length), 1)
  }
  for (const gesture of gestures) {
    await page.evaluate(g => window.widget.update({gesture:g}), gesture)
    const duration = await page.locator('#html button').evaluate(b => {
      b.click()
      b.click()
      return b.getAnimations({subtree:true}).map(a => a.effect.getTiming().duration)
    })
    assert.equal(duration.length, 1)
    assert.ok(duration[0] >= 720)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => {
    Math.random = () => 0.99
    window.widget.update({gesture:'random', message:'<b>'})
  })
  const icon = page.locator('#html .wh-icon')
  await page.locator('#html button').click()
  assert.equal(await icon.textContent(), '✌🏽')
  assert.equal(await icon.evaluate(el => el.getAnimations()[0].effect.getTiming().duration), 400)
  await page.waitForFunction(() => document.querySelector('#html .wh-icon').textContent === '👋🏽', null, {timeout:2000})
  assert.equal(await page.locator('#html').textContent(), '<b>👋🏽')
  await page.evaluate(() => window.widget.update({
    trigger: 'auto', gesture: 'quick', speed: 2, interval: 500, variant: 'reaction',
  }))
  await page.waitForTimeout(100)
  assert.equal(await icon.evaluate(el => el.getAnimations().length), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const active = '#html button[data-active]'
  await page.waitForSelector(active, { timeout: 2000 })
  assert.equal(await icon.evaluate(el => el.getAnimations()[0].effect.getTiming().duration), 360)
  await page.waitForSelector(active, { state: 'detached', timeout: 2000 })
  await page.waitForSelector(active, { timeout: 2000 })
  assert.equal(await page.textContent('#html .wh-count'), '0')
  await page.evaluate(() => window.widget.update({ trigger: 'click', speed: 0.5, variant: 'bubble' }))
  assert.deepEqual(await page.locator('#html button').evaluate(b => {
    b.click()
    return b.getAnimations({ subtree: true }).map(a => a.effect.getTiming().duration).sort((a,b) => a-b)
  }), [860, 1440])
  await page.evaluate(() => {
    window.widget.update({ trigger: 'auto' })
    window.detachedIcon = document.querySelector('#html .wh-icon')
    window.widget.destroy()
  })
  await page.waitForTimeout(100)
  assert.equal(await page.evaluate(() => window.detachedIcon.getAnimations().length), 0)
  assert.equal(await page.locator('#html button').count(), 0)
  assert.deepEqual(errors, [])
})
