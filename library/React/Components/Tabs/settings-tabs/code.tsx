/**
 * SettingsTabs — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material workspace settings console with vertical tabs, tactile toggle switches, masked API key with reveal/copy, and live Save confirmation.
 */
import { useEffect, useRef } from 'react';

export interface SettingsTabsProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{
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


.set-card{width:min(100%,700px);overflow:hidden;display:grid;grid-template-columns:204px minmax(0,1fr)}
.set-rail{padding:12px;border-right:1px solid var(--rule);background:var(--well);display:grid;gap:4px;align-content:start}
.set-rail h2{font:500 10px/1 var(--mono);letter-spacing:.07em;text-transform:uppercase;color:var(--subtle);padding:4px 8px 8px}
.set-tab{position:relative;isolation:isolate;overflow:hidden;width:100%;display:flex;align-items:center;gap:9px;min-height:36px;padding:0 10px;border-radius:var(--r-sm);border:1px solid transparent;background:transparent;color:var(--muted);font-size:12.5px;font-weight:500;text-align:left;transition:all 200ms var(--ease)}
.set-tab[aria-selected="true"]{color:var(--primary-ink);background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 3px var(--shadow),inset 0 1px 0 var(--primary-inset);font-weight:600}
.set-main{display:flex;flex-direction:column;min-width:0}
.set-body{padding:18px 20px;display:grid;gap:14px;flex:1;align-content:start}
.set-title{font-size:16px;font-weight:700;letter-spacing:-.03em}
.set-field{display:grid;gap:5px}
.set-field label{font:500 11px/1 var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.set-input{height:38px;padding:0 11px;border-radius:var(--r-sm);border:1px solid var(--border);background:var(--well);color:var(--ink);font-size:13px;box-shadow:inset 0 1px 3px var(--shadow)}
.set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:var(--r-sm);border:1px solid var(--border);background:var(--well)}
.set-row strong{display:block;font-size:13px;font-weight:600}
.set-row small{display:block;font-size:11.5px;color:var(--muted)}
.set-sw{width:40px;height:22px;padding:2px;border-radius:999px;border:1px solid var(--control);background:var(--page);position:relative;flex:none;transition:background-color 220ms var(--ease),border-color 220ms var(--ease)}
.set-sw::after{content:"";display:block;width:16px;height:16px;border-radius:50%;background:var(--muted);transition:transform 220ms var(--ease),background-color 220ms var(--ease)}
.set-sw[aria-checked="true"]{background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));border-color:var(--primary-rim)}
.set-sw[aria-checked="true"]::after{transform:translateX(18px);background:var(--primary-ink)}
.set-foot{border-top:1px solid var(--rule);padding:11px 20px;display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--surface)}
.set-card{min-width:0;max-width:100%}.set-tablist{display:grid;gap:4px;align-content:start}@media(max-width:560px){.set-card{grid-template-columns:minmax(0,1fr)}.set-rail{border-right:0;border-bottom:1px solid var(--rule);display:flex;flex-direction:row;overflow-x:auto;padding:8px;gap:6px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.set-rail h2{display:none}.set-tablist{display:flex;flex-direction:row;gap:6px;min-width:max-content}.set-tab{flex:0 0 auto;width:auto;white-space:nowrap;padding:0 12px}.set-body{padding:16px}.set-row{flex-wrap:wrap}.set-foot{flex-wrap:wrap;padding:12px 16px}}`;

export function SettingsTabs({ className = '' }: SettingsTabsProps) {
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
      const root = rootEl.querySelector('[data-set]');
      const tabs = [...root.querySelectorAll('[role="tab"]')];
      const panels = [...root.querySelectorAll('[role="tabpanel"]')];
      const status = root.querySelector('#set-status');
      const keyEl = root.querySelector('#set-key');
      const FULL_KEY = 'ds_live_91f0c4a82b6e8f2a';
      let shown = false;
    
      const tablist = root.querySelector('[role="tablist"]');
      const mqMobile = matchMedia('(max-width:560px)');
      const syncOrient = () => { if (tablist) tablist.setAttribute('aria-orientation', mqMobile.matches ? 'horizontal' : 'vertical'); };
      syncOrient(); mqMobile.addEventListener?.('change', syncOrient);
      const select = idx => {
        const i = (idx + tabs.length) % tabs.length;
        tabs.forEach((t, k) => {
          const on = k === i;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          t.classList.toggle('ds-thumb', on);
          if (!on) t.querySelector(':scope > canvas.ds-tex')?.remove();
          panels[k].hidden = !on;
        });
        window.__dsRefreshTex?.();
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => select(i));
        t.addEventListener('keydown', e => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select(i + 1); tabs[(i + 1) % tabs.length].focus(); }
          else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select(i - 1); tabs[(i - 1 + tabs.length) % tabs.length].focus(); }
        });
      });
      root.querySelectorAll('[role="switch"]').forEach(sw => sw.addEventListener('click', () => {
        sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
        status.textContent = 'Unsaved changes.';
      }));
      root.querySelector('#set-reveal').addEventListener('click', e => {
        shown = !shown;
        keyEl.textContent = shown ? FULL_KEY : 'ds_live_••••••••••••8f2a';
        e.target.textContent = shown ? 'Hide' : 'Show';
      });
      root.querySelector('#set-copy').addEventListener('click', async e => {
        try { await navigator.clipboard.writeText(FULL_KEY); } catch {}
        e.target.textContent = 'Copied';
        setTimeout(() => { e.target.textContent = 'Copy'; }, 1400);
      });
      root.querySelector('#set-save').addEventListener('click', () => { status.textContent = 'Saved just now.'; });
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-card set-card" data-set aria-label="Workspace settings">
  <nav className="set-rail" aria-label="Settings">
    <h2>Settings</h2>
    <div role="tablist" aria-orientation="vertical" aria-label="Settings panels" className="set-tablist">
      <button type="button" className="set-tab ds-thumb" role="tab" id="set-t0" aria-selected="true" aria-controls="set-p0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" /></svg><span>General</span></button>
      <button type="button" className="set-tab" role="tab" id="set-t1" aria-selected="false" aria-controls="set-p1" tabIndex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M12 2 4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-4Z" /></svg><span>Security</span></button>
      <button type="button" className="set-tab" role="tab" id="set-t2" aria-selected="false" aria-controls="set-p2" tabIndex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="15" r="4" /><path d="m10.8 12.2 9.2-9.2M17 6l3 3" /></svg><span>API keys</span></button>
      <button type="button" className="set-tab" role="tab" id="set-t3" aria-selected="false" aria-controls="set-p3" tabIndex="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" /></svg><span>Alerts</span></button>
    </div>
  </nav>
  <div className="set-main">
    <div className="set-body" id="set-p0" role="tabpanel" aria-labelledby="set-t0">
      <div><h3 className="set-title">General</h3><p className="muted" style={{ fontSize: "12.5px" }}>Workspace identity and default region.</p></div>
      <div className="set-field"><label htmlFor="set-ws">Workspace name</label><input id="set-ws" className="set-input" defaultValue="DevSnips Studio" /></div>
      <div className="set-field"><label htmlFor="set-slug">Slug</label><input id="set-slug" className="set-input mono" defaultValue="devsnips-studio" /></div>
    </div>
    <div className="set-body" id="set-p1" role="tabpanel" aria-labelledby="set-t1" hidden>
      <div><h3 className="set-title">Security</h3><p className="muted" style={{ fontSize: "12.5px" }}>Authentication and session enforcement.</p></div>
      <div className="set-row"><div><strong>Require 2FA</strong><small>Hardware key or TOTP for all members</small></div><button type="button" className="set-sw" role="switch" aria-checked="true" aria-label="Require 2FA"></button></div>
      <div className="set-row"><div><strong>Audit logging</strong><small>Stream events to cold storage</small></div><button type="button" className="set-sw" role="switch" aria-checked="true" aria-label="Audit logging"></button></div>
    </div>
    <div className="set-body" id="set-p2" role="tabpanel" aria-labelledby="set-t2" hidden>
      <div><h3 className="set-title">API keys</h3><p className="muted" style={{ fontSize: "12.5px" }}>Scoped runtime credentials.</p></div>
      <div className="set-row" style={{ alignItems: "center" }}>
        <code className="mono" id="set-key" style={{ fontSize: "12px", color: "var(--ink)" }}>ds_live_••••••••••••8f2a</code>
        <div style={{ display: "flex", gap: "4px" }}>
          <button type="button" className="ds-link-btn" id="set-reveal">Show</button>
          <button type="button" className="ds-link-btn" id="set-copy">Copy</button>
        </div>
      </div>
    </div>
    <div className="set-body" id="set-p3" role="tabpanel" aria-labelledby="set-t3" hidden>
      <div><h3 className="set-title">Alerts</h3><p className="muted" style={{ fontSize: "12.5px" }}>Deploy and incident routing.</p></div>
      <div className="set-row"><div><strong>Failed builds</strong><small>Immediate webhook notification</small></div><button type="button" className="set-sw" role="switch" aria-checked="true" aria-label="Failed builds"></button></div>
      <div className="set-row"><div><strong>Weekly digest</strong><small>Monday snapshot in UTC</small></div><button type="button" className="set-sw" role="switch" aria-checked="false" aria-label="Weekly digest"></button></div>
    </div>
    <footer className="set-foot">
      <span className="ds-status" id="set-status" role="status">All changes saved.</span>
      <button type="button" className="ds-btn primary" style={{ minHeight: "34px", padding: "0 14px" }} id="set-save">Save changes</button>
    </footer>
  </div>
</section>
    </div>
  );
}

export default SettingsTabs;
