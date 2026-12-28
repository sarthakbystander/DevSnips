/**
 * PromiseToast — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material async promise toast transitioning smoothly across Deploying, Deployed, and Failed states with spinner, DM Mono duration readout, and Retry action.
 */
import { useEffect, useRef } from 'react';

export interface PromiseToastProps {
  className?: string;
}

const COMPONENT_CSS = `:root{
  color-scheme:light;
  --page:#f5f5f5;--surface:#ffffff;--top:#ffffff;--mid:#f6f6f6;--bottom:#efefef;
  --well:#f0f0f0;--hover:#ebebeb;--border:#d5d5d5;--rim-top:#ffffff;--control:#a3a3a3;
  --edge:rgba(255,255,255,.88);--shadow:rgba(0,0,0,.12);--shadow-lg:rgba(0,0,0,.18);
  --ink:#1e1e1e;--muted:#5c5c5c;--subtle:#767676;--rule:rgba(0,0,0,.09);
  --primary-top:#363636;--primary-bottom:#121212;--primary-rim:#202020;--primary-edge:#595959;
  --primary-ink:#f4f4f4;--primary-inset:rgba(255,255,255,.12);
  --danger:#a52736;--danger-bg:rgba(165,39,54,.08);--danger-rim:rgba(165,39,54,.28);
  --ok:#3f6212;--ok-dot:#65a30d;--warn:#92400e;--warn-dot:#d97706;
  --focus:#222222;
  --font:"Space Grotesk",system-ui,-apple-system,sans-serif;
  --mono:"DM Mono",Consolas,ui-monospace,monospace;
  --ease:cubic-bezier(.22,.8,.28,1.06);
  --r-sm:7px;--r-md:9px;--r-lg:11px;
}
@media(prefers-color-scheme:dark){
  :where(:root:not(.light):not([data-theme="light"])){
    color-scheme:dark;
    --page:#181818;--surface:#222222;--top:#2d2d2d;--mid:#242424;--bottom:#1e1e1e;
    --well:#181818;--hover:#2f2f2f;--border:#3c3c3c;--rim-top:#525252;--control:#6a6a6a;
    --edge:rgba(255,255,255,.09);--shadow:rgba(0,0,0,.44);--shadow-lg:rgba(0,0,0,.62);
    --ink:#efefef;--muted:#a8a8a8;--subtle:#808080;--rule:rgba(255,255,255,.09);
    --primary-top:#fcfcfc;--primary-bottom:#c9c9c9;--primary-rim:#d4d4d4;--primary-edge:#ffffff;
    --primary-ink:#181818;--primary-inset:rgba(255,255,255,.78);
    --danger:#f0949c;--danger-bg:rgba(165,39,54,.22);--danger-rim:rgba(240,148,156,.34);
    --ok:#bef264;--ok-dot:#a3e635;--warn:#fcd34d;--warn-dot:#fbbf24;
    --focus:#e5e5e5;
  }
}
:root:is(.dark,[data-theme="dark"]){
  color-scheme:dark;
  --page:#181818;--surface:#222222;--top:#2d2d2d;--mid:#242424;--bottom:#1e1e1e;
  --well:#181818;--hover:#2f2f2f;--border:#3c3c3c;--rim-top:#525252;--control:#6a6a6a;
  --edge:rgba(255,255,255,.09);--shadow:rgba(0,0,0,.44);--shadow-lg:rgba(0,0,0,.62);
  --ink:#efefef;--muted:#a8a8a8;--subtle:#808080;--rule:rgba(255,255,255,.09);
  --primary-top:#fcfcfc;--primary-bottom:#c9c9c9;--primary-rim:#d4d4d4;--primary-edge:#ffffff;
  --primary-ink:#181818;--primary-inset:rgba(255,255,255,.78);
  --danger:#f0949c;--danger-bg:rgba(165,39,54,.22);--danger-rim:rgba(240,148,156,.34);
  --ok:#bef264;--ok-dot:#a3e635;--warn:#fcd34d;--warn-dot:#fbbf24;
  --focus:#e5e5e5;
}
*,*::before,*::after{box-sizing:border-box}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
button:disabled{cursor:default;opacity:.45}
:is(button,input,select,summary,[tabindex]):focus-visible{outline:2px solid var(--focus);outline-offset:2px}
svg{width:16px;height:16px;flex:none;display:block}
h1,h2,h3,h4,p{margin:0}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
[hidden]{display:none!important}
.mono{font-family:var(--mono);font-size:11px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.muted{color:var(--muted)}
kbd{
  font-family:var(--mono);font-size:10px;line-height:1;letter-spacing:-.02em;
  padding:4px 6px;border-radius:5px;border:1px solid var(--border);border-top-color:var(--rim-top);
  background:var(--well);color:var(--muted);box-shadow:0 1px 0 var(--shadow);white-space:nowrap;
}
.ds-mat{position:relative;isolation:isolate;overflow:hidden}
.ds-tex{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:inherit;z-index:-1;pointer-events:none}
.ds-card{
  position:relative;isolation:isolate;
  background:linear-gradient(160deg,var(--top),var(--mid) 52%,var(--bottom));
  border:1px solid var(--border);border-top-color:var(--rim-top);
  border-radius:var(--r-lg);
  box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow),0 14px 30px -16px var(--shadow-lg);
}
.ds-btn{
  position:relative;isolation:isolate;overflow:hidden;
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  min-height:40px;padding:0 13px;border-radius:var(--r-md);
  border:1px solid var(--border);border-top-color:var(--rim-top);
  background:linear-gradient(160deg,var(--top),var(--bottom));
  color:var(--ink);font-size:13px;font-weight:600;letter-spacing:-.02em;white-space:nowrap;
  box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow);
  transition:transform 220ms var(--ease),border-color 220ms var(--ease),box-shadow 220ms var(--ease),filter 220ms var(--ease);
}
.ds-btn:active{transform:translateY(1px) scale(.975);box-shadow:inset 0 1px 4px var(--shadow)}
.ds-btn.primary{
  background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));
  color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge);
  box-shadow:0 1px 0 var(--primary-rim),0 3px 8px var(--shadow),inset 0 1px 0 var(--primary-inset);
}
.ds-btn.ghost{background:transparent;border-color:transparent;box-shadow:none;color:var(--muted)}
.ds-badge{
  display:inline-flex;align-items:center;gap:5px;min-height:21px;padding:0 7px;
  border-radius:5px;border:1px solid var(--border);background:var(--well);
  color:var(--muted);font:500 10.5px/1 var(--mono);white-space:nowrap;
}
.ds-status{min-height:18px;font:400 11px/1.3 var(--mono);color:var(--muted);letter-spacing:-.01em}
.ds-panel{
  position:relative;isolation:isolate;overflow:hidden;
  background:linear-gradient(165deg,var(--top),var(--surface) 48%,var(--bottom));
  border:1px solid var(--border);border-top-color:var(--rim-top);
  border-radius:var(--r-lg);padding:6px;
  box-shadow:inset 0 1px 0 var(--edge),0 2px 5px var(--shadow),0 20px 44px -20px var(--shadow-lg);
  transform-origin:top center;
  animation:ds-pop 240ms var(--ease);
}
.ds-panel-head{padding:8px 10px 9px;border-bottom:1px solid var(--rule);margin-bottom:5px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.ds-panel-head h3{font-size:13px;font-weight:700;letter-spacing:-.025em}
.ds-panel-head p{font-size:11.5px;color:var(--muted);margin-top:2px}
.ds-sep{height:1px;background:var(--rule);margin:5px 4px}
.ds-item{
  position:relative;isolation:isolate;overflow:hidden;
  width:100%;display:flex;align-items:center;gap:10px;
  min-height:37px;padding:6px 10px;border:1px solid transparent;border-radius:var(--r-sm);
  background:transparent;color:var(--ink);text-align:left;font-size:13px;font-weight:500;letter-spacing:-.015em;
  transition:background-color 180ms var(--ease),border-color 180ms var(--ease),color 180ms var(--ease),transform 180ms var(--ease);
}
.ds-item:active{transform:scale(.99)}
.ds-item svg{color:var(--muted)}
.ds-item.is-active,.ds-item[aria-selected="true"]{
  background:linear-gradient(158deg,var(--top),var(--mid));
  border-color:var(--border);border-top-color:var(--rim-top);
  box-shadow:inset 0 1px 0 var(--edge),0 1px 3px var(--shadow);
}
.ds-item.is-active svg{color:var(--ink)}
.ds-item.danger{color:var(--danger)}
.ds-item.danger svg{color:var(--danger)}
.ds-item .ds-item-text{flex:1;min-width:0;display:flex;flex-direction:column}
.ds-item .ds-item-text small{font-size:11px;color:var(--muted);font-weight:400}
.ds-well{
  border:1px solid var(--border);background:var(--well);border-radius:var(--r-sm);
  box-shadow:inset 0 1px 3px var(--shadow);
}
.ds-check{
  width:16px;height:16px;border-radius:4.5px;flex:none;display:grid;place-items:center;
  border:1px solid var(--control);background:var(--well);color:var(--primary-ink);
  box-shadow:inset 0 1px 2px var(--shadow);
  transition:background-color 180ms var(--ease),border-color 180ms var(--ease);
}
.ds-check svg{width:11px;height:11px;color:var(--primary-ink);opacity:0;transform:scale(.7);transition:opacity 160ms var(--ease),transform 160ms var(--ease)}
.ds-item .ds-check svg{color:var(--primary-ink)}
[aria-checked="true"] .ds-check,[aria-selected="true"] .ds-check,input:checked+.ds-check{
  background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));
  border-color:var(--primary-rim);border-top-color:var(--primary-edge);
  box-shadow:0 1px 2px var(--shadow),inset 0 1px 0 var(--primary-inset);
}
[aria-checked="true"] .ds-check svg,[aria-selected="true"] .ds-check svg,input:checked+.ds-check svg{opacity:1;transform:scale(1)}
.ds-radio{
  width:15px;height:15px;border-radius:50%;flex:none;display:grid;place-items:center;
  border:1px solid var(--control);background:var(--well);box-shadow:inset 0 1px 2px var(--shadow);
}
.ds-radio::after{content:"";width:7px;height:7px;border-radius:50%;background:var(--ink);transform:scale(0);transition:transform 180ms var(--ease)}
[aria-checked="true"] .ds-radio::after,input:checked+.ds-radio::after{transform:scale(1)}
.ds-search{
  display:flex;align-items:center;gap:8px;height:36px;padding:0 10px;
  border:1px solid var(--border);border-radius:var(--r-sm);background:var(--well);
  box-shadow:inset 0 1px 3px var(--shadow);margin:4px 4px 6px;
}
.ds-search input{flex:1;min-width:0;border:0;background:transparent;outline:0;font-size:12.5px;color:var(--ink)}
.ds-search input::placeholder{color:var(--subtle)}
.ds-search svg{color:var(--subtle);width:14px;height:14px}
.ds-foot{border-top:1px solid var(--rule);margin-top:5px;padding:7px 8px 3px;display:flex;align-items:center;justify-content:space-between;gap:8px;font:400 11px/1 var(--mono);color:var(--muted)}
.ds-link-btn{border:0;background:transparent;padding:4px 6px;border-radius:5px;font:500 11px/1 var(--mono);color:var(--muted);transition:color 160ms,background-color 160ms}
.ds-chev{width:14px;height:14px;color:var(--muted);transition:transform 220ms var(--ease)}
[aria-expanded="true"] .ds-chev{transform:rotate(180deg)}
.ds-dot{width:7px;height:7px;border-radius:50%;flex:none;background:currentColor}
@keyframes ds-pop{from{opacity:0;transform:translateY(-4px) scale(.985)}to{opacity:1;transform:none}}
@media(hover:hover) and (pointer:fine){
  .ds-btn:hover{border-color:var(--control);filter:brightness(1.04)}
  .ds-btn.ghost:hover{background:var(--hover);color:var(--ink)}
  .ds-item:hover{background:var(--hover)}
  .ds-item.danger:hover{background:var(--danger-bg);border-color:var(--danger-rim)}
  .ds-link-btn:hover{background:var(--hover);color:var(--ink)}
}
@media(prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
@media(forced-colors:active){
  .ds-tex{display:none}
  .ds-card,.ds-panel,.ds-btn,.ds-item.is-active{border:1px solid ButtonText}
}


.tw-wrap{width:min(100%,410px);display:grid;gap:12px}
.tw-stack{display:grid;gap:8px;min-height:66px;align-content:start}
.tw-toast{
  position:relative;isolation:isolate;overflow:hidden;
  display:flex;align-items:center;gap:11px;padding:11px 12px;
  border-radius:var(--r-lg);border:1px solid var(--border);border-top-color:var(--rim-top);
  background:linear-gradient(160deg,var(--top),var(--mid) 52%,var(--bottom));
  box-shadow:inset 0 1px 0 var(--edge),0 2px 5px var(--shadow),0 14px 28px -18px var(--shadow-lg);
  animation:ds-pop 240ms var(--ease);
}
.tw-ico{
  width:30px;height:30px;border-radius:7px;flex:none;display:grid;place-items:center;
  border:1px solid var(--border);border-top-color:var(--rim-top);background:var(--well);
  color:var(--ink);box-shadow:inset 0 1px 2px var(--shadow);
}
.tw-ico svg{width:15px;height:15px}
.tw-ico.ok{color:var(--ok-dot)}
.tw-ico.warn{color:var(--warn-dot)}
.tw-ico.err{color:var(--danger);border-color:var(--danger-rim);background:var(--danger-bg)}
.tw-copy{flex:1;min-width:0}
.tw-copy strong{display:block;font-size:13px;font-weight:700;letter-spacing:-.02em;line-height:1.25}
.tw-copy small{display:block;font-size:11.5px;color:var(--muted);line-height:1.35;margin-top:2px}
.tw-time{font:400 10px/1 var(--mono);color:var(--subtle);white-space:nowrap}
.tw-x{
  width:28px;height:28px;padding:0;border-radius:6px;border:1px solid transparent;
  background:transparent;color:var(--muted);display:grid;place-items:center;flex:none;
}
.tw-x svg{width:13px;height:13px}
.tw-bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--rule)}
.tw-bar i{display:block;height:100%;width:100%;background:var(--ink);opacity:.55;transform-origin:left center;transition:transform 200ms linear}
.tw-toast[data-tone="error"] .tw-bar i{background:var(--danger);opacity:.85}
.tw-toast[data-tone="success"] .tw-bar i{background:var(--ok-dot);opacity:.85}
.tw-toast[data-tone="warning"] .tw-bar i{background:var(--warn-dot);opacity:.85}
.tw-spin{width:14px;height:14px;border-radius:50%;border:2px solid var(--border);border-top-color:var(--ink);animation:tw-rot 700ms linear infinite}
@keyframes tw-rot{to{transform:rotate(360deg)}}
@media(hover:hover) and (pointer:fine){.tw-x:hover{background:var(--hover);border-color:var(--border);color:var(--ink)}}
@media(prefers-reduced-motion:reduce){.tw-spin{animation:none;border-top-color:var(--muted)}}

.pt-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pt-controls .ds-btn{flex:1;min-width:140px}`;

