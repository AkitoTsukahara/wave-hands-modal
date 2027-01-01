import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { build } from 'esbuild'
import { compile } from 'svelte/compiler'
import { parse, compileScript } from 'vue/compiler-sfc'

test('copy and run all four playground examples', async t => {
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  await page.goto(server.resolvedUrls.local[0])
  const message = '"Hi" </script> & {name} 👋'
  for (const variant of ['default', 'bubble', 'pop', 'sticker', 'floating', 'reaction']) {
    await page.selectOption('#variant', variant)
    const preview = page.locator('#preview button')
    assert.equal(await preview.getAttribute('data-variant'), variant)
    await page.fill('#colorHex', '#332244')
    await page.fill('#backgroundColorHex', '#ffddee')
    await page.press('#size', 'End')
    assert.equal(await preview.evaluate(el => getComputedStyle(el).zoom), '1.5')
    const surface = variant === 'bubble' ? preview.locator('.wh-label') : preview
    assert.equal(await surface.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 221, 238)')
    assert.equal(await preview.evaluate(el => getComputedStyle(el).color), 'rgb(51, 34, 68)')
    await preview.press('Enter')
    assert.equal(await preview.getAttribute('data-active'), 'wave')
    if (variant === 'floating') assert.ok(await preview.locator('.wh-label').isVisible())
  }
  await page.selectOption('#variant', 'bubble')
  assert.equal(await page.inputValue('#size'), '150')
  await page.click('#reset')
  assert.equal(await page.inputValue('#size'), '100')
  assert.equal(await page.locator('#preview .wh-label').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)')
  await page.selectOption('#variant', 'reaction')
  assert.equal(await page.inputValue('#colorHex'), '#332244')
  await page.selectOption('#messageMode', 'random')
  await page.fill('#messageList', 'Hello there!\n\nHi')
  await page.click('#preview button')
  assert.equal(await page.textContent('#preview .wh-label'), 'Hi')
  await page.selectOption('#messageMode', 'fixed')
  assert.doesNotMatch(await page.textContent('#code'), /messages:/)
  await page.fill('#message', message)
  await page.selectOption('#messageMode', 'gesture')
  await page.click('#mixGestures')
  await page.evaluate(() => { Math.random = () => 0.99 })
  await page.click('#preview button')
  assert.equal(await page.textContent('#preview .wh-label'), 'ピース！')
  const caption = 'Nice! </script> "🙌"'
  await page.fill('#byGesture [name="high-five"]', caption)
  await page.selectOption('#gesture', 'high-five')
  await page.click('input[value="medium-dark"]')
  await page.selectOption('#trigger', 'auto')
  await page.press('#speed', 'End')
  await page.press('#interval', 'Home')
  await page.waitForSelector('#preview [data-active]', { timeout: 2000 })
  assert.match(await page.textContent('#code'), /interval: 500/)
  await page.click('#pause')
  assert.equal(await page.locator('#preview button').getAttribute('data-active'), null)
  assert.match(await page.textContent('#code'), /trigger: "auto"/)
  await page.click('#pause')
  await page.waitForSelector('#preview [data-active]', { timeout: 2000 })
  await page.selectOption('#trigger', 'hover')
  assert.ok(await page.locator('#interval').isHidden())
  const output = await runExamples(page, browser)
  for (const button of await output.locator('button').all()) {
    assert.equal(await button.textContent(), message + '✋🏾0')
    assert.deepEqual(await button.evaluate(b => {
      const style = getComputedStyle(b)
      return [style.color, style.backgroundColor, style.zoom]
    }), ['rgb(51, 34, 68)', 'rgb(255, 221, 238)', '1.5'])
    assert.equal(await button.evaluate(b => getComputedStyle(b).borderRadius), '99px')
    await button.hover()
    assert.equal(await button.locator('.wh-icon').evaluate(icon =>
      icon.getAnimations()[0].effect.getTiming().duration), 400)
    assert.equal(await button.locator('.wh-label').textContent(), caption)
    assert.equal(await button.getAttribute('aria-label'), caption)
    await button.press('Enter')
    assert.equal(await button.locator('.wh-count').textContent(), '1')
  }
  await output.waitForFunction(() => !document.querySelector('[data-active]'), null, { timeout: 2000 })
  assert.deepEqual(await output.locator('.wh-label').allTextContents(), Array(4).fill(caption))
})


