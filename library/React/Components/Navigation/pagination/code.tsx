/**
 * Pagination — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material pagination control with aria-current page states, tactile beveled buttons, DM Mono numerals, disabled ends, and live page switching.
 */
import { useEffect, useRef } from 'react';

export interface PaginationProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{
 color-scheme:dark;--page:#181818;--rail:#202020;--rail-end:#262626;--rim:#3e3e3e;--edge:#ffffff13;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--disabled:#717171;--focus:#e5e5e5;
 --active-top:#fcfcfc;--active-bottom:#c5c5c5;--active-rim:#d1d1d1;--active-edge:#fff;--active-ink:#191919;--active-inset:#ffffff90;
 --arrow-top:#303030;--arrow-bottom:#242424;--arrow-rim:#4b4b4b;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif;
}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--rail:#e9e9e9;--rail-end:#f0f0f0;--rim:#d1d1d1;--edge:#ffffffb0;--shadow:#00000020;--ink:#242424;--muted:#5f5f5f;--disabled:#959595;--focus:#292929;--active-top:#363636;--active-bottom:#111;--active-rim:#202020;--active-edge:#585858;--active-ink:#f4f4f4;--active-inset:#ffffff19;--arrow-top:#fff;--arrow-bottom:#e5e5e5;--arrow-rim:#c7c7c7;}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--rail:#e9e9e9;--rail-end:#f0f0f0;--rim:#d1d1d1;--edge:#ffffffb0;--shadow:#00000020;--ink:#242424;--muted:#5f5f5f;--disabled:#959595;--focus:#292929;--active-top:#363636;--active-bottom:#111;--active-rim:#202020;--active-edge:#585858;--active-ink:#f4f4f4;--active-inset:#ffffff19;--arrow-top:#fff;--arrow-bottom:#e5e5e5;--arrow-rim:#c7c7c7;}}body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--page);color:var(--ink);-webkit-font-smoothing:antialiased}
button,select{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,select:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.ds-sr{position:absolute;width:1px;height:1px;clip:rect(0,0,0,0);padding:0;margin:-1px;overflow:hidden;white-space:nowrap;border:0;}
.ds-pagination{display:flex;align-items:center;justify-content:center;gap:8px;max-width:100%;user-select:none;--slot:43px;}
.ds-arrow,.ds-mobile-jump{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border:0;background:none;color:var(--ink);border-radius:8px;transition:color .22s;}
.ds-arrow::before{content:"";position:absolute;width:37px;height:37px;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:8px;z-index:-1;background:linear-gradient(158deg,var(--arrow-top),var(--arrow-bottom));border:1px solid var(--arrow-rim);box-shadow:0 1px 0 var(--arrow-rim),0 3px 5px var(--shadow),inset 0 1px 0 var(--edge);transition:transform .22s var(--ease),opacity .22s;}
.ds-arrow:disabled{color:var(--disabled);cursor:default}.ds-arrow:disabled::before{opacity:.42;box-shadow:inset 0 1px 1px var(--shadow)}
.ds-arrow:not(:disabled):active::before{transform:translate(-50%,-50%) scale(.94)}
.ds-arrow i{width:8px;height:8px;border-right:1.6px solid currentColor;border-top:1.6px solid currentColor;transform:translateX(-1px) rotate(45deg);}
.ds-arrow[data-step="-1"] i{transform:translateX(1px) rotate(-135deg);}
.ds-rail{position:relative;isolation:isolate;display:flex;gap:0;padding:3px;min-width:0;border:1px solid var(--rim);border-radius:10px;background:linear-gradient(155deg,var(--rail),var(--rail-end));box-shadow:inset 0 2px 5px var(--shadow),0 1px 0 var(--edge);}
.ds-rail-ink{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);z-index:-1;pointer-events:none;border-radius:8px;}
.ds-page-slot{position:relative;display:flex;align-items:center;justify-content:center;width:var(--slot);height:40px;flex:none;border:0;background:transparent;border-radius:7px;font:13px/1 var(--mono);font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--muted),var(--active-ink) calc(var(--coverage,0)*100%));letter-spacing:-.035em;z-index:2;}
.ds-page-slot[aria-current=page]{font-weight:400;}
.ds-page-slot.ellipsis{pointer-events:none;color:var(--muted);}
.ds-page-slot:focus-visible{outline-offset:-3px;}
.ds-page-slot:active:not(.ellipsis){transform:scale(.94)}
.ds-plate{position:absolute;left:3px;top:3px;width:var(--slot);height:40px;z-index:1;overflow:hidden;border:1px solid var(--active-rim);border-top-color:var(--active-edge);border-radius:7px;background:linear-gradient(158deg,var(--active-top),var(--active-bottom));box-shadow:0 1px 0 var(--active-rim),0 3px 6px var(--shadow),inset 0 1px 0 var(--active-inset);transform:translate3d(var(--shift,43px),0,0);pointer-events:none;}
.ds-plate canvas,.ds-mobile-jump canvas{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);pointer-events:none;border-radius:6px;}
.ds-mobile-jump{display:none;}
@media(hover:hover) and (pointer:fine){.ds-page-slot:hover:not(.ellipsis):not([aria-current=page]){color:var(--ink);} .ds-arrow:not(:disabled):hover::before{transform:translate(-50%,-51%);}}
@media(max-width:480px){
 .ds-pagination{width:auto;gap:7px;}
 .ds-rail{display:none;}
 .ds-mobile-jump{display:flex;height:44px;width:148px;overflow:hidden;border:1px solid var(--active-rim);border-top-color:var(--active-edge);border-radius:8px;background:linear-gradient(158deg,var(--active-top),var(--active-bottom));color:var(--active-ink);box-shadow:0 1px 0 var(--active-rim),0 3px 6px var(--shadow),inset 0 1px 0 var(--active-inset);}
 .ds-mobile-jump canvas{z-index:-1;}
 .ds-mobile-jump select{appearance:none;position:absolute;inset:0;width:100%;height:100%;background:none;border:0;text-align:center;padding:0 28px 0 12px;color:inherit;font:16px/1 var(--mono);letter-spacing:-.055em;z-index:2;cursor:pointer}
 .ds-mobile-jump select option{background:var(--rail);color:var(--ink);}
 .ds-mobile-jump i{position:absolute;right:12px;top:18px;width:6px;height:6px;border-right:1.4px solid currentColor;border-bottom:1.4px solid currentColor;transform:rotate(45deg);pointer-events:none;}
}
@media(prefers-reduced-motion:reduce){.ds-pagination *,.ds-pagination *::before,.ds-pagination *::after{animation:none!important;transition:none!important}.ds-page-slot:active:not(.ellipsis){transform:none}}`;

export function Pagination({ className = '' }: PaginationProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,nav=rootEl.querySelector('.ds-pagination'),rail=nav.querySelector('.ds-rail'),plate=nav.querySelector('.ds-plate'),slots=[...nav.querySelectorAll('[data-slot]')],prev=nav.querySelector('[data-step="-1"]'),next=nav.querySelector('[data-step="1"]'),jump=nav.querySelector('#page-jump'),status=nav.querySelector('#page-status');
     const total=10,motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)'),mobile=matchMedia('(max-width:480px)');
     let page=2,position=1,target=1,velocity=0,raf=0,last=0,origin=1,width=43,pulseStart=null,pulseProgress=1;
     const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
     function windowFor(p){if(p<=3||p>=8)return [1,2,3,null,8,9,10];return [1,null,p-1,p,p+1,null,10];}
     function updateSlots(){
      const list=windowFor(page);
      slots.forEach((b,i)=>{const value=list[i];b.dataset.page=value??'';b.textContent=value??'…';b.disabled=value===null;b.classList.toggle('ellipsis',value===null);
       if(value===null){b.setAttribute('aria-hidden','true');b.tabIndex=-1;b.removeAttribute('aria-label');}
       else{b.removeAttribute('aria-hidden');b.tabIndex=0;b.setAttribute('aria-label','Page '+value);}
       if(value===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
      });
      target=list.indexOf(page);prev.disabled=page===1;next.disabled=page===total;jump.value=String(page);status.textContent='Page '+page+' of '+total;
     }
     function setPage(value,source){
      const p=clamp(Number(value),1,total);if(!Number.isInteger(p)||p===page)return;
      const keepFocus=source&&slots.includes(source)&&document.activeElement===source;
      origin=position;page=p;updateSlots();
      if(keepFocus)slots[target].focus();
      if((source===prev||source===next)&&source.disabled&&document.activeElement===source)(mobile.matches?jump:slots[target]).focus();
      pulseStart=null;pulseProgress=0;
      if(motion.matches||document.hidden){settle();}
      else{if(mobile.matches){position=target;velocity=0;}if(!raf){last=0;raf=requestAnimationFrame(tick);}}
      nav.dispatchEvent(new CustomEvent('pagechange',{detail:{page,total},bubbles:true}));
     }
     slots.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.page)setPage(b.dataset.page,b)}));
     prev.addEventListener('click',()=>setPage(page-1,prev));next.addEventListener('click',()=>setPage(page+1,next));jump.addEventListener('change',()=>setPage(jump.value,jump));
     // One continuous spring controls the plate and its inverse-contrast text.
     function paint(){
      plate.style.setProperty('--shift',(position*width).toFixed(2)+'px');
      slots.forEach((b,i)=>b.style.setProperty('--coverage',clamp(1-Math.abs(i-position)).toFixed(3)));
      const distance=Math.max(.001,Math.abs(target-origin)),p=origin===target?1:clamp(Math.abs(position-origin)/distance);
      drawMaterial(Math.min(p,pulseProgress));
     }
     function settle(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;position=target;velocity=0;origin=target;pulseProgress=1;pulseStart=null;paint();}
     function tick(now){
      if(!nav.isConnected||document.hidden||motion.matches){settle();return;}
      if(pulseStart===null)pulseStart=now;pulseProgress=clamp((now-pulseStart)/360);
      const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
      const omega=22,d=position-target,c=velocity+omega*d,decay=Math.exp(-omega*dt);
      position=target+(d+c*dt)*decay;velocity=(velocity-omega*c*dt)*decay;
      if(position<0||position>6){position=clamp(position,0,6);velocity=0;}
      paint();
      if(Math.abs(position-target)<.001&&Math.abs(velocity)<.025&&pulseProgress>=1){settle();return;}
      raf=requestAnimationFrame(tick);
     }
     // Same procedural character material as the primary button, with a transient diagonal dust wave.
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const canvases=[...nav.querySelectorAll('canvas')],cache=new WeakMap();
     function drawMaterial(p=1){
      for(const canvas of canvases){const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)continue;
       const dpr=Math.min(window.devicePixelRatio||1,2),base=canvas.classList.contains('ds-rail-ink'),pitch=base?7:5.7;let rec=cache.get(canvas);
       if(!rec||rec.w!==w||rec.h!==h||rec.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
       const tone=base?(dark()?226:58):(dark()?48:230),front=-.18+p*1.6,active=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(base?'5.8px':'5.4px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
       for(const q of rec.cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.09*Math.sin(u*9)))/.24,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*active;
        const protect=.25+.75*Math.pow(Math.abs(v-.5)*2,1.2),a=(.025+(base?.23:.46)*curve+(base?.13:.42)*wave)*protect;
        if(q.n>.65&&a>.16){ctx.fillStyle=rgba(tone,a*.19);ctx.fillRect(q.x-2,q.y-2,4,4);}ctx.fillStyle=rgba(tone,a*(.38+.62*q.n));ctx.fillText(q.c,q.x,q.y);
       }
      }
     }
     function resize(){const w=slots[0].offsetWidth;if(w)width=w;paint();}
     if('ResizeObserver'in window)new ResizeObserver(resize).observe(nav);else window.addEventListener('resize',resize);
     if('MutationObserver'in window)new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['data-theme','class']});
     system.addEventListener?.('change',paint);mobile.addEventListener?.('change',()=>{settle();resize();});motion.addEventListener?.('change',()=>{if(motion.matches)settle();});
     document.addEventListener('visibilitychange',()=>{if(document.hidden)settle();else resize();});
     updateSlots();resize();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <nav className="ds-pagination flex items-center" aria-label="Pagination">
 <button type="button" className="ds-arrow" data-step="-1" aria-label="Previous page"><i aria-hidden="true"></i></button>
 <div className="ds-rail">
  <canvas className="ds-rail-ink" aria-hidden="true"></canvas><div className="ds-plate" aria-hidden="true"><canvas></canvas></div>
  <button className="ds-page-slot" type="button" data-slot="0" data-page="1" aria-label="Page 1">1</button>
  <button className="ds-page-slot" type="button" data-slot="1" data-page="2" aria-label="Page 2" aria-current="page" style={{ "--coverage": "1" }}>2</button>
  <button className="ds-page-slot" type="button" data-slot="2" data-page="3" aria-label="Page 3">3</button>
  <button className="ds-page-slot ellipsis" type="button" data-slot="3" data-page="" disabled aria-hidden="true" tabIndex="-1">…</button>
  <button className="ds-page-slot" type="button" data-slot="4" data-page="8" aria-label="Page 8">8</button>
  <button className="ds-page-slot" type="button" data-slot="5" data-page="9" aria-label="Page 9">9</button>
  <button className="ds-page-slot" type="button" data-slot="6" data-page="10" aria-label="Page 10">10</button>
 </div>
 <label className="ds-mobile-jump"><canvas aria-hidden="true"></canvas><select aria-label="Jump to page" id="page-jump"><option value="1">1 / 10</option><option value="2" selected>2 / 10</option><option value="3">3 / 10</option><option value="4">4 / 10</option><option value="5">5 / 10</option><option value="6">6 / 10</option><option value="7">7 / 10</option><option value="8">8 / 10</option><option value="9">9 / 10</option><option value="10">10 / 10</option></select><i aria-hidden="true"></i></label>
 <button type="button" className="ds-arrow" data-step="1" aria-label="Next page"><i aria-hidden="true"></i></button>
 <span className="ds-sr" role="status" aria-live="polite" id="page-status">Page 2 of 10</span>
</nav>
    </div>
  );
}

export default Pagination;
