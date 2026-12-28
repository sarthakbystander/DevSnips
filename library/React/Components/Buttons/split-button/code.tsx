/**
 * SplitButton — DevSnips Monochrome ASCII Material
 * Split buttons with dropdown menu trigger
 */
import { useEffect, useRef } from 'react';

export interface SplitButtonProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
.ds-split-group{
 --ds-btn-height:49px;--ds-btn-font-size:15px;--ds-btn-weight:700;--ds-btn-radius:9px;--ds-btn-border-width:1px;
 --ds-btn-font:'Space Grotesk',system-ui,-apple-system,sans-serif;
 --ds-btn-duration:240ms;--ds-btn-ease:cubic-bezier(.22,.8,.28,1.06);
 --ds-btn-surface:#222222;--ds-btn-top:#363636;--ds-btn-bottom:#111111;--ds-btn-fg:#f4f4f4;--ds-btn-rim:#202020;--ds-btn-highlight:#585858;--ds-btn-shadow:rgba(0,0,0,.21);--ds-btn-inset:rgba(255,255,255,.10);--ds-btn-label-shadow:0 1px 2px rgba(0,0,0,.27);
 --ds-btn-danger-surface:#a52736;--ds-btn-danger-top:#b83543;--ds-btn-danger-mid:#a52736;--ds-btn-danger-bottom:#861925;--ds-btn-danger-fg:#fff6f6;--ds-btn-danger-rim:#a32a37;--ds-btn-danger-highlight:#c94e5b;--ds-btn-danger-inset:rgba(255,255,255,.14);
 --ds-btn-success-top:#1c8c4a;--ds-btn-success-mid:#17783f;--ds-btn-success-bottom:#136233;--ds-btn-success-fg:#f3fff7;--ds-btn-success-rim:#166f3a;--ds-btn-success-highlight:#47b06f;--ds-btn-success-inset:rgba(255,255,255,.14);
 --ds-btn-secondary-top:#ffffff;--ds-btn-secondary-bottom:#eceef2;--ds-btn-secondary-fg:#18181b;--ds-btn-secondary-rim:#cfd2da;--ds-btn-secondary-highlight:#ffffff;--ds-btn-secondary-inset:rgba(255,255,255,.90);
 --ds-btn-disabled-top:#e7e7e7;--ds-btn-disabled-bottom:#dedede;--ds-btn-disabled-fg:#888888;--ds-btn-disabled-rim:#d6d6d6;
 --ds-btn-focus:#242424;--ds-btn-divider:rgba(255,255,255,.18);
 
 color-scheme:light;font-family:var(--ds-btn-font);
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-split-group:not(.light):not([data-theme="light"]){
  --ds-btn-surface:#e5e5e5;--ds-btn-top:#fcfcfc;--ds-btn-bottom:#c5c5c5;--ds-btn-fg:#191919;--ds-btn-rim:#d1d1d1;--ds-btn-highlight:#ffffff;--ds-btn-shadow:rgba(0,0,0,.42);--ds-btn-inset:rgba(255,255,255,.82);--ds-btn-label-shadow:0 1px 0 rgba(255,255,255,.36);
 --ds-btn-danger-surface:#a52736;--ds-btn-danger-top:#b83543;--ds-btn-danger-mid:#a52736;--ds-btn-danger-bottom:#881c2b;--ds-btn-danger-fg:#fff6f6;--ds-btn-danger-rim:#a83340;--ds-btn-danger-highlight:#d45c68;--ds-btn-danger-inset:rgba(255,255,255,.14);
 --ds-btn-success-top:#26a057;--ds-btn-success-mid:#1d8547;--ds-btn-success-bottom:#166a38;--ds-btn-success-fg:#f3fff7;--ds-btn-success-rim:#1f8046;--ds-btn-success-highlight:#53c37f;--ds-btn-success-inset:rgba(255,255,255,.14);
 --ds-btn-secondary-top:#2c2c2c;--ds-btn-secondary-bottom:#222222;--ds-btn-secondary-fg:#efefef;--ds-btn-secondary-rim:#3a3a3a;--ds-btn-secondary-highlight:#4f4f4f;--ds-btn-secondary-inset:rgba(255,255,255,.08);
 --ds-btn-disabled-top:#2d2d2d;--ds-btn-disabled-bottom:#252525;--ds-btn-disabled-fg:#777777;--ds-btn-disabled-rim:#3d3d3d;
 --ds-btn-focus:#d4d4d4;--ds-btn-divider:rgba(0,0,0,.16);
  
  color-scheme:dark;
 }
}
:is(.dark,[data-theme="dark"]) .ds-split-group:not(.light):not([data-theme="light"]),
.ds-split-group:is(.dark,[data-theme="dark"]){
 --ds-btn-surface:#e5e5e5;--ds-btn-top:#fcfcfc;--ds-btn-bottom:#c5c5c5;--ds-btn-fg:#191919;--ds-btn-rim:#d1d1d1;--ds-btn-highlight:#ffffff;--ds-btn-shadow:rgba(0,0,0,.42);--ds-btn-inset:rgba(255,255,255,.82);--ds-btn-label-shadow:0 1px 0 rgba(255,255,255,.36);
 --ds-btn-danger-surface:#a52736;--ds-btn-danger-top:#b83543;--ds-btn-danger-mid:#a52736;--ds-btn-danger-bottom:#881c2b;--ds-btn-danger-fg:#fff6f6;--ds-btn-danger-rim:#a83340;--ds-btn-danger-highlight:#d45c68;--ds-btn-danger-inset:rgba(255,255,255,.14);
 --ds-btn-success-top:#26a057;--ds-btn-success-mid:#1d8547;--ds-btn-success-bottom:#166a38;--ds-btn-success-fg:#f3fff7;--ds-btn-success-rim:#1f8046;--ds-btn-success-highlight:#53c37f;--ds-btn-success-inset:rgba(255,255,255,.14);
 --ds-btn-secondary-top:#2c2c2c;--ds-btn-secondary-bottom:#222222;--ds-btn-secondary-fg:#efefef;--ds-btn-secondary-rim:#3a3a3a;--ds-btn-secondary-highlight:#4f4f4f;--ds-btn-secondary-inset:rgba(255,255,255,.08);
 --ds-btn-disabled-top:#2d2d2d;--ds-btn-disabled-bottom:#252525;--ds-btn-disabled-fg:#777777;--ds-btn-disabled-rim:#3d3d3d;
 --ds-btn-focus:#d4d4d4;--ds-btn-divider:rgba(0,0,0,.16);
 
 color-scheme:dark;
}
.ds-split-group .ds-btn-mat{
 position:relative;isolation:isolate;overflow:hidden;
 font-family:var(--ds-btn-font);font-size:var(--ds-btn-font-size);font-weight:var(--ds-btn-weight);letter-spacing:-0.03em;line-height:1;
 border-radius:var(--ds-btn-radius);border:var(--ds-btn-border-width) solid var(--ds-btn-rim);border-top-color:var(--ds-btn-highlight);
 color:var(--ds-btn-fg);text-shadow:var(--ds-btn-label-shadow);
 background-image:linear-gradient(160deg,var(--ds-btn-top),var(--ds-btn-bottom));
 box-shadow:0 1px 0 var(--ds-btn-rim),0 4px 9px var(--ds-btn-shadow),inset 0 1px 0 var(--ds-btn-inset);
 transition:transform var(--ds-btn-duration) var(--ds-btn-ease),box-shadow var(--ds-btn-duration) var(--ds-btn-ease),border-color var(--ds-btn-duration);
 -webkit-tap-highlight-color:transparent;
}
.ds-split-group .ds-ascii-layer{position:absolute;inset:1px;z-index:-1;border-radius:7px;overflow:hidden;pointer-events:none;}
.ds-split-group .ds-ascii-layer::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 1px 0 var(--ds-btn-inset),inset 0 -1px 0 rgba(0,0,0,.16),inset 0 0 0 1px rgba(255,255,255,.03);}
.ds-split-group .ds-ascii-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;}
.ds-split-group .ds-btn-label{position:relative;z-index:1;display:inline-flex;align-items:center;gap:9px;}
.ds-split-group .ds-btn-mat:focus-visible{outline:2px solid var(--ds-btn-focus);outline-offset:4px;}
@media(hover:hover) and (pointer:fine){
 .ds-split-group .ds-btn-mat:not(:disabled):hover{transform:translateY(-1px);box-shadow:0 1px 0 var(--ds-btn-rim),0 6px 14px var(--ds-btn-shadow),inset 0 1px 0 var(--ds-btn-inset);}
}
.ds-split-group .ds-btn-mat:not(:disabled):active{transform:translateY(1px) scale(.985);box-shadow:0 1px 1px var(--ds-btn-shadow),inset 0 2px 3px rgba(0,0,0,.18);}
.ds-split-group .ds-btn-mat--success{border-color:var(--ds-btn-success-rim);border-top-color:var(--ds-btn-success-highlight);color:var(--ds-btn-success-fg);background-image:linear-gradient(160deg,var(--ds-btn-success-top),var(--ds-btn-success-bottom));text-shadow:0 1px 2px rgba(0,0,0,.25);box-shadow:0 1px 0 var(--ds-btn-success-rim),0 4px 9px var(--ds-btn-shadow),inset 0 1px 0 var(--ds-btn-success-inset);}
.ds-split-group .ds-btn-mat--danger{border-color:var(--ds-btn-danger-rim);border-top-color:var(--ds-btn-danger-highlight);color:var(--ds-btn-danger-fg);background-image:linear-gradient(160deg,var(--ds-btn-danger-top),var(--ds-btn-danger-bottom));text-shadow:0 1px 2px rgba(0,0,0,.25);box-shadow:0 1px 0 var(--ds-btn-danger-rim),0 4px 9px var(--ds-btn-shadow),inset 0 1px 0 var(--ds-btn-danger-inset);}
.ds-split-group .ds-btn-mat--secondary{border-color:var(--ds-btn-secondary-rim);border-top-color:var(--ds-btn-secondary-highlight);color:var(--ds-btn-secondary-fg);background-image:linear-gradient(160deg,var(--ds-btn-secondary-top),var(--ds-btn-secondary-bottom));text-shadow:none;box-shadow:0 1px 0 var(--ds-btn-secondary-rim),0 3px 8px rgba(0,0,0,.08),inset 0 1px 0 var(--ds-btn-secondary-inset);}
.ds-split-group .ds-btn-mat--ghost{border-color:transparent;background-image:none;background-color:transparent;color:var(--ds-btn-secondary-fg);box-shadow:none;text-shadow:none;}
@media(hover:hover) and (pointer:fine){
 .ds-split-group .ds-btn-mat--ghost:not(:disabled):hover{border-color:var(--ds-btn-secondary-rim);border-top-color:var(--ds-btn-secondary-highlight);background-image:linear-gradient(160deg,var(--ds-btn-secondary-top),var(--ds-btn-secondary-bottom));box-shadow:0 1px 0 var(--ds-btn-secondary-rim),0 3px 8px rgba(0,0,0,.07),inset 0 1px 0 var(--ds-btn-secondary-inset);}
}
.ds-split-group .ds-btn-mat--ghost:disabled{opacity:.45;}
.ds-split-group .ds-btn-mat.is-busy:disabled{cursor:wait;opacity:.96;}
@media(prefers-reduced-motion:reduce){
 .ds-split-group .ds-btn-mat,.ds-split-group .ds-btn-mat *{transition:none!important;animation:none!important;}
 .ds-split-group .ds-btn-mat:not(:disabled):hover,.ds-split-group .ds-btn-mat:not(:disabled):active{transform:none;}
}
.ds-split-group .ds-split-pair{display:inline-flex;border-radius:var(--ds-btn-radius);}
.ds-split-group .ds-split-pair .ds-btn-mat:first-child{border-top-right-radius:0;border-bottom-right-radius:0;border-right-width:0;}
.ds-split-group .ds-split-pair .ds-btn-mat:first-child .ds-ascii-layer{border-top-right-radius:0;border-bottom-right-radius:0;right:0;}
.ds-split-group .ds-split-pair .ds-btn-mat:last-child{border-top-left-radius:0;border-bottom-left-radius:0;}
.ds-split-group .ds-split-pair .ds-btn-mat:last-child .ds-ascii-layer{border-top-left-radius:0;border-bottom-left-radius:0;left:0;}
.ds-split-group .ds-split-pair .ds-btn-mat:last-child::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:1px;background:var(--ds-btn-divider);pointer-events:none;z-index:2;}
.ds-split-group .ds-split-pair .ds-btn-mat--secondary:last-child::before{background:var(--ds-btn-secondary-rim);opacity:.75;}`;

export function SplitButton({ className = '' }: SplitButtonProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (() => {
     const s=document.currentScript;
     let scope=s?s.previousElementSibling:null;
     while(scope&&!scope.matches('.ds-split-group'))scope=scope.previousElementSibling;
     scope=scope||rootEl.querySelector('.ds-split-group');
     if(!scope)return;
     const html=document.documentElement;
     const motion=matchMedia('(prefers-reduced-motion: reduce)');
     const sysDark=matchMedia('(prefers-color-scheme: dark)');
     const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
     const rgba=(r,g,b,a)=>'rgba('+r+','+g+','+b+','+a+')';
     const mix=(a,b,t)=>Math.round(a+(b-a)*t);
     const glyphs='08X8S0+010X:';
     const noiseAt=(x,y)=>{let v=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;};
     const renderers=[];
     function isDark(){
      if(scope.classList.contains('dark')||scope.dataset.theme==='dark')return true;
      if(scope.classList.contains('light')||scope.dataset.theme==='light')return false;
      if(html.classList.contains('dark')||html.dataset.theme==='dark')return true;
      if(html.classList.contains('light')||html.dataset.theme==='light')return false;
      const h=scope.closest('.dark,[data-theme="dark"],.light,[data-theme="light"]');
      return h?(h.classList.contains('dark')||h.dataset.theme==='dark'):sysDark.matches;
     }
     const redraw=()=>renderers.forEach(fn=>fn());
     sysDark.addEventListener?.('change',redraw);
     if('MutationObserver'in window){
      const o=new MutationObserver(redraw);
      o.observe(html,{attributes:true,attributeFilter:['data-theme','class']});
      o.observe(scope,{attributes:true,attributeFilter:['data-theme','class']});
     }
     for(const btn of scope.querySelectorAll('.ds-btn-mat')){
      const canvas=btn.querySelector('.ds-ascii-canvas');if(!canvas)continue;
      const ctx=canvas.getContext('2d');if(!ctx)continue;
      const tone=btn.dataset.asciiTone||'primary';
      let w=0,h=0,dpr=1,frame=0,last=0,ripStart=null,ripX=.07,ripY=.93;
      let hover=0,targetHover=0,px=.14,py=.23,tx=.14,ty=.23;
      let cells=[],stip=[],stops=[];
      function cacheStops(){
       const cs=getComputedStyle(btn);
       const pre=tone==='danger'?'--ds-btn-danger-':tone==='success'?'--ds-btn-success-':tone==='secondary'?'--ds-btn-secondary-':'--ds-btn-';
       stops=[cs.getPropertyValue(pre+'top').trim()||'#363636',cs.getPropertyValue(pre+'mid').trim(),cs.getPropertyValue(pre+'bottom').trim()||'#111111'];
      }
      function rebuild(){
       const pitch=7.8,cols=Math.ceil(w/pitch),rows=Math.ceil(h/pitch);
       cells=[];
       for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const u=(x+.5)*pitch/w,v=(y+.5)*pitch/h,n=noiseAt(x,y);
        const curve=Math.exp(-Math.pow((v-(.14+.56*u+.07*Math.sin(u*13)))/.23,2));
        const edge=Math.exp(-Math.pow((u-.13)/.21,2)-Math.pow((v-.27)/.54,2));
        const center=1-.62*Math.exp(-Math.pow((u-.52)/.28,2)-Math.pow((v-.5)/.44,2));
        cells.push({x:x*pitch,y:y*pitch,u,v,n,base:.03+.13*curve+.30*edge,center,ch:glyphs[Math.floor(n*glyphs.length)%glyphs.length]});
       }
       stip=[];
       for(let y=1;y<h;y+=3)for(let x=1;x<w;x+=3)if(noiseAt(x,y)>.81)stip.push(x,y);
      }
      function draw(prog=null){
       if(!w||!h)return;
       const dark=isDark();
       const bright=(tone==='primary'&&dark)||(tone==='secondary'&&!dark);
       const isColor=tone==='danger'||tone==='success';
       ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
       const g=ctx.createLinearGradient(0,0,w*.65,h);
       g.addColorStop(0,stops[0]);if(stops[1])g.addColorStop(.55,stops[1]);g.addColorStop(1,stops[2]);
       ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
       const gl=ctx.createRadialGradient(px*w,py*h,0,px*w,py*h,Math.max(w*.48,h*1.6));
       gl.addColorStop(0,isColor?rgba(tone==='danger'?255:215,tone==='danger'?217:255,tone==='danger'?221:230,.05+hover*.095):rgba(255,255,255,bright?.10+hover*.14:.105+hover*.15));
       gl.addColorStop(1,'transparent');ctx.fillStyle=gl;ctx.fillRect(0,0,w,h);
       const pitch=7.8,orig=ripX+.34*(1-ripY),amp=prog!==null?Math.sin(Math.PI*prog):0;
       ctx.font='6.9px "SFMono-Regular",Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
       for(let i=0;i<cells.length;i++){
        const c=cells[i];
        const ptr=Math.exp(-((c.u-px)*(c.u-px)*13+(c.v-py)*(c.v-py)*2.7));
        let light=c.base+hover*.38*ptr;
        if(prog!==null){
         const ax=c.u+.34*(1-c.v),wv=Math.exp(-Math.pow((ax-orig-prog*1.53)/.115,2)),tl=Math.exp(-Math.pow((ax-orig-prog*1.53+.14)/.27,2));
         light+=amp*(.64*wv+.12*tl);
        }
        light=clamp(light*c.center,0,.90);
        const ca=clamp(light*(.18+.43*c.n),0,.38);
        if(ca>.024){
         if(tone==='danger')ctx.fillStyle=rgba(mix(174,246,c.n),mix(82,177,c.n),mix(94,186,c.n),ca*.68);
         else if(tone==='success')ctx.fillStyle=rgba(mix(102,190,c.n),mix(188,246,c.n),mix(132,210,c.n),ca*.65);
         else{const t=bright?mix(100,175,c.n):mix(95,213,c.n);ctx.fillStyle=rgba(t,t,t,ca*(bright?.68:1));}
         ctx.fillRect(c.x,c.y,pitch-.45,pitch-.45);
        }
        const ga=clamp((light-.02)*(.28+.50*c.n),.016,.60);
        if(tone==='danger')ctx.fillStyle=rgba(mix(209,255,c.n),mix(143,233,c.n),mix(150,235,c.n),ga*.75);
        else if(tone==='success')ctx.fillStyle=rgba(mix(180,245,c.n),mix(225,255,c.n),mix(195,245,c.n),ga*.75);
        else{const gt=bright?mix(64,123,c.n):mix(142,231,c.n);ctx.fillStyle=rgba(gt,gt,gt,ga*(bright?.72:1));}
        ctx.fillText(c.ch,c.x+pitch*.5,c.y+pitch*.51);
       }
       ctx.fillStyle=bright?rgba(45,45,45,.032):rgba(240,240,240,.036);
       for(let i=0;i<stip.length;i+=2)ctx.fillRect(stip[i],stip[i+1],.65,.65);
      }
      function resize(){w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);cacheStops();rebuild();draw();}
      function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
      function tick(t){
       const dt=last?Math.min(t-last,40):16;last=t;const r=1-Math.exp(-dt/76);
       hover+=(targetHover-hover)*r;px+=(tx-px)*r;py+=(ty-py)*r;
       let p=null;if(ripStart!==null){if(ripStart===0)ripStart=t;p=clamp((t-ripStart)/570);if(p>=1){p=null;ripStart=null;}}
       draw(p);
       if(ripStart!==null||Math.abs(hover-targetHover)>.004||Math.abs(px-tx)>.004||Math.abs(py-ty)>.004)frame=requestAnimationFrame(tick);
       else{hover=targetHover;px=tx;py=ty;stop();draw();}
      }
      function sched(){if(motion.matches||document.hidden){hover=targetHover;px=tx;py=ty;ripStart=null;draw();return;}if(!frame)frame=requestAnimationFrame(tick);}
      const xy=e=>{const r=btn.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];};
      btn.addEventListener('pointerenter',e=>{[tx,ty]=xy(e);targetHover=1;sched();});
      btn.addEventListener('pointermove',e=>{[tx,ty]=xy(e);sched();});
      btn.addEventListener('pointerleave',()=>{targetHover=0;tx=.14;ty=.23;sched();});
      btn.addEventListener('click',e=>{if(e.detail>0)[ripX,ripY]=xy(e);else{ripX=.07;ripY=.93;}ripStart=0;sched();});
      motion.addEventListener?.('change',()=>{if(motion.matches){stop();ripStart=null;hover=targetHover;px=tx;py=ty;draw();}});
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){stop();ripStart=null;hover=targetHover;px=tx;py=ty;draw();}});
      renderers.push(()=>{cacheStops();draw();});
      if('ResizeObserver'in window)new ResizeObserver(resize).observe(btn);else window.addEventListener('resize',resize);
      resize();
     }
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <div className="ds-split-group flex flex-wrap items-center justify-center gap-4" role="group" aria-label="Split button examples">
  <div className="ds-split-pair" role="group" aria-label="Action menu">
    <button type="button" data-ascii-tone="primary" className="ds-btn-mat inline-flex h-[49px] min-w-[116px] items-center justify-center px-5 cursor-pointer motion-reduce:transition-none">
      <span className="ds-ascii-layer" aria-hidden="true"><canvas className="ds-ascii-canvas"></canvas></span>
      <span className="ds-btn-label">Action</span>
    </button>
    <button type="button" data-ascii-tone="primary" aria-label="More action options" aria-haspopup="menu" className="ds-btn-mat inline-flex h-[49px] w-[42px] items-center justify-center cursor-pointer motion-reduce:transition-none">
      <span className="ds-ascii-layer" aria-hidden="true"><canvas className="ds-ascii-canvas"></canvas></span>
      <span className="ds-btn-label"><svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" /></svg></span>
    </button>
  </div>

  <div className="ds-split-pair" role="group" aria-label="Share menu">
    <button type="button" data-ascii-tone="secondary" className="ds-btn-mat ds-btn-mat--secondary inline-flex h-[49px] min-w-[110px] items-center justify-center px-5 cursor-pointer motion-reduce:transition-none">
      <span className="ds-ascii-layer" aria-hidden="true"><canvas className="ds-ascii-canvas"></canvas></span>
      <span className="ds-btn-label">Share</span>
    </button>
    <button type="button" data-ascii-tone="secondary" aria-label="More share options" aria-haspopup="menu" className="ds-btn-mat ds-btn-mat--secondary inline-flex h-[49px] w-[42px] items-center justify-center cursor-pointer motion-reduce:transition-none">
      <span className="ds-ascii-layer" aria-hidden="true"><canvas className="ds-ascii-canvas"></canvas></span>
      <span className="ds-btn-label"><svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M8.7 13.3a3 3 0 1 0 0-2.6m0 2.6 6.6 3.3m-6.6-6 6.6-3.3m0 0a3 3 0 1 0 5.4-2.7 3 3 0 0 0-5.4 2.7Zm0 9.3a3 3 0 1 0 5.4 2.7 3 3 0 0 0-5.4-2.7Z" /></svg></span>
    </button>
  </div>
</div>
    </div>
  );
}

export default SplitButton;
