/**
 * DockNavigation — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material dock navigation bar with tactile beveled items, active indicator, tooltips, keyboard focus rings, and reduced-motion support.
 */
import { useEffect, useRef } from 'react';

export interface DockNavigationProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-react-dock{inline-size:min(100%,428px);min-inline-size:0;container-type:inline-size;color:var(--ink);color-scheme:dark;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--primary-inset:#ffffff90;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
:root[data-theme=light] .ds-react-dock,:root.light:not(.dark):not([data-theme=dark]) .ds-react-dock{color-scheme:light;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light) .ds-react-dock{color-scheme:light;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}}
.ds-react-dock,:where(.ds-react-dock) *,:where(.ds-react-dock) *::before,:where(.ds-react-dock) *::after{box-sizing:border-box}
:where(.ds-react-dock) button,:where(.ds-react-dock) a{font:inherit;color:inherit}:where(.ds-react-dock) button{cursor:pointer}:where(.ds-react-dock) button:focus-visible,:where(.ds-react-dock) a:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
:where(.ds-react-dock) .ds-dock{--slot:clamp(44px,calc((100vw - 40px)/6),68px);--tile:calc(var(--slot) - 12px);display:grid;justify-items:center;gap:16px;max-width:100%;isolation:isolate}
:where(.ds-react-dock) .ds-dock-nav{display:flex;align-items:center;justify-content:center;position:relative;isolation:isolate;max-width:100%;padding:11px 9px 16px;border-radius:15px;border:1px solid var(--border);background:linear-gradient(159deg,var(--top),var(--bottom) 80%);box-shadow:inset 0 1px 0 var(--edge),inset 0 -1px 2px var(--shadow),0 13px 29px -14px var(--shadow),0 2px 7px var(--shadow);transition:border-radius .24s var(--ease)}
:where(.ds-react-dock) .ds-dock-nav::before{content:"";position:absolute;inset:3px;border:1px solid var(--edge);border-radius:inherit;pointer-events:none;z-index:-1}
:where(.ds-react-dock) .ds-dock-material{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:inherit;pointer-events:none;z-index:-1}
:where(.ds-react-dock) .ds-item{position:relative;display:grid;place-items:center;width:var(--slot);height:calc(var(--tile) + 4px);min-width:44px;flex:none;text-decoration:none;outline:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;z-index:1}
:where(.ds-react-dock) .ds-item[data-near=true],:where(.ds-react-dock) .ds-item:focus-visible{z-index:4}
:where(.ds-react-dock) .ds-item:focus-visible{outline:none}
:where(.ds-react-dock) .ds-item::after{content:"";position:absolute;bottom:-8px;width:5px;height:3px;border-radius:3px;transform:scaleX(.65);background:transparent;transition:background-color .24s,transform .24s var(--ease);pointer-events:none}
:where(.ds-react-dock) .ds-item[aria-current=page]::after{background:var(--ink);transform:scaleX(1.35)}
:where(.ds-react-dock) .ds-tile{position:relative;isolation:isolate;display:grid;place-items:center;width:var(--tile);height:var(--tile);border:1px solid var(--border);border-top-color:var(--control);border-radius:11px;background:linear-gradient(151deg,var(--top),var(--well) 88%);box-shadow:inset 0 1px 0 var(--edge),0 2px 4px -1px var(--shadow),inset 0 -1px 2px var(--shadow);color:var(--muted);transform-origin:50% 75%;pointer-events:none;overflow:hidden;transition:color .24s,border-radius .24s var(--ease),border-color .24s,box-shadow .24s}
:where(.ds-react-dock) .ds-tile::after{content:"";position:absolute;inset:3px;border:1px solid var(--edge);border-radius:inherit;pointer-events:none;z-index:-1}
:where(.ds-react-dock) .ds-item[aria-current=page] .ds-tile{background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 3px 7px var(--shadow),inset 0 1px 0 var(--primary-inset)}
:where(.ds-react-dock) .ds-item[data-near=true]:not([aria-current]) .ds-tile{color:var(--ink);border-color:var(--control)}
:where(.ds-react-dock) .ds-item:focus-visible .ds-tile{outline:2px solid var(--focus);outline-offset:3px}
:where(.ds-react-dock) .ds-item:active .ds-glyph{scale:.89}
:where(.ds-react-dock) .ds-glyph{position:relative;display:block;width:61%;height:61%;transition:scale .18s var(--ease)}
:where(.ds-react-dock) .ds-glyph svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
:where(.ds-react-dock) .ds-glyph [data-mech]{transform-box:fill-box;transform-origin:center}
:where(.ds-react-dock) .ds-glyph [data-mech=open],:where(.ds-react-dock) .ds-glyph [data-mech=handle]{transform-origin:center bottom}
:where(.ds-react-dock) .ds-glyph .ds-fill{opacity:0}
:where(.ds-react-dock) .ds-item[aria-current=page] .ds-fill{opacity:1}
:where(.ds-react-dock) .ds-item[aria-current=page] .ds-outline{opacity:0}
:where(.ds-react-dock) .ds-glyph .ds-pixels{display:none;image-rendering:pixelated}
:where(.ds-react-dock) .ds-glyph .ds-wash{opacity:.21}
:where(.ds-react-dock) .ds-glyph .ds-detail{opacity:.82}
:where(.ds-react-dock) .ds-dock[data-skin=pixel] .ds-glyph svg{display:none}
:where(.ds-react-dock) .ds-dock[data-skin=pixel] .ds-glyph .ds-pixels{display:block}
:where(.ds-react-dock) .ds-dock[data-skin=pixel] .ds-item[aria-current=page] .ds-wash{opacity:.42}
:where(.ds-react-dock) .ds-dock[data-skin=pixel] .ds-tile{border-radius:3px}
:where(.ds-react-dock) .ds-dock[data-skin=pixel] .ds-dock-nav{border-radius:6px}
:where(.ds-react-dock) .ds-dock[data-skin=pixel] .ds-item::after{border-radius:0}
:where(.ds-react-dock) .ds-label{position:absolute;z-index:7;bottom:calc(100% + 9px);left:50%;transform:translate(-50%,var(--label-y,0px));padding:6px 9px;border:1px solid var(--border);border-radius:6px;background:linear-gradient(150deg,var(--top),var(--well));color:var(--ink);box-shadow:inset 0 1px 0 var(--edge),0 3px 7px var(--shadow);font-size:12px;letter-spacing:-.02em;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}
:where(.ds-react-dock) .ds-item[data-near=true] .ds-label,:where(.ds-react-dock) .ds-item:focus-visible .ds-label{opacity:1}
:where(.ds-react-dock) .ds-mode{display:flex;position:relative;isolation:isolate;align-items:center;padding:3px;gap:2px;border:1px solid var(--border);border-radius:9px;background:var(--well);box-shadow:inset 0 2px 4px var(--shadow),0 1px 0 var(--edge)}
:where(.ds-react-dock) .ds-mode-plate{position:absolute;inset:3px auto 3px 3px;width:var(--plate-width,0px);transform:translateX(var(--plate-x,0px));border:1px solid var(--border);border-top-color:var(--control);border-radius:6px;background:linear-gradient(152deg,var(--top),var(--surface));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow);pointer-events:none;z-index:-1;transition:transform .24s var(--ease),width .24s var(--ease)}
:where(.ds-react-dock) .ds-mode button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:35px;padding:0 10px;border:0;background:transparent;color:var(--muted);font-size:12px;letter-spacing:-.015em;border-radius:6px;white-space:nowrap;transition:color .24s}
:where(.ds-react-dock) .ds-mode button[aria-pressed=true]{color:var(--ink);font-weight:700}
:where(.ds-react-dock) .ds-mode svg{width:13px;height:13px;stroke-width:1.4;flex:none}
:where(.ds-react-dock) .ds-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;clip:rect(0,0,0,0);overflow:hidden;white-space:nowrap}
@media(hover:none),(pointer:coarse),(max-width:430px){:where(.ds-react-dock) .ds-dock-nav{padding:8px 6px 13px;border-radius:12px}:where(.ds-react-dock) .ds-item{height:calc(var(--tile) + 19px);align-content:start;padding-top:2px}:where(.ds-react-dock) .ds-tile{border-radius:8px}:where(.ds-react-dock) .ds-label{opacity:1;bottom:0;left:50%;padding:0;border:0;background:none;box-shadow:none;color:var(--muted);font-size:9px;letter-spacing:-.04em;transform:translateX(-50%);line-height:12px}:where(.ds-react-dock) .ds-item[aria-current=page] .ds-label{color:var(--ink)}:where(.ds-react-dock) .ds-item::after{bottom:-6px}:where(.ds-react-dock) .ds-mode button{min-height:44px;min-width:70px}:where(.ds-react-dock) .ds-glyph{width:64%;height:64%}}
@media(max-width:340px){:where(.ds-react-dock) .ds-dock{--tile:calc(var(--slot) - 8px);gap:13px}:where(.ds-react-dock) .ds-label{font-size:9px}:where(.ds-react-dock) .ds-dock-nav{padding:8px 5px 13px}}
@media(max-width:300px){:where(.ds-react-dock) .ds-dock{--slot:54px;--tile:44px}:where(.ds-react-dock) .ds-dock-nav{display:grid;grid-template-columns:repeat(3,var(--slot));row-gap:12px;padding:10px}}
@media(prefers-reduced-motion:reduce){:where(.ds-react-dock) .ds-dock *,:where(.ds-react-dock) .ds-dock *::before,:where(.ds-react-dock) .ds-dock *::after{animation:none!important;transition:none!important}:where(.ds-react-dock) .ds-item:active .ds-glyph{scale:1}}
@media(forced-colors:active){:where(.ds-react-dock) .ds-dock-material{display:none}:where(.ds-react-dock) .ds-item[aria-current=page] .ds-tile{color:Highlight;border:1px solid Highlight}:where(.ds-react-dock) .ds-item[aria-current=page]::after{background:Highlight}:where(.ds-react-dock) .ds-item:focus-visible .ds-tile{outline-color:Highlight}}
@supports (inline-size:1cqi){:where(.ds-react-dock) .ds-dock{--slot:clamp(44px,calc((100cqi - 20px)/6),68px)}}
@container (max-width:390px){:where(.ds-react-dock) .ds-dock-nav{padding:8px 6px 13px;border-radius:12px}:where(.ds-react-dock) .ds-item{height:calc(var(--tile) + 19px);align-content:start;padding-top:2px}:where(.ds-react-dock) .ds-tile{border-radius:8px}:where(.ds-react-dock) .ds-label{opacity:1;bottom:0;left:50%;padding:0;border:0;background:none;box-shadow:none;color:var(--muted);font-size:9px;letter-spacing:-.04em;transform:translateX(-50%);line-height:12px}:where(.ds-react-dock) .ds-item[aria-current=page] .ds-label{color:var(--ink)}:where(.ds-react-dock) .ds-item::after{bottom:-6px}:where(.ds-react-dock) .ds-mode button{min-height:44px;min-width:70px}:where(.ds-react-dock) .ds-glyph{width:64%;height:64%}}
@container (max-width:340px){:where(.ds-react-dock) .ds-dock{--tile:calc(var(--slot) - 8px);gap:13px}:where(.ds-react-dock) .ds-label{font-size:9px}:where(.ds-react-dock) .ds-dock-nav{padding:8px 5px 13px}}
@container (max-width:285px){:where(.ds-react-dock) .ds-dock{--slot:54px;--tile:44px}:where(.ds-react-dock) .ds-dock-nav{display:grid;grid-template-columns:repeat(3,var(--slot));row-gap:12px;padding:10px}}
@container (max-width:184px){:where(.ds-react-dock) .ds-dock-nav{grid-template-columns:repeat(2,var(--slot))}}`;

export function DockNavigation({ className = '' }: DockNavigationProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = rootRef.current;
    const host = container?.querySelector<HTMLElement>('[data-dock]');
    const nav = host?.querySelector('nav');
    const modes = host?.querySelector<HTMLElement>('.ds-mode');
    const plate = modes?.querySelector<HTMLElement>('.ds-mode-plate');
    const status = host?.querySelector<HTMLElement>('[role=status]');
    if (!container || !host || !nav || !modes || !plate || !status) return;

    const entries = Array.from(nav.querySelectorAll('a')).flatMap(link => {
      const tile = link.querySelector<HTMLElement>('.ds-tile');
      const glyph = tile?.querySelector<HTMLElement>('.ds-glyph');
      return tile && glyph ? [{ link, tile, glyph }] : [];
    });
    if (entries.length < 2) return;

    const links = entries.map(entry => entry.link);
    const modeButtons = Array.from(modes.querySelectorAll('button'));
    const root = document.documentElement;
    const scope = new AbortController();
    const options = { signal: scope.signal };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover:hover) and (pointer:fine) and (min-width:431px)');
    const system = matchMedia('(prefers-color-scheme: dark)');
    const live = () => !scope.signal.aborted && host.isConnected && !document.hidden;
    const springEnabled = () => fine.matches && !motion.matches && host.clientWidth > 390;
    const pixel = () => host.dataset.skin === 'pixel';
    const states = links.map(() => ({ x: 0, v: 0 }));
    let pointer: number | null = null;
    let keyboard: number | null = null;
    let target: number | null = null;
    let near = -1;
    let frame = 0;
    let last = 0;
    let grainFrame = 0;
    const animations = new Map<number, Animation>();
    const partAnimations = new Map<SVGElement, Animation>();
    const inkFrames = [
      ['none', 'rotate(-8deg)', 'rotate(5deg)', 'none'],
      ['none', 'rotate(-14deg)', 'rotate(5deg)', 'none'],
      ['none', 'translateY(-1px) scale(1.06,.94)', 'none'],
      ['none', 'rotate(-7deg)', 'rotate(4deg)', 'none'],
      ['none', 'perspective(100px) rotateX(-16deg)', 'none'],
      ['none', 'rotate(25deg)', 'none'],
    ];
    const gestures: Record<string, string[]> = {
      open: ['none', 'translateY(1.3px) scaleY(.90)', 'none'],
      turn: ['none', 'scaleX(.65)', 'none'],
      blink: ['none', 'scaleY(.16)', 'none'],
      dot0: ['none', 'translateY(-2px)', 'none'],
      dot1: ['none', 'translateY(-2px)', 'none'],
      dot2: ['none', 'translateY(-2px)', 'none'],
      handle: ['none', 'scaleY(1.21)', 'none'],
      card: ['none', 'translateY(-2px)', 'none'],
      clasp: ['none', 'translateX(1px)', 'none'],
    };
    type Cell = { x: number; y: number; n: number; c: string };
    const cache = new WeakMap<HTMLCanvasElement, {
      w: number; h: number; dpr: number; pitch: number; cells: Cell[];
    }>();
    const active = new Map<HTMLCanvasElement, { start: number | null; p: number }>();
    const alphabet = '08X8S0+010X:';
    const noise = (x: number, y: number) => {
      let n = Math.imul(x + 17, 374761393) + Math.imul(y + 29, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const dark = () => {
      const theme = root.getAttribute('data-theme');
      if (theme === 'dark' || theme === 'light') return theme === 'dark';
      if (root.classList.contains('dark')) return true;
      if (root.classList.contains('light')) return false;
      return system.matches;
    };
    const rgba = (tone: number, alpha: number) =>
      'rgba(' + tone + ',' + tone + ',' + tone + ',' + Math.min(1, Math.max(0, alpha)) + ')';

    function cue(index: number) {
      const glyph = entries[index]?.glyph;
      if (motion.matches || !live() || !glyph?.animate) return;
      animations.get(index)?.cancel();
      const easing = pixel() ? 'steps(4,end)' : 'cubic-bezier(.22,.62,.28,1)';
      const selector = pixel() ? '.ds-pixels [data-mech]' : '.ds-outline [data-mech]';
      glyph.querySelectorAll<SVGElement>(selector).forEach(part => {
        const kind = part.dataset.mech;
        const transforms = kind && gestures[kind];
        if (!kind || !transforms) return;
        partAnimations.get(part)?.cancel();
        partAnimations.set(part, part.animate(transforms.map(transform => ({ transform })), {
          duration: kind === 'blink' ? 220 : 330,
          delay: kind.startsWith('dot') ? 48 * Number(kind.slice(3)) : 0,
          easing,
        }));
      });
      const frames = inkFrames[index];
      if (frames) animations.set(index, glyph.animate(
        frames.map(transform => ({ transform })), { duration: 440, easing },
      ));
    }

    function resetTransforms() {
      states.forEach((state, index) => {
        state.x = state.v = 0;
        entries[index].tile.style.transform = 'none';
        links[index].style.setProperty('--label-y', '0px');
      });
    }

    function request() {
      if (!frame && live() && springEnabled()) frame = requestAnimationFrame(tick);
    }

    function changeTarget() {
      target = keyboard ?? pointer;
      const index = target === null ? -1 : Math.max(0, Math.min(links.length - 1, Math.round(target)));
      if (near !== index) {
        if (near >= 0) links[near].removeAttribute('data-near');
        near = index;
        if (index >= 0) {
          links[index].dataset.near = 'true';
          if (keyboard === null) cue(index);
        }
      }
      if (!springEnabled()) { resetTransforms(); return; }
      request();
    }

    function tick(now: number) {
      frame = 0;
      if (!live() || !springEnabled()) { resetTransforms(); return; }
      const dt = Math.min(.05, (now - (last || now - 16)) / 1000);
      last = now;
      let moving = false;
      states.forEach((state, index) => {
        const distance = target === null ? 8 : index - target;
        const goal = target === null ? 0 : Math.exp(-1.18 * distance * distance);
        const k = 24;
        const e = Math.exp(-k * dt);
        const d = state.x - goal;
        const c = state.v + k * d;
        state.x = goal + (d + c * dt) * e;
        state.v = (state.v - k * c * dt) * e;
        if (Math.abs(state.x - goal) < .0005 && Math.abs(state.v) < .012) {
          state.x = goal;
          state.v = 0;
        } else moving = true;
        const shift = target === null ? 0 : Math.tanh(distance * 1.45) * state.x * 6;
        const y = -11 * state.x;
        const scale = 1 + .32 * state.x;
        entries[index].tile.style.transform =
          'translate(' + shift.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + scale.toFixed(3) + ')';
        links[index].style.setProperty('--label-y', (y - 11 * state.x).toFixed(2) + 'px');
      });
      if (moving) request();
      else last = 0;
    }

    function draw(canvas: HTMLCanvasElement | null, progress = 1) {
      if (!canvas?.isConnected) return;
      const ctx = canvas.getContext('2d');
      const { clientWidth: w, clientHeight: h, parentElement: parent } = canvas;
      if (!ctx || !w || !h || !parent) return;
      const surface = parent === nav;
      const primary = parent.classList.contains('ds-tile') &&
        parent.parentElement?.hasAttribute('aria-current');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pitch = surface ? 6.2 : pixel() ? 4.4 : 5.2;
      let record = cache.get(canvas);
      if (!record || record.w !== w || record.h !== h || record.dpr !== dpr || record.pitch !== pitch) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        const cells: Cell[] = [];
        for (let y = 0; y < Math.ceil(h / pitch); y++) {
          for (let x = 0; x < Math.ceil(w / pitch); x++) {
            const n = noise(x, y);
            cells.push({ x: (x + .5) * pitch, y: (y + .5) * pitch, n, c: alphabet[Math.floor(n * alphabet.length)] });
          }
        }
        record = { w, h, dpr, pitch, cells };
        cache.set(canvas, record);
      }

      const isDark = dark();
      const tone = primary ? (isDark ? 43 : 236) : (isDark ? 236 : 45);
      const front = -.18 + progress * 1.6;
      const travel = Math.sin(progress * Math.PI);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = (surface ? '5.8px' : pixel() ? '4.3px' : '4.9px') + ' Consolas,monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const cell of record.cells) {
        const u = cell.x / w;
        const v = cell.y / h;
        const curve = Math.exp(-Math.pow((v - (.91 - .65 * u + .08 * Math.sin(u * 9))) / .25, 2));
        const wave = Math.exp(-Math.pow((u + .32 * (1 - v) - front) / .15, 2)) * travel;
        const edge = Math.pow(Math.abs(v - .5) * 2, 1.5);
        const mask = surface ? .1 + .9 * Math.pow(u, 2) : .12 + .88 * edge;
        const alpha = (.018 + (surface ? .22 : .52) * curve + .48 * wave) * mask * (.35 + .65 * cell.n);
        if (cell.n > .68 && alpha > .16) {
          ctx.fillStyle = rgba(tone, alpha * .18);
          ctx.fillRect(cell.x - 2, cell.y - 2, 4, 4);
        }
        ctx.fillStyle = rgba(tone, alpha);
        ctx.fillText(cell.c, cell.x, cell.y);
      }
    }

    function redraw() {
      host?.querySelectorAll('canvas').forEach(canvas => draw(canvas, active.get(canvas)?.p ?? 1));
    }

    function pulse(canvas: HTMLCanvasElement | null) {
      if (!canvas || motion.matches || !live()) return;
      active.set(canvas, { start: null, p: 0 });
      if (!grainFrame) grainFrame = requestAnimationFrame(grainTick);
    }

    function grainTick(now: number) {
      if (!live() || motion.matches) {
        active.clear();
        grainFrame = 0;
        redraw();
        return;
      }
      for (const [canvas, state] of active) {
        state.start ??= now;
        state.p = Math.min(1, (now - state.start) / 500);
        draw(canvas, state.p);
        if (state.p >= 1) active.delete(canvas);
      }
      grainFrame = active.size ? requestAnimationFrame(grainTick) : 0;
    }

    function stopSpring() {
      if (frame) cancelAnimationFrame(frame);
      frame = last = 0;
      pointer = keyboard = target = null;
      if (near >= 0) links[near].removeAttribute('data-near');
      near = -1;
      resetTransforms();
    }

    function stopMotion() {
      stopSpring();
      if (grainFrame) cancelAnimationFrame(grainFrame);
      grainFrame = 0;
      active.clear();
      animations.forEach(animation => animation.cancel());
      partAnimations.forEach(animation => animation.cancel());
      animations.clear();
      partAnimations.clear();
    }

    function reset() {
      stopMotion();
      redraw();
    }

    function select(index: number, announce = false) {
      if (index < 0) return;
      links.forEach((link, i) => {
        if (i === index) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      redraw();
      if (announce) {
        cue(index);
        pulse(entries[index].tile.querySelector('canvas'));
        pulse(nav?.querySelector('canvas') ?? null);
        const route = links[index].hash.slice(1);
        if (status) status.textContent = links[index].getAttribute('aria-label') + ' selected';
        host?.dispatchEvent(new CustomEvent('docknavigate', { detail: { route }, bubbles: true }));
      }
    }

    function syncHash() {
      const hash = window.location.hash;
      select(hash ? links.findIndex(link => link.hash === hash) : 0);
    }

    function moveMode() {
      const button = modeButtons.find(button => button.getAttribute('aria-pressed') === 'true');
      if (!button || !plate) return;
      plate.style.setProperty('--plate-x', (button.offsetLeft - 3) + 'px');
      plate.style.setProperty('--plate-width', button.offsetWidth + 'px');
      draw(plate.querySelector('canvas'));
    }

    function resize() {
      // A settled spring still owns transforms even when frame is zero.
      if (!springEnabled()) stopSpring();
      moveMode();
      redraw();
    }

    const linkIndex = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a') : null;
      return link ? links.indexOf(link) : -1;
    };

    nav.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || !springEnabled()) return;
      const first = links[0].getBoundingClientRect();
      const end = links[links.length - 1].getBoundingClientRect();
      const gap = (end.x + end.width / 2 - first.x - first.width / 2) / (links.length - 1) || first.width;
      pointer = Math.max(-.5, Math.min(links.length - .5, (event.clientX - first.x - first.width / 2) / gap));
      keyboard = null;
      changeTarget();
    }, options);
    for (const type of ['pointerleave', 'pointercancel']) {
      nav.addEventListener(type, () => { pointer = null; changeTarget(); }, options);
    }
    nav.addEventListener('focusin', event => {
      const index = linkIndex(event);
      if (index >= 0 && links[index].matches(':focus-visible')) {
        keyboard = index;
        changeTarget();
      }
    }, options);
    nav.addEventListener('focusout', () => { keyboard = null; changeTarget(); }, options);
    nav.addEventListener('keydown', event => {
      const index = linkIndex(event);
      if (index < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 :
        (index + step + links.length) % links.length;
      links[next].focus();
    }, options);
    links.forEach((link, index) => link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
      select(index, true);
    }, options));
    modeButtons.forEach(button => button.addEventListener('click', () => {
      host.dataset.skin = button.dataset.style ?? 'carbon';
      modeButtons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      moveMode();
      redraw();
      pulse(plate.querySelector('canvas'));
      status.textContent = (pixel() ? 'Pixel' : 'Carbon') + ' style';
    }, options));

    const sizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    const themeObserver = typeof MutationObserver === 'function' ? new MutationObserver(redraw) : null;
    sizeObserver?.observe(host);
    themeObserver?.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    window.addEventListener('hashchange', syncHash, options);
    window.addEventListener('resize', resize, options);
    system.addEventListener?.('change', redraw, options);
    motion.addEventListener?.('change', reset, options);
    fine.addEventListener?.('change', reset, options);
    document.addEventListener('visibilitychange', reset, options);
    syncHash();
    resize();

    return () => {
      scope.abort();
      sizeObserver?.disconnect();
      themeObserver?.disconnect();
      stopMotion();
    };
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ds-react-dock ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <div className="ds-dock" data-dock data-skin="carbon">
 <nav className="ds-dock-nav" aria-label="Application dock">
  <canvas className="ds-dock-material" aria-hidden="true"></canvas>
<a className="ds-item" href="#finder" aria-label="Finder" aria-current="page"><span className="ds-tile"><canvas className="ds-dock-material" aria-hidden="true"></canvas><span className="ds-glyph"><svg className="ds-pixels" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path className="ds-wash" fill="currentColor" d="M4 5h5v1h-5zM4 6h6v1h-6zM4 7h14v1h-14zM4 8h15v1h-15zM4 9h1v1h-1zM3 10h2v1h-2zM15 10h5v1h-5zM3 11h1v1h-1zM6 11h15v1h-15zM5 12h15v1h-15zM5 13h4v1h-4zM10 13h4v1h-4zM15 13h5v1h-5zM5 14h4v1h-4zM10 14h4v1h-4zM15 14h5v1h-5zM5 15h6v1h-6zM13 15h6v1h-6zM4 16h15v1h-15zM4 17h15v1h-15zM4 18h14v1h-14z" /><path className="ds-ink" fill="currentColor" d="M4 3h6v1h-6zM3 4h7v1h-7zM2 5h2v1h-2zM9 5h2v1h-2zM2 6h2v1h-2zM10 6h9v1h-9zM2 7h2v1h-2zM18 7h2v1h-2zM2 8h2v1h-2zM19 8h1v1h-1zM2 9h2v1h-2zM5 9h16v1h-16zM2 10h1v1h-1zM5 10h10v1h-10zM20 10h2v1h-2zM2 11h1v1h-1zM4 11h2v1h-2zM21 11h1v1h-1zM2 12h3v1h-3zM20 12h2v1h-2zM2 13h3v1h-3zM20 13h2v1h-2zM2 14h3v1h-3zM20 14h1v1h-1zM2 15h3v1h-3zM11 15h2v1h-2zM19 15h2v1h-2zM2 16h2v1h-2zM19 16h2v1h-2zM2 17h2v1h-2zM19 17h1v1h-1zM2 18h2v1h-2zM18 18h2v1h-2zM3 19h16v1h-16zM3 20h15v1h-15z" /><path className="ds-ink" data-mech="blink" fill="currentColor" d="M9 13h1v1h-1zM14 13h1v1h-1zM9 14h1v1h-1zM14 14h1v1h-1z" /></svg><svg className="ds-fill" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19.9057 9C20.2877 9 20.6549 9.05664 21 9.16156V9C21 7.34315 19.6569 6 18 6H14.1213C13.9224 6 13.7316 5.92098 13.591 5.78033L11.4697 3.65901C11.0477 3.23705 10.4754 3 9.87868 3H6C4.34315 3 3 4.34315 3 6V9.16152C3.34508 9.05663 3.71223 9 4.09421 9H19.9057Z" fill="currentColor" /><path d="M4.0943 10.5C2.72506 10.5 1.67327 11.7127 1.86691 13.0682L2.72405 19.0682C2.8824 20.1767 3.83173 21 4.95144 21H19.0486C20.1683 21 21.1176 20.1767 21.276 19.0682L22.1331 13.0682C22.3268 11.7127 21.275 10.5 19.9058 10.5H4.0943Z" fill="currentColor" /></svg><svg className="ds-outline" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path data-mech="open" d="M3.74999 9.77602C3.86203 9.7589 3.97698 9.75 4.09426 9.75H19.9057C20.023 9.75 20.138 9.7589 20.25 9.77602" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="open" d="M3.74999 9.77602C2.55399 9.9588 1.68982 11.0788 1.86688 12.3182L2.72402 18.3182C2.88237 19.4267 3.83169 20.25 4.95141 20.25H19.0486C20.1683 20.25 21.1176 19.4267 21.276 18.3182L22.1331 12.3182C22.3102 11.0788 21.446 9.9588 20.25 9.77602" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M3.74999 9.77602V6C3.74999 4.75736 4.75735 3.75 5.99999 3.75H9.87867C10.2765 3.75 10.658 3.90804 10.9393 4.18934L13.0607 6.31066C13.342 6.59197 13.7235 6.75 14.1213 6.75H18C19.2426 6.75 20.25 7.75736 20.25 9V9.77602" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></span><span className="ds-label" aria-hidden="true">Finder</span></a><a className="ds-item" href="#safari" aria-label="Safari"><span className="ds-tile"><canvas className="ds-dock-material" aria-hidden="true"></canvas><span className="ds-glyph"><svg className="ds-pixels" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path className="ds-wash" fill="currentColor" d="M11 4h2v1h-2zM7 5h1v1h-1zM16 5h1v1h-1zM6 6h2v1h-2zM16 6h2v1h-2zM5 7h2v1h-2zM17 7h2v1h-2zM5 8h3v1h-3zM16 8h3v1h-3zM4 9h3v1h-3zM17 9h3v1h-3zM4 10h3v1h-3zM17 10h3v1h-3zM4 13h3v1h-3zM17 13h3v1h-3zM4 14h3v1h-3zM17 14h3v1h-3zM5 15h2v1h-2zM17 15h2v1h-2zM5 16h2v1h-2zM17 16h2v1h-2zM6 17h2v1h-2zM16 17h2v1h-2zM7 18h1v1h-1zM16 18h1v1h-1zM11 19h2v1h-2z" /><path className="ds-wash" data-mech="turn" fill="currentColor" d="M10 5h4v1h-4zM9 6h6v1h-6zM9 7h6v1h-6zM8 8h8v1h-8zM8 9h8v1h-8zM8 10h8v1h-8zM8 13h8v1h-8zM8 14h8v1h-8zM9 15h6v1h-6zM9 16h6v1h-6zM9 17h6v1h-6zM10 18h4v1h-4z" /><path className="ds-ink" fill="currentColor" d="M9 2h6v1h-6zM7 3h10v1h-10zM5 4h6v1h-6zM13 4h1v1h-1zM16 4h3v1h-3zM4 5h3v1h-3zM17 5h3v1h-3zM4 6h2v1h-2zM18 6h2v1h-2zM3 7h2v1h-2zM7 7h1v1h-1zM16 7h1v1h-1zM19 7h2v1h-2zM3 8h2v1h-2zM19 8h2v1h-2zM2 9h2v1h-2zM7 9h1v1h-1zM16 9h1v1h-1zM20 9h2v1h-2zM2 10h2v1h-2zM7 10h1v1h-1zM16 10h1v1h-1zM20 10h2v1h-2zM2 11h6v1h-6zM16 11h6v1h-6zM2 12h6v1h-6zM16 12h6v1h-6zM2 13h2v1h-2zM7 13h1v1h-1zM16 13h1v1h-1zM20 13h2v1h-2zM2 14h2v1h-2zM7 14h1v1h-1zM16 14h1v1h-1zM20 14h2v1h-2zM3 15h2v1h-2zM7 15h1v1h-1zM16 15h1v1h-1zM19 15h2v1h-2zM3 16h2v1h-2zM7 16h1v1h-1zM16 16h1v1h-1zM19 16h2v1h-2zM4 17h2v1h-2zM18 17h2v1h-2zM4 18h3v1h-3zM17 18h3v1h-3zM5 19h6v1h-6zM13 19h6v1h-6zM7 20h10v1h-10zM9 21h6v1h-6z" /><path className="ds-ink" data-mech="turn" fill="currentColor" d="M8 5h2v1h-2zM14 5h2v1h-2zM8 6h1v1h-1zM15 6h1v1h-1zM8 7h1v1h-1zM15 7h1v1h-1zM8 11h8v1h-8zM8 12h8v1h-8zM8 15h1v1h-1zM15 15h1v1h-1zM8 16h1v1h-1zM15 16h1v1h-1zM8 17h1v1h-1zM15 17h1v1h-1zM8 18h2v1h-2zM14 18h2v1h-2z" /><path className="ds-detail" fill="currentColor" d="M14 4h2v1h-2z" /></svg><svg className="ds-fill" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21.7214 12.7517C21.7404 12.5036 21.75 12.2529 21.75 11.9999C21.75 10.4758 21.4003 9.03328 20.7767 7.74835C19.5396 8.92269 18.0671 9.85146 16.4374 10.4565C16.4789 10.9655 16.5 11.4803 16.5 11.9999C16.5 13.1011 16.4051 14.1802 16.2229 15.2293C18.2163 14.7277 20.0717 13.8792 21.7214 12.7517Z" fill="currentColor" /><path d="M14.6343 15.5501C14.874 14.4043 15 13.2168 15 11.9999C15 11.6315 14.9885 11.2659 14.9657 10.9032C14.0141 11.1299 13.021 11.2499 12 11.2499C10.979 11.2499 9.98594 11.1299 9.0343 10.9032C9.01155 11.2659 9 11.6315 9 11.9999C9 13.2168 9.12601 14.4043 9.3657 15.5501C10.2246 15.6817 11.1043 15.7499 12 15.7499C12.8957 15.7499 13.7754 15.6817 14.6343 15.5501Z" fill="currentColor" /><path d="M9.77224 17.119C10.5028 17.2054 11.2462 17.2499 12 17.2499C12.7538 17.2499 13.4972 17.2054 14.2278 17.119C13.714 18.7746 12.9575 20.3235 12 21.724C11.0425 20.3235 10.286 18.7746 9.77224 17.119Z" fill="currentColor" /><path d="M7.77705 15.2293C7.59493 14.1802 7.5 13.1011 7.5 11.9999C7.5 11.4803 7.52114 10.9655 7.56261 10.4565C5.93286 9.85146 4.46039 8.92269 3.22333 7.74835C2.59973 9.03328 2.25 10.4758 2.25 11.9999C2.25 12.2529 2.25964 12.5036 2.27856 12.7517C3.92826 13.8792 5.78374 14.7277 7.77705 15.2293Z" fill="currentColor" /><path d="M21.3561 14.7525C20.3404 18.2104 17.4597 20.8705 13.8776 21.5693C14.744 20.1123 15.4185 18.5278 15.8664 16.8508C17.8263 16.44 19.6736 15.7231 21.3561 14.7525Z" fill="currentColor" /><path d="M2.64395 14.7525C4.32642 15.7231 6.17372 16.44 8.13356 16.8508C8.58146 18.5278 9.25602 20.1123 10.1224 21.5693C6.54027 20.8705 3.65964 18.2104 2.64395 14.7525Z" fill="currentColor" /><path d="M13.8776 2.43055C16.3991 2.92245 18.5731 4.3862 19.9937 6.41599C18.9351 7.48484 17.6637 8.34251 16.2483 8.92017C15.862 6.58282 15.0435 4.39132 13.8776 2.43055Z" fill="currentColor" /><path d="M12 2.27588C13.4287 4.36548 14.4097 6.78537 14.805 9.39744C13.9083 9.62756 12.9684 9.74993 12 9.74993C11.0316 9.74993 10.0917 9.62756 9.19503 9.39744C9.5903 6.78537 10.5713 4.36548 12 2.27588Z" fill="currentColor" /><path d="M10.1224 2.43055C8.95648 4.39132 8.13795 6.58282 7.75171 8.92017C6.33629 8.34251 5.06489 7.48484 4.00635 6.41599C5.42689 4.3862 7.60085 2.92245 10.1224 2.43055Z" fill="currentColor" /></svg><svg className="ds-outline" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 21C16.1926 21 19.7156 18.1332 20.7157 14.2529" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 21C7.80742 21 4.28442 18.1332 3.2843 14.2529" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="turn" d="M12 21C14.4853 21 16.5 16.9706 16.5 12C16.5 7.02944 14.4853 3 12 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="turn" d="M12 21C9.51472 21 7.5 16.9706 7.5 12C7.5 7.02944 9.51472 3 12 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 3C15.3652 3 18.299 4.84694 19.8431 7.58245" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 3C8.63481 3 5.70099 4.84694 4.15692 7.58245" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M19.8431 7.58245C17.7397 9.40039 14.9983 10.5 12 10.5C9.00172 10.5 6.26027 9.40039 4.15692 7.58245" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M19.8431 7.58245C20.5797 8.88743 21 10.3946 21 12C21 12.778 20.9013 13.5329 20.7157 14.2529" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M20.7157 14.2529C18.1334 15.6847 15.1619 16.5 12 16.5C8.8381 16.5 5.86662 15.6847 3.2843 14.2529" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M3.2843 14.2529C3.09871 13.5329 3 12.778 3 12C3 10.3946 3.42032 8.88743 4.15692 7.58245" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></span><span className="ds-label" aria-hidden="true">Safari</span></a><a className="ds-item" href="#messages" aria-label="Messages"><span className="ds-tile"><canvas className="ds-dock-material" aria-hidden="true"></canvas><span className="ds-glyph"><svg className="ds-pixels" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path className="ds-wash" fill="currentColor" d="M5 5h12v1h-12zM4 6h15v1h-15zM4 7h16v1h-16zM4 8h16v1h-16zM4 9h17v1h-17zM4 10h3v1h-3zM17 10h4v1h-4zM4 11h3v1h-3zM17 11h4v1h-4zM4 12h17v1h-17zM4 13h17v1h-17zM4 14h16v1h-16zM4 15h15v1h-15zM6 16h12v1h-12zM8 17h2v1h-2zM8 18h1v1h-1z" /><path className="ds-wash" data-mech="dot0" fill="currentColor" d="M9 10h2v1h-2zM9 11h2v1h-2z" /><path className="ds-wash" data-mech="dot1" fill="currentColor" d="M13 10h2v1h-2zM13 11h2v1h-2z" /><path className="ds-ink" fill="currentColor" d="M4 4h15v1h-15zM3 5h2v1h-2zM17 5h4v1h-4zM3 6h1v1h-1zM19 6h2v1h-2zM2 7h2v1h-2zM20 7h2v1h-2zM2 8h2v1h-2zM20 8h2v1h-2zM2 9h2v1h-2zM21 9h1v1h-1zM2 10h2v1h-2zM21 10h1v1h-1zM2 11h2v1h-2zM21 11h1v1h-1zM2 12h2v1h-2zM21 12h1v1h-1zM2 13h2v1h-2zM21 13h1v1h-1zM2 14h2v1h-2zM20 14h2v1h-2zM2 15h2v1h-2zM19 15h2v1h-2zM3 16h3v1h-3zM18 16h3v1h-3zM4 17h4v1h-4zM10 17h9v1h-9zM6 18h2v1h-2zM9 18h9v1h-9zM6 19h4v1h-4zM6 20h3v1h-3zM6 21h1v1h-1z" /><path className="ds-ink" data-mech="dot0" fill="currentColor" d="M7 10h2v1h-2zM7 11h2v1h-2z" /><path className="ds-ink" data-mech="dot1" fill="currentColor" d="M11 10h2v1h-2zM11 11h2v1h-2z" /><path className="ds-ink" data-mech="dot2" fill="currentColor" d="M15 10h2v1h-2zM15 11h2v1h-2z" /></svg><svg className="ds-fill" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M4.80365 21.6442C4.9793 21.6757 5.15732 21.7003 5.33691 21.7178C5.55516 21.7391 5.77647 21.75 6 21.75C7.3153 21.75 8.54447 21.3731 9.58317 20.7213C10.3569 20.9034 11.1668 21 12 21C17.322 21 21.75 17.0307 21.75 12C21.75 6.96934 17.322 3 12 3C6.67799 3 2.25 6.96934 2.25 12C2.25 14.4086 3.2746 16.5871 4.92371 18.1923C5.15571 18.4182 5.20107 18.6196 5.17822 18.7349C5.05254 19.3685 4.76687 19.9451 4.36357 20.4211C4.19016 20.6258 4.13927 20.9075 4.23008 21.1599C4.3209 21.4123 4.5396 21.597 4.80365 21.6442ZM8.25 10.875C7.62868 10.875 7.125 11.3787 7.125 12C7.125 12.6213 7.62868 13.125 8.25 13.125C8.87132 13.125 9.375 12.6213 9.375 12C9.375 11.3787 8.87132 10.875 8.25 10.875ZM10.875 12C10.875 11.3787 11.3787 10.875 12 10.875C12.6213 10.875 13.125 11.3787 13.125 12C13.125 12.6213 12.6213 13.125 12 13.125C11.3787 13.125 10.875 12.6213 10.875 12ZM15.75 10.875C15.1287 10.875 14.625 11.3787 14.625 12C14.625 12.6213 15.1287 13.125 15.75 13.125C16.3713 13.125 16.875 12.6213 16.875 12C16.875 11.3787 16.3713 10.875 15.75 10.875Z" fill="currentColor" /></svg><svg className="ds-outline" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path data-mech="dot0" d="M8.625 12C8.625 12.2071 8.45711 12.375 8.25 12.375C8.04289 12.375 7.875 12.2071 7.875 12C7.875 11.7929 8.04289 11.625 8.25 11.625C8.45711 11.625 8.625 11.7929 8.625 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="dot0" d="M8.625 12H8.25" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="dot1" d="M12.375 12C12.375 12.2071 12.2071 12.375 12 12.375C11.7929 12.375 11.625 12.2071 11.625 12C11.625 11.7929 11.7929 11.625 12 11.625C12.2071 11.625 12.375 11.7929 12.375 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="dot1" d="M12.375 12H12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="dot2" d="M16.125 12C16.125 12.2071 15.9571 12.375 15.75 12.375C15.5429 12.375 15.375 12.2071 15.375 12C15.375 11.7929 15.5429 11.625 15.75 11.625C15.9571 11.625 16.125 11.7929 16.125 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="dot2" d="M16.125 12H15.75" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 12C21 16.5563 16.9706 20.25 12 20.25C11.1125 20.25 10.2551 20.1323 9.44517 19.9129C8.47016 20.5979 7.28201 21 6 21C5.80078 21 5.60376 20.9903 5.40967 20.9713C5.25 20.9558 5.0918 20.9339 4.93579 20.906C5.41932 20.3353 5.76277 19.6427 5.91389 18.8808C6.00454 18.4238 5.7807 17.9799 5.44684 17.6549C3.9297 16.1782 3 14.1886 3 12C3 7.44365 7.02944 3.75 12 3.75C16.9706 3.75 21 7.44365 21 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></span><span className="ds-label" aria-hidden="true">Messages</span></a><a className="ds-item" href="#store" aria-label="Store"><span className="ds-tile"><canvas className="ds-dock-material" aria-hidden="true"></canvas><span className="ds-glyph"><svg className="ds-pixels" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path className="ds-wash" fill="currentColor" d="M6 9h2v1h-2zM9 9h6v1h-6zM17 9h1v1h-1zM6 10h2v1h-2zM9 10h6v1h-6zM17 10h1v1h-1zM6 11h12v1h-12zM5 12h13v1h-13zM5 13h13v1h-13zM5 14h4v1h-4zM10 14h9v1h-9zM5 15h4v1h-4zM15 15h4v1h-4zM5 16h14v1h-14zM5 17h14v1h-14zM5 18h14v1h-14zM5 19h14v1h-14z" /><path className="ds-ink" data-mech="handle" fill="currentColor" d="M10 2h4v1h-4zM9 3h7v1h-7zM8 4h2v1h-2zM14 4h2v1h-2zM8 5h2v1h-2zM15 5h1v1h-1zM8 6h1v1h-1zM15 6h2v1h-2zM8 7h1v1h-1zM15 7h2v1h-2z" /><path className="ds-ink" fill="currentColor" d="M4 8h15v1h-15zM4 9h2v1h-2zM8 9h1v1h-1zM15 9h2v1h-2zM18 9h1v1h-1zM4 10h2v1h-2zM8 10h1v1h-1zM15 10h2v1h-2zM18 10h2v1h-2zM4 11h2v1h-2zM18 11h2v1h-2zM4 12h1v1h-1zM18 12h2v1h-2zM4 13h1v1h-1zM18 13h2v1h-2zM4 14h1v1h-1zM19 14h1v1h-1zM4 15h1v1h-1zM19 15h1v1h-1zM3 16h2v1h-2zM19 16h1v1h-1zM3 17h2v1h-2zM19 17h2v1h-2zM3 18h2v1h-2zM19 18h2v1h-2zM3 19h2v1h-2zM19 19h2v1h-2zM4 20h16v1h-16z" /><path className="ds-detail" fill="currentColor" d="M9 14h1v1h-1zM9 15h6v1h-6z" /></svg><svg className="ds-fill" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M7.5 6V6.75H5.51287C4.55332 6.75 3.74862 7.47444 3.64817 8.42872L2.38502 20.4287C2.26848 21.5358 3.13652 22.5 4.24971 22.5H19.7504C20.8636 22.5 21.7317 21.5358 21.6151 20.4287L20.352 8.42872C20.2515 7.47444 19.4468 6.75 18.4873 6.75H16.5V6C16.5 3.51472 14.4853 1.5 12 1.5C9.51472 1.5 7.5 3.51472 7.5 6ZM12 3C10.3431 3 9 4.34315 9 6V6.75H15V6C15 4.34315 13.6569 3 12 3ZM9 11.25C9 12.9069 10.3431 14.25 12 14.25C13.6569 14.25 15 12.9069 15 11.25V10.5C15 10.0858 15.3358 9.75 15.75 9.75C16.1642 9.75 16.5 10.0858 16.5 10.5V11.25C16.5 13.7353 14.4853 15.75 12 15.75C9.51472 15.75 7.5 13.7353 7.5 11.25V10.5C7.5 10.0858 7.83579 9.75 8.25 9.75C8.66421 9.75 9 10.0858 9 10.5V11.25Z" fill="currentColor" /></svg><svg className="ds-outline" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path data-mech="handle" d="M15.75 10.5V6C15.75 3.92893 14.0711 2.25 12 2.25C9.92893 2.25 8.25 3.92893 8.25 6V10.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M19.606 8.50723L20.8692 20.5072C20.9391 21.1715 20.4183 21.75 19.7504 21.75H4.24963C3.58172 21.75 3.06089 21.1715 3.13081 20.5072L4.39397 8.50723C4.45424 7.93466 4.93706 7.5 5.51279 7.5H18.4872C19.0629 7.5 19.5458 7.93466 19.606 8.50723Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M8.625 10.5C8.625 10.7071 8.4571 10.875 8.25 10.875C8.04289 10.875 7.875 10.7071 7.875 10.5C7.875 10.2929 8.04289 10.125 8.25 10.125C8.4571 10.125 8.625 10.2929 8.625 10.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M16.125 10.5C16.125 10.7071 15.9571 10.875 15.75 10.875C15.5429 10.875 15.375 10.7071 15.375 10.5C15.375 10.2929 15.5429 10.125 15.75 10.125C15.9571 10.125 16.125 10.2929 16.125 10.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></span><span className="ds-label" aria-hidden="true">Store</span></a><a className="ds-item" href="#wallet" aria-label="Wallet"><span className="ds-tile"><canvas className="ds-dock-material" aria-hidden="true"></canvas><span className="ds-glyph"><svg className="ds-pixels" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path className="ds-wash" fill="currentColor" d="M11 5h6v1h-6zM5 6h12v1h-12zM4 9h15v1h-15zM4 10h16v1h-16zM4 11h10v1h-10zM4 12h10v1h-10zM4 13h10v1h-10zM4 14h10v1h-10zM4 15h10v1h-10zM4 16h10v1h-10zM4 17h16v1h-16zM4 18h15v1h-15z" /><path className="ds-wash" data-mech="clasp" fill="currentColor" d="M14 11h1v1h-1zM15 13h1v1h-1zM17 13h3v1h-3zM15 14h1v1h-1zM17 14h3v1h-3zM14 16h1v1h-1z" /><path className="ds-ink" fill="currentColor" d="M13 3h4v1h-4zM7 4h11v1h-11zM3 5h8v1h-8zM17 5h1v1h-1zM3 6h2v1h-2zM17 6h1v1h-1zM3 7h17v1h-17zM2 8h19v1h-19zM2 9h2v1h-2zM19 9h2v1h-2zM2 10h2v1h-2zM20 10h1v1h-1zM2 11h2v1h-2zM2 12h2v1h-2zM2 13h2v1h-2zM2 14h2v1h-2zM2 15h2v1h-2zM2 16h2v1h-2zM2 17h2v1h-2zM20 17h1v1h-1zM2 18h2v1h-2zM19 18h2v1h-2zM3 19h18v1h-18zM4 20h16v1h-16z" /><path className="ds-ink" data-mech="clasp" fill="currentColor" d="M15 11h7v1h-7zM14 12h8v1h-8zM14 13h1v1h-1zM20 13h2v1h-2zM14 14h1v1h-1zM20 14h2v1h-2zM14 15h8v1h-8zM15 16h7v1h-7z" /><path className="ds-detail" data-mech="clasp" fill="currentColor" d="M16 13h1v1h-1zM16 14h1v1h-1z" /></svg><svg className="ds-fill" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.27307 5.62524C3.06638 4.92494 4.10851 4.5 5.24989 4.5H18.7499C19.8913 4.5 20.9334 4.92494 21.7267 5.62524C21.5423 4.14526 20.2798 3 18.7499 3H5.24989C3.71995 3 2.4575 4.14525 2.27307 5.62524Z" fill="currentColor" /><path d="M2.27307 8.62524C3.06638 7.92494 4.10851 7.5 5.24989 7.5H18.7499C19.8913 7.5 20.9334 7.92494 21.7267 8.62524C21.5423 7.14526 20.2798 6 18.7499 6H5.24989C3.71995 6 2.4575 7.14525 2.27307 8.62524Z" fill="currentColor" /><path d="M5.25 9C3.59315 9 2.25 10.3431 2.25 12V18C2.25 19.6569 3.59315 21 5.25 21H18.75C20.4069 21 21.75 19.6569 21.75 18V12C21.75 10.3431 20.4069 9 18.75 9H15C14.5858 9 14.25 9.33579 14.25 9.75C14.25 10.9926 13.2426 12 12 12C10.7574 12 9.75 10.9926 9.75 9.75C9.75 9.33579 9.41421 9 9 9H5.25Z" fill="currentColor" /></svg><svg className="ds-outline" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 12C21 10.7574 19.9926 9.75 18.75 9.75H15C15 11.4069 13.6569 12.75 12 12.75C10.3431 12.75 9 11.4069 9 9.75H5.25C4.00736 9.75 3 10.7574 3 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 12V18C21 19.2426 19.9926 20.25 18.75 20.25H5.25C4.00736 20.25 3 19.2426 3 18V12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 12V9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M3 12V9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="card" d="M21 9C21 7.75736 19.9926 6.75 18.75 6.75H5.25C4.00736 6.75 3 7.75736 3 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path data-mech="card" d="M21 9V6C21 4.75736 19.9926 3.75 18.75 3.75H5.25C4.00736 3.75 3 4.75736 3 6V9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></span><span className="ds-label" aria-hidden="true">Wallet</span></a><a className="ds-item" href="#system" aria-label="System"><span className="ds-tile"><canvas className="ds-dock-material" aria-hidden="true"></canvas><span className="ds-glyph"><svg className="ds-pixels" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path className="ds-wash" fill="currentColor" d="M11 4h2v1h-2zM11 5h2v1h-2zM5 6h1v1h-1zM9 6h6v1h-6zM18 6h1v1h-1zM5 7h14v1h-14zM6 8h3v1h-3zM15 8h3v1h-3zM6 9h2v1h-2zM16 9h2v1h-2zM6 10h2v1h-2zM16 10h2v1h-2zM6 11h2v1h-2zM16 11h2v1h-2zM5 12h3v1h-3zM16 12h3v1h-3zM3 13h5v1h-5zM16 13h5v1h-5zM6 14h2v1h-2zM16 14h2v1h-2zM7 15h2v1h-2zM15 15h2v1h-2zM8 16h8v1h-8zM8 17h8v1h-8zM8 18h2v1h-2zM14 18h2v1h-2zM8 19h1v1h-1zM15 19h1v1h-1z" /><path className="ds-ink" fill="currentColor" d="M10 2h4v1h-4zM10 3h4v1h-4zM5 4h1v1h-1zM9 4h2v1h-2zM13 4h2v1h-2zM18 4h1v1h-1zM4 5h7v1h-7zM13 5h7v1h-7zM3 6h2v1h-2zM6 6h3v1h-3zM15 6h3v1h-3zM19 6h2v1h-2zM3 7h2v1h-2zM19 7h2v1h-2zM4 8h2v1h-2zM9 8h6v1h-6zM18 8h2v1h-2zM4 9h2v1h-2zM8 9h3v1h-3zM13 9h3v1h-3zM18 9h2v1h-2zM4 10h2v1h-2zM8 10h2v1h-2zM14 10h2v1h-2zM18 10h2v1h-2zM4 11h2v1h-2zM8 11h1v1h-1zM15 11h1v1h-1zM18 11h2v1h-2zM2 12h3v1h-3zM8 12h1v1h-1zM15 12h1v1h-1zM19 12h3v1h-3zM2 13h1v1h-1zM8 13h2v1h-2zM14 13h2v1h-2zM21 13h1v1h-1zM2 14h4v1h-4zM8 14h3v1h-3zM13 14h3v1h-3zM18 14h4v1h-4zM2 15h5v1h-5zM9 15h6v1h-6zM17 15h5v1h-5zM5 16h3v1h-3zM16 16h3v1h-3zM6 17h2v1h-2zM16 17h2v1h-2zM7 18h1v1h-1zM10 18h4v1h-4zM16 18h1v1h-1zM6 19h2v1h-2zM9 19h6v1h-6zM16 19h2v1h-2zM6 20h4v1h-4zM14 20h4v1h-4zM8 21h2v1h-2zM14 21h2v1h-2z" /></svg><svg className="ds-fill" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M11.0779 2.25C10.1613 2.25 9.37909 2.91265 9.22841 3.81675L9.04974 4.88873C9.02959 5.00964 8.93542 5.1498 8.75311 5.23747C8.40905 5.40292 8.07967 5.5938 7.7674 5.8076C7.60091 5.92159 7.43259 5.9332 7.31769 5.89015L6.29851 5.50833C5.44019 5.18678 4.4752 5.53289 4.01692 6.32666L3.09493 7.92358C2.63665 8.71736 2.8194 9.72611 3.52704 10.3087L4.36756 11.0006C4.46219 11.0785 4.53629 11.2298 4.52119 11.4307C4.50706 11.6188 4.49988 11.8086 4.49988 12C4.49988 12.1915 4.50707 12.3814 4.52121 12.5695C4.53632 12.7704 4.46221 12.9217 4.36758 12.9996L3.52704 13.6916C2.8194 14.2741 2.63665 15.2829 3.09493 16.0767L4.01692 17.6736C4.4752 18.4674 5.44019 18.8135 6.29851 18.4919L7.31791 18.11C7.43281 18.067 7.60113 18.0786 7.76761 18.1925C8.07982 18.4063 8.40913 18.5971 8.75311 18.7625C8.93542 18.8502 9.02959 18.9904 9.04974 19.1113L9.22841 20.1832C9.37909 21.0874 10.1613 21.75 11.0779 21.75H12.9219C13.8384 21.75 14.6207 21.0874 14.7713 20.1832L14.95 19.1113C14.9702 18.9904 15.0643 18.8502 15.2466 18.7625C15.5907 18.5971 15.9201 18.4062 16.2324 18.1924C16.3988 18.0784 16.5672 18.0668 16.6821 18.1098L17.7012 18.4917C18.5596 18.8132 19.5246 18.4671 19.9828 17.6733L20.9048 16.0764C21.3631 15.2826 21.1804 14.2739 20.4727 13.6913L19.6322 12.9994C19.5376 12.9215 19.4635 12.7702 19.4786 12.5693C19.4927 12.3812 19.4999 12.1914 19.4999 12C19.4999 11.8085 19.4927 11.6186 19.4785 11.4305C19.4634 11.2296 19.5375 11.0783 19.6322 11.0004L20.4727 10.3084C21.1804 9.72587 21.3631 8.71711 20.9048 7.92334L19.9828 6.32642C19.5246 5.53264 18.5596 5.18654 17.7012 5.50809L16.6818 5.89C16.5669 5.93304 16.3986 5.92144 16.2321 5.80746C15.9199 5.59371 15.5906 5.40289 15.2466 5.23747C15.0643 5.1498 14.9702 5.00964 14.95 4.88873L14.7713 3.81675C14.6207 2.91265 13.8384 2.25 12.9219 2.25H11.0779ZM12 15.75C14.0711 15.75 15.75 14.0711 15.75 12C15.75 9.92893 14.0711 8.25 12 8.25C9.92893 8.25 8.25 9.92893 8.25 12C8.25 14.0711 9.92893 15.75 12 15.75Z" fill="currentColor" /></svg><svg className="ds-outline" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.59356 3.94014C9.68397 3.39768 10.1533 3.00009 10.7033 3.00009H13.2972C13.8472 3.00009 14.3165 3.39768 14.4069 3.94014L14.6204 5.22119C14.6828 5.59523 14.9327 5.9068 15.2645 6.09045C15.3387 6.13151 15.412 6.17393 15.4844 6.21766C15.8095 6.41393 16.2048 6.47495 16.5604 6.34175L17.7772 5.88587C18.2922 5.69293 18.8712 5.9006 19.1462 6.37687L20.4432 8.6233C20.7181 9.09957 20.6085 9.70482 20.1839 10.0544L19.1795 10.8812C18.887 11.122 18.742 11.4938 18.7491 11.8726C18.7498 11.915 18.7502 11.9575 18.7502 12.0001C18.7502 12.0427 18.7498 12.0852 18.7491 12.1275C18.742 12.5064 18.887 12.8782 19.1795 13.119L20.1839 13.9458C20.6085 14.2953 20.7181 14.9006 20.4432 15.3769L19.1462 17.6233C18.8712 18.0996 18.2922 18.3072 17.7772 18.1143L16.5604 17.6584C16.2048 17.5252 15.8095 17.5862 15.4844 17.7825C15.412 17.8263 15.3387 17.8687 15.2645 17.9097C14.9327 18.0934 14.6828 18.4049 14.6204 18.779L14.4069 20.06C14.3165 20.6025 13.8472 21.0001 13.2972 21.0001H10.7033C10.1533 21.0001 9.68397 20.6025 9.59356 20.06L9.38005 18.779C9.31771 18.4049 9.06774 18.0934 8.73597 17.9097C8.66179 17.8687 8.58847 17.8263 8.51604 17.7825C8.19101 17.5863 7.79568 17.5252 7.44011 17.6584L6.22325 18.1143C5.70826 18.3072 5.12926 18.0996 4.85429 17.6233L3.55731 15.3769C3.28234 14.9006 3.39199 14.2954 3.81657 13.9458L4.82092 13.119C5.11343 12.8782 5.25843 12.5064 5.25141 12.1276C5.25063 12.0852 5.25023 12.0427 5.25023 12.0001C5.25023 11.9575 5.25063 11.915 5.25141 11.8726C5.25843 11.4938 5.11343 11.122 4.82092 10.8812L3.81657 10.0544C3.39199 9.70484 3.28234 9.09958 3.55731 8.62332L4.85429 6.37688C5.12926 5.90061 5.70825 5.69295 6.22325 5.88588L7.4401 6.34176C7.79566 6.47496 8.19099 6.41394 8.51603 6.21767C8.58846 6.17393 8.66179 6.13151 8.73597 6.09045C9.06774 5.9068 9.31771 5.59523 9.38005 5.22119L9.59356 3.94014Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3432 10.3431 9.00001 12 9.00001C13.6569 9.00001 15 10.3432 15 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></span><span className="ds-label" aria-hidden="true">System</span></a>
 </nav>
 <div className="ds-mode" role="group" aria-label="Dock style">
  <span className="ds-mode-plate" aria-hidden="true"><canvas className="ds-dock-material" aria-hidden="true"></canvas></span>
  <button type="button" data-style="carbon" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="m7 17 10-10" /></svg>Carbon</button>
  <button type="button" data-style="pixel" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z" /></svg>Pixel</button>
 </div>
 <span className="ds-sr" role="status" aria-live="polite"></span>
</div>
    </div>
  );
}

export default DockNavigation;