export function PromiseToast({ className = '' }: PromiseToastProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (() => {
      const ALPHABET = '08X8S0+010X:';
      const root = document.documentElement;
      const sysDark = matchMedia('(prefers-color-scheme: dark)');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const cache = new WeakMap();
      const ripples = new Map();
      const hovers = new WeakMap();
      let raf = 0;
    
      const isDark = () => {
        const dt = root.getAttribute('data-theme');
        if (dt === 'dark') return true;
        if (dt === 'light') return false;
        if (root.classList.contains('dark')) return true;
        if (root.classList.contains('light')) return false;
        return sysDark.matches;
      };
      const hash = (x, y) => {
        let n = Math.imul(x + 17, 374761393) + Math.imul(y + 29, 668265263);
        n = Math.imul(n ^ (n >>> 13), 1274126177);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
      };
    
      function paint(canvas, p = 1) {
        const host = canvas.parentElement;
        if (!host) return;
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const big = w > 180;
        const step = big ? 6.4 : 5.2;
        let rec = cache.get(canvas);
        if (!rec || rec.w !== w || rec.h !== h || rec.dpr !== dpr) {
          canvas.width = Math.ceil(w * dpr);
          canvas.height = Math.ceil(h * dpr);
          const pts = [];
          for (let y = 0; y < h / step; y++) {
            for (let x = 0; x < w / step; x++) {
              const n = hash(x, y);
              pts.push([(x + .5) * step, (y + .5) * step, n, ALPHABET[Math.floor(n * ALPHABET.length)]]);
            }
          }
          rec = { w, h, dpr, pts };
          cache.set(canvas, rec);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.font = (big ? '5.8' : '4.9') + 'px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
    
        const d = isDark();
        const isPrimary = host.classList.contains('primary') || host.classList.contains('ds-thumb');
        const isHeader = host.classList.contains('ds-panel-head') || host.classList.contains('ds-card-head');
        const tone = isPrimary ? (d ? 28 : 238) : (d ? 232 : 42);
        const wave = Math.sin(p * Math.PI);
        const ptr = hovers.get(host);
    
        for (const [x, y, n, ch] of rec.pts) {
          const u = x / w, v = y / h;
          const edge = Math.pow(Math.max(u, 1 - u * .35), 1.4);
          const band = Math.exp(-Math.pow((v - (.90 - .62 * u + .07 * Math.sin(u * 8))) / .28, 2));
          const ripple = Math.exp(-Math.pow((u + .32 * (1 - v) - (-.18 + p * 1.56)) / .14, 2)) * wave;
          let bloom = 0;
          if (ptr) {
            const dx = u - ptr.u, dy = v - ptr.v;
            bloom = Math.exp(-(dx * dx * 4.5 + dy * dy * 4.5)) * .28;
          }
          const baseAlpha = isPrimary ? .025 : (isHeader ? .012 : .008);
          const amp = isPrimary ? .22 : (isHeader ? .18 : .11);
          const a = (baseAlpha + amp * band * edge + .26 * ripple + bloom) * (.30 + .70 * n);
          if (a < .018) continue;
          ctx.fillStyle = `rgba(${tone},${tone},${tone},${Math.min(isPrimary ? .36 : .30, a)})`;
          ctx.fillText(ch, x, y);
        }
      }
    
      const ro = 'ResizeObserver' in window
        ? new ResizeObserver(entries => entries.forEach(e => {
            const c = e.target.querySelector(':scope > canvas.ds-tex');
            if (c) paint(c);
          }))
        : null;
    
      function scan() {
        rootEl.querySelectorAll('.ds-btn:not(.ghost),.ds-mat,.ds-thumb,.ds-panel-head,.ds-card-head').forEach(el => {
          if (el.querySelector(':scope > canvas.ds-tex')) return;
          if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
          el.style.isolation = 'isolate';
          el.style.overflow = el.style.overflow || 'hidden';
          const c = document.createElement('canvas');
          c.className = 'ds-tex';
          c.setAttribute('aria-hidden', 'true');
          el.prepend(c);
          ro?.observe(el);
          paint(c);
        });
      }
    
      function refreshAll() {
        document.querySelectorAll('canvas.ds-tex').forEach(c => paint(c));
      }
    
      function tick(now) {
        if (document.hidden || reduced.matches) { ripples.clear(); raf = 0; refreshAll(); return; }
        for (const [c, info] of ripples) {
          if (!c.isConnected) { ripples.delete(c); continue; }
          const p = Math.min(1, (now - info.start) / 480);
          paint(c, p);
          if (p === 1) ripples.delete(c);
        }
        raf = ripples.size ? requestAnimationFrame(tick) : 0;
      }
    
      document.addEventListener('pointermove', e => {
        if (reduced.matches || document.hidden || e.pointerType === 'touch') return;
        const host = e.target.closest('.ds-btn:not(.ghost),.ds-mat,.ds-thumb');
        if (!host) return;
        const c = host.querySelector(':scope > canvas.ds-tex');
        if (!c) return;
        const r = host.getBoundingClientRect();
        hovers.set(host, { u: (e.clientX - r.left) / r.width, v: (e.clientY - r.top) / r.height });
        paint(c);
      }, { passive: true });
    
      document.addEventListener('pointerout', e => {
        const host = e.target.closest('.ds-btn:not(.ghost),.ds-mat,.ds-thumb');
        if (!host || host.contains(e.relatedTarget)) return;
        hovers.delete(host);
        const c = host.querySelector(':scope > canvas.ds-tex');
        if (c) paint(c);
      }, { passive: true });
    
      document.addEventListener('click', e => {
        if (reduced.matches || document.hidden) return;
        const host = e.target.closest('.ds-btn:not(.ghost),.ds-mat,.ds-thumb');
        const c = host?.querySelector(':scope > canvas.ds-tex');
        if (!c) return;
        ripples.set(c, { start: performance.now() });
        if (!raf) raf = requestAnimationFrame(tick);
      });
    
      if ('MutationObserver' in window) {
        new MutationObserver(ms => {
          if (ms.some(m => m.type === 'attributes')) refreshAll();
          if (ms.some(m => m.type === 'childList')) scan();
        }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'], childList: true, subtree: true });
      }
      sysDark.addEventListener?.('change', refreshAll);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { cancelAnimationFrame(raf); raf = 0; ripples.clear(); }
        else refreshAll();
      });
      scan();
      window.__dsRefreshTex = () => { scan(); refreshAll(); };
    })();
    })();
    (() => {
    (() => {
      const root = rootEl.querySelector('[data-pt]');
      const toast = root.querySelector('#pt-toast');
      const ico = root.querySelector('#pt-ico');
      const title = root.querySelector('#pt-title');
      const sub = root.querySelector('#pt-sub');
      const time = root.querySelector('#pt-time');
      const retry = root.querySelector('#pt-retry');
      const bar = root.querySelector('#pt-bar');
      const okBtn = root.querySelector('#pt-ok');
      const errBtn = root.querySelector('#pt-err');
      const closeBtn = root.querySelector('#pt-close');
      let timer = 0;
    
      const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>';
      const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m7 7 10 10M17 7 7 17"/></svg>';
    
      const run = (shouldFail) => {
        clearTimeout(timer);
        toast.hidden = false;
        toast.dataset.tone = 'info';
        ico.className = 'tw-ico';
        ico.innerHTML = '<span class="tw-spin"></span>';
        title.textContent = 'Deploying to production…';
        sub.textContent = 'Uploading 14 immutable assets';
        time.textContent = '0.0s';
        retry.hidden = true;
        bar.style.transform = 'scaleX(.42)';
        window.__dsRefreshTex?.();
    
        timer = setTimeout(() => {
          if (shouldFail) {
            toast.dataset.tone = 'error';
            ico.className = 'tw-ico err';
            ico.innerHTML = CROSS;
            title.textContent = 'Deploy failed';
            sub.textContent = 'Healthcheck timed out in us-east-1';
            time.textContent = '1.2s';
            retry.hidden = false;
            bar.style.transform = 'scaleX(1)';
          } else {
            toast.dataset.tone = 'success';
            ico.className = 'tw-ico ok';
            ico.innerHTML = CHECK;
            title.textContent = 'Production deployed';
            sub.textContent = 'Edge bundle live · SHA 5a32e06';
            time.textContent = '1.2s';
            retry.hidden = true;
            bar.style.transform = 'scaleX(1)';
          }
          window.__dsRefreshTex?.();
        }, 950);
      };
      okBtn.addEventListener('click', () => run(false));
      errBtn.addEventListener('click', () => run(true));
      retry.addEventListener('click', () => run(false));
      closeBtn.addEventListener('click', () => { clearTimeout(timer); toast.hidden = true; okBtn.focus(); });
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <div className="tw-wrap" data-pt>
  <div className="pt-controls">
    <button type="button" className="ds-btn primary" id="pt-ok">Simulate deploy</button>
    <button type="button" className="ds-btn" id="pt-err">Simulate failure</button>
  </div>
  <div className="tw-stack" role="region" aria-label="Deployment notifications">
    <div className="tw-toast ds-mat" id="pt-toast" role="status" data-tone="success">
      <span className="tw-ico ok" id="pt-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg></span>
      <div className="tw-copy">
        <strong id="pt-title">Production deployed</strong>
        <small id="pt-sub">Edge bundle live · SHA 5a32e06</small>
      </div>
      <span className="tw-time" id="pt-time">1.4s</span>
      <button type="button" className="ds-btn" id="pt-retry" hidden style={{ minHeight: "26px", padding: "0 9px", fontSize: "11px" }}>Retry</button>
      <button type="button" className="tw-x" id="pt-close" aria-label="Dismiss notification"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
      <div className="tw-bar" aria-hidden="true"><i id="pt-bar"></i></div>
    </div>
  </div>
</div>
    </div>
  );
}

export default PromiseToast;
