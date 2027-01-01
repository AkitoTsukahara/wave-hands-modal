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
    await preview.press('Enter')
    assert.equal(await preview.getAttribute('data-active'), 'wave')
    if (variant === 'floating') assert.ok(await preview.locator('.wh-label').isVisible())
  }
  await page.fill('#message', message)
  await page.selectOption('#gesture', 'high-five')
  await page.click('input[value="medium-dark"]')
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
  for (const button of await output.locator('button').all()) {
    assert.equal(await button.textContent(), message + '✋🏾0')
    assert.equal(await button.evaluate(b => getComputedStyle(b).borderRadius), '99px')
    await button.press('Enter')
    await button.press('Enter')
    assert.equal(await button.locator('.wh-count').textContent(), '1')
  }
})
