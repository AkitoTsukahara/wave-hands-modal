export const variants = ['default', 'bubble', 'pop', 'reaction', 'sticker', 'floating']

export function variantName(value) {
  return variants.includes(value) ? value : 'default'
}

// Validate before serializing into inline styles, including during server rendering.
function hex(value) {
  return typeof value === 'string' && /^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value)
    ? value : undefined
}

export function appearance({ color, backgroundColor, size }) {
  return {
    '--wh-color': hex(color),
    '--wh-bg': hex(backgroundColor),
    '--wh-scale': Number.isFinite(size) ? String(Math.min(150, Math.max(75, size)) / 100) : undefined,
  }
}

// Register once per document or shadow root. No browser globals at import time.
export function mountStyles(element) {
  if (!element) return
  const root = element.getRootNode()
  const host = root.head || (root.host ? root : element.ownerDocument.head)
  if (host.querySelector('style[data-wave-hands]')) return
  const style = element.ownerDocument.createElement('style')
  style.dataset.waveHands = ''
  style.textContent = css
  host.append(style)
}

const css = `
button.wh {
  display:inline-flex; align-items:center; justify-content:center; position:relative;
  box-sizing:border-box; max-width:100%; gap:12px; overflow:visible; cursor:pointer;
  font:650 21px/1.3 system-ui,sans-serif; color:var(--wh-color,#192e25); zoom:var(--wh-scale,1);
  padding:0; border:0; background:transparent; text-align:center;
}
.wh .wh-label { overflow-wrap:anywhere; min-width:0 }
.wh .wh-label:empty { display:none }
.wh .wh-icon { display:inline-block; flex:none; transform-origin:50% 80%; font:normal 37px/1.2 system-ui }
.wh[data-variant=default] { font:inherit; font-size:32px; gap:.25em; padding:.15em; color:var(--wh-color,inherit); background:var(--wh-bg,transparent) }
.wh[data-variant=default] .wh-icon { font:inherit }

.wh[data-variant=bubble] { flex-direction:column; gap:18px }
.wh[data-variant=bubble] .wh-label {
  position:relative; box-sizing:border-box; max-width:100%; background:var(--wh-bg,white);
  border:2px solid; padding:12px 23px; border-radius:22px; box-shadow:0 4px currentColor;
}
.wh[data-variant=bubble] .wh-label::after {
  content:""; position:absolute; width:14px; height:14px; background:var(--wh-bg,white);
  left:calc(50% - 8px); bottom:-9px; transform:rotate(45deg);
  border:solid currentColor; border-width:0 2px 2px 0; box-shadow:3px 3px currentColor;
}
.wh[data-variant=bubble] .wh-icon { font-size:56px }
.wh[data-variant=bubble]::before,.wh[data-variant=bubble]::after {
  content:"✦"; position:absolute; color:#e8a931; font-size:22px; bottom:32px; right:calc(50% + 42px)
}
.wh[data-variant=bubble]::after { bottom:6px; font-size:16px; left:calc(50% + 42px); right:auto }

.wh[data-variant=pop] {
  background:var(--wh-bg,#c7f49d); border:3px solid; border-radius:19px; box-shadow:0 7px currentColor;
  padding:13px 25px; font-weight:800; font-size:23px;
}
.wh[data-variant=pop]:active { transform:translateY(6px); box-shadow:0 1px currentColor }

.wh[data-variant=reaction] {
  background:var(--wh-bg,white); box-shadow:0 6px 25px #18382b20,0 0 0 1px #82988644;
  border-radius:99px; padding:7px 23px 7px 7px; font-size:18px; gap:14px;
}
@media (max-width:420px) {
  .wh[data-variant=reaction] { gap:7px; padding-right:14px }
  .wh[data-variant=reaction] .wh-count { padding-left:7px }
}
.wh[data-variant=reaction] .wh-icon {
  order:-1; display:grid; place-items:center; width:48px; height:48px;
  border-radius:50%; font-size:27px; background:#ffebce;
}
.wh .wh-count { font:500 14px system-ui; border-left:1px solid #8d9e9755; padding-left:15px }

.wh[data-variant=sticker] {
  width:152px; min-height:152px; padding:20px 29px 29px; flex-direction:column;
  background:var(--wh-bg,#d6c2ff); color:var(--wh-color,#352448); border-radius:76px;
  box-shadow:0 0 0 6px white,0 6px 0 6px #302f391f;
  transform:rotate(-9deg); gap:2px; font-size:18px; font-weight:850;
}
.wh[data-variant=sticker]::before {
  content:""; position:absolute; inset:6px; border:1.6px dashed; border-radius:inherit;
}
.wh[data-variant=sticker] .wh-label { max-width:100%; text-wrap:balance; line-height:1.12 }
.wh[data-variant=sticker] .wh-icon { order:-1; font-size:49px }

.wh[data-variant=floating] {
  border-radius:50%; background:var(--wh-bg,#284b41); width:70px; height:70px; box-shadow:0 8px 20px #13253930;
}
.wh[data-variant=floating] .wh-label {
  position:absolute; bottom:82px; width:max-content; max-width:min(220px,calc(70vw / var(--wh-scale,1)));
  background:var(--wh-bg,#192e25); color:var(--wh-color,white); border-radius:13px; font-size:15px;
  padding:8px 15px; visibility:hidden; pointer-events:none;
}
.wh[data-variant=floating]:is(:hover,:focus-visible,[data-active]) .wh-label { visibility:visible }
.wh[data-variant=floating]::after {
  content:""; position:absolute; background:#46c887; border:3px solid white;
  width:12px; height:12px; border-radius:50%; right:0; top:0;
}
@media (prefers-reduced-motion:reduce) {
  .wh[data-variant=pop]:active { transform:none; background:#acdf7f }
}
`