test('sequence editor and ordered playback across integrations', async t => {
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  page.setDefaultTimeout(4000)
  await page.goto(server.resolvedUrls.local[0])
  assert.ok(await page.locator('#sequence').isHidden())
  await page.selectOption('#messageMode', 'sequence')
  assert.ok(await page.locator('#byGesture').isHidden())
  assert.ok(await page.locator('#gesture').isHidden())
  await page.click('#addStep')
  assert.equal(await page.locator('#steps li').count(), 4)
  await page.click('#steps li:last-child [data-move=up]')
  await page.click('#steps li:first-child [data-move=down]')
  await page.click('#steps li:last-child [data-move=remove]')
  await page.selectOption('#steps li:last-child select', 'peace')
  await page.fill('#steps li:last-child input', 'Bye </script>')
  await page.press('#speed', 'End')
  await page.selectOption('#trigger', 'auto')
  await page.waitForSelector('#preview [data-active="high-five"]')
  await page.click('#pause')
  await page.click('#pause')
  await page.waitForSelector('#preview [data-active="wave"]')
  await page.selectOption('#trigger', 'click')
  const output = await runExamples(page, browser)
  const expected = [['high-five', 'ハイタッチ！'], ['wave', 'こんにちは！'], ['peace', 'Bye </script>']]
  for (const [gesture, text] of [...expected, expected[0]]) {
    await output.locator('button').evaluateAll(buttons => buttons.forEach(b => {
      b.click()
      b.click()
    }))
    await output.waitForFunction(name => document.querySelectorAll('[data-active="' + name + '"]').length === 4,
      gesture, { timeout: 2000 })
    assert.deepEqual(await output.locator('.wh-label').allTextContents(), Array(4).fill(text))
    await output.evaluate(() => document.getAnimations().forEach(a => a.finish()))
    await output.waitForFunction(() => !document.querySelector('[data-active]'), null, { timeout: 2000 })
  }
})

async function runExamples(page, browser) {
  await page.locator('#html').focus()
  const snippets = {}
  for (const name of ['html', 'vue', 'react', 'svelte']) {
    assert.equal(await page.locator('[aria-selected=true]').getAttribute('id'), name)
    await page.click('#copy')
    await page.getByText('コピーしました').waitFor({ timeout: 3000 })
    snippets[name] = await page.evaluate(() => navigator.clipboard.readText())
    assert.equal(snippets[name], await page.textContent('#code'))
    await page.locator('#' + name).press('ArrowRight')
  }

  const output = await browser.newPage()
  await output.route('https://cdn.jsdelivr.net/**', route => route.fulfill({
    path: 'dist/vanilla.mjs', contentType: 'text/javascript',
    headers: { 'Access-Control-Allow-Origin': '*' },
  }))
  await output.setContent(snippets.html)
  await output.waitForSelector('#hello button', { timeout: 3000 })

  const vue = compileScript(parse(snippets.vue).descriptor, { id: 'demo', inlineTemplate: true })
  const bundle = await build({
    stdin: { resolveDir: process.cwd(), contents: `
      import { createApp } from 'vue'
      import { createElement } from 'react'
      import { createRoot } from 'react-dom/client'
      import { mount } from 'svelte'
      import VueApp from 'example:vue'
      import ReactApp from 'example:react'
      import SvelteApp from 'example:svelte'
      createApp(VueApp).mount(document.body.appendChild(document.createElement('div')))
      createRoot(document.body.appendChild(document.createElement('div'))).render(createElement(ReactApp))
      mount(SvelteApp, {target:document.body})
    ` },
    bundle: true, write: false, jsx: 'automatic',
    plugins: [{ name: 'examples', setup(builder) {
      builder.onResolve({ filter: /^example:/ }, ({ path }) => ({ path, namespace: 'demo' }))
      builder.onLoad({ filter: /.*/, namespace: 'demo' }, ({ path }) => ({
        resolveDir: process.cwd(), loader: 'jsx',
        contents: {
          'example:vue': vue.content,
          'example:react': snippets.react,
          'example:svelte': compile(snippets.svelte, { filename: 'App.svelte' }).js.code,
        }[path],
      }))
      builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => ({
        contents: compile(await readFile(path, 'utf8'), { filename: path }).js.code,
      }))
    } }],
  })
  await output.addScriptTag({ content: bundle.outputFiles[0].text })
  await output.waitForFunction(() => document.querySelectorAll('button').length === 4, null, { timeout: 3000 })
  return output
}
