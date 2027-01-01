import { copyFile, mkdir, rm } from 'node:fs/promises'
import { build } from 'esbuild'

await rm('dist', { recursive: true, force: true })
await mkdir('dist')
for (const format of ['esm', 'cjs']) {
  await build({
    entryPoints: { library: 'src/index.js', react: 'src/react.js', vanilla: 'src/vanilla.js' },
    outdir: 'dist',
    bundle: true,
    packages: 'external',
    format,
    outExtension: { '.js': format === 'esm' ? '.mjs' : '.js' },
  })
}
for (const file of ['WaveHands.svelte', 'gestures.mjs', 'variants.mjs']) {
  await copyFile('src/' + file, 'dist/' + file)
}
