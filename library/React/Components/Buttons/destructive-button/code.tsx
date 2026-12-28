/**
 * DestructiveButton — DevSnips Monochrome ASCII Material
 * Dual-theme semantic crimson destructive button with an interactive ASCII-dither canvas, pointer-reactive glow, diagonal click ripple, disabled state, and embedded Space Grotesk Bold font.
 */
import { useEffect, useRef } from 'react';

export interface DestructiveButtonProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-destructive-group{
 color-scheme:light;
 --button-top:#b32b3a;--button-mid:#9f2230;--button-bottom:#861925;
 --button-ink:#fff6f6;--button-rim:#a32a37;--button-highlight:#c94e5b;
 --button-shadow:#00000035;--button-inset:#ffffff24;
 --disabled-top:#f0e4e6;--disabled-mid:#eae0e2;--disabled-bottom:#e7dadd;
 --disabled-ink:#a3858b;--disabled-rim:#e1cfd3;
 --focus:#a92131;--label-shadow:0 1px 2px #00000030;
 display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px;
 font-family:"Space Grotesk",system-ui,sans-serif;
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-destructive-group:not(.light):not([data-theme="light"]){
  color-scheme:dark;
 --button-top:#b83543;--button-mid:#a52736;--button-bottom:#881c2b;
 --button-ink:#fff6f6;--button-rim:#a83340;--button-highlight:#d45c68;
 --button-shadow:#0000006b;--button-inset:#ffffff23;
 --disabled-top:#33282b;--disabled-mid:#2f2427;--disabled-bottom:#281e21;
 --disabled-ink:#947a7f;--disabled-rim:#423337;
 --focus:#e3a2ab;--label-shadow:0 1px 2px #00000035;
 }
}
:is(.dark,[data-theme="dark"]) .ds-destructive-group:not(.light):not([data-theme="light"]),
.ds-destructive-group:is(.dark,[data-theme="dark"]){
 color-scheme:dark;
 --button-top:#b83543;--button-mid:#a52736;--button-bottom:#881c2b;
 --button-ink:#fff6f6;--button-rim:#a83340;--button-highlight:#d45c68;
 --button-shadow:#0000006b;--button-inset:#ffffff23;
 --disabled-top:#33282b;--disabled-mid:#2f2427;--disabled-bottom:#281e21;
 --disabled-ink:#947a7f;--disabled-rim:#423337;
 --focus:#e3a2ab;--label-shadow:0 1px 2px #00000035;
}
.ds-destructive-group,.ds-destructive-group *,.ds-destructive-group *::before,.ds-destructive-group *::after{box-sizing:border-box}
.ds-destructive-group button{font:inherit}
.ds-destructive{
 position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;
 min-height:49px;min-width:166px;gap:15px;padding:0 16px;border-radius:9px;overflow:hidden;
 color:var(--button-ink);background:linear-gradient(160deg,var(--button-top),var(--button-bottom));
 border:1px solid var(--button-rim);border-top-color:var(--button-highlight);
 box-shadow:0 1px 0 var(--button-rim),0 4px 9px var(--button-shadow),inset 0 1px 0 var(--button-inset);
 cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;
 font-family:"Space Grotesk",system-ui,sans-serif;font-size:15px;font-weight:700;letter-spacing:-.035em;line-height:1;
 transition:transform .22s cubic-bezier(.2,.75,.25,1),box-shadow .22s,border-color .22s;
}
.ds-destructive .ds-button-material{
 position:absolute;inset:1px;z-index:-1;border-radius:7px;overflow:hidden;
 background:linear-gradient(158deg,var(--button-top),var(--button-bottom));pointer-events:none;
}
.ds-destructive .ds-button-dither{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;}
.ds-destructive .ds-button-material::after{
 content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
 box-shadow:inset 0 1px 0 var(--button-inset),inset 0 -1px 0 #00000029,inset 0 0 0 1px #ffffff06;
}
.ds-destructive .ds-button-label{position:relative;z-index:1;text-shadow:var(--label-shadow);}
@media(hover:hover) and (pointer:fine){
 .ds-destructive:not(:disabled):hover{
  transform:translateY(-1px);
  box-shadow:0 1px 0 var(--button-rim),0 6px 14px var(--button-shadow),inset 0 1px 0 var(--button-inset);
 }
}
.ds-destructive:not(:disabled):active{
 transform:translateY(1px) scale(.985);
 box-shadow:0 1px 1px var(--button-shadow),inset 0 2px 3px #00000028;
}
.ds-destructive:focus-visible{outline:2px solid var(--focus);outline-offset:4px;}
.ds-destructive:disabled{
 min-width:166px;color:var(--disabled-ink);background:linear-gradient(160deg,var(--disabled-top),var(--disabled-bottom));
 border-color:var(--disabled-rim);box-shadow:inset 0 1px 0 #ffffff0a;cursor:not-allowed;
}
.ds-destructive:disabled .ds-button-material{background:linear-gradient(160deg,var(--disabled-top),var(--disabled-bottom));}
.ds-destructive:disabled .ds-button-material::after{box-shadow:inset 0 1px 0 #ffffff12;}
.ds-destructive:disabled .ds-button-label{text-shadow:none;}
@media(max-width:360px){.ds-destructive-group{gap:11px}.ds-destructive,.ds-destructive:disabled{min-width:145px}}
@media(prefers-reduced-motion:reduce){
 .ds-destructive-group,.ds-destructive,.ds-destructive *,.ds-destructive *::before,.ds-destructive *::after{animation:none!important;transition:none!important}
 .ds-destructive:not(:disabled):hover,.ds-destructive:not(:disabled):active{transform:none}
}`;

export function DestructiveButton({ className = '' }: DestructiveButtonProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (() => {
     const scriptEl=document.currentScript;
     const scope=(scriptEl&&scriptEl.previousElementSibling&&scriptEl.previousElementSibling.matches('.ds-destructive-group'))?scriptEl.previousElementSibling:rootEl.querySelector('.ds-destructive-group');
     if(!scope)return;
     const html=document.documentElement;
     const motion=matchMedia('(prefers-reduced-motion: reduce)');
     const systemTheme=matchMedia('(prefers-color-scheme: dark)');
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
      const host=scope.closest('.dark,[data-theme="dark"],.light,[data-theme="light"]');
      if(host)return host.classList.contains('dark')||host.dataset.theme==='dark';
      return systemTheme.matches;
     }
     const redraw=()=>renderers.forEach(fn=>fn());
     systemTheme.addEventListener?.('change',redraw);
     if('MutationObserver'in window){
      const obs=new MutationObserver(redraw);
      obs.observe(html,{attributes:true,attributeFilter:['data-theme','class']});
      obs.observe(scope,{attributes:true,attributeFilter:['data-theme','class']});
     }
     for(const button of scope.querySelectorAll('.ds-destructive')){
      const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d');
      if(!ctx)continue;
      let w=0,h=0,dpr=1,frame=0,last=0,rippleStart=null,ripX=.07,ripY=.93;
      let hover=0,targetHover=0,px=.14,py=.23,targetX=.14,targetY=.23;
      let cells=[],stipples=[],stops=['#b32b3a','#9f2230','#861925'];
      function cacheTokens(){
       const tokens=getComputedStyle(button);
       const prefix=button.disabled?'--disabled-':'--button-';
       stops=[tokens.getPropertyValue(prefix+'top').trim(),tokens.getPropertyValue(prefix+'mid').trim(),tokens.getPropertyValue(prefix+'bottom').trim()];
      }
      function rebuildGrid(){
       const pitch=7.8,cols=Math.ceil(w/pitch),rows=Math.ceil(h/pitch);
       cells=[];
       for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const u=(x+.5)*pitch/w,v=(y+.5)*pitch/h,n=noiseAt(x,y);
        const curve=Math.exp(-Math.pow((v-(.14+.56*u+.07*Math.sin(u*13)))/.23,2));
        const edge=Math.exp(-Math.pow((u-.13)/.21,2)-Math.pow((v-.27)/.54,2));
        const center=1-.64*Math.exp(-Math.pow((u-.52)/.28,2)-Math.pow((v-.5)/.44,2));
        cells.push({x:x*pitch,y:y*pitch,u,v,n,baseLight:.03+.12*curve+.30*edge,center,glyph:glyphs[Math.floor(n*glyphs.length)%glyphs.length]});
       }
       stipples=[];
       for(let y=1;y<h;y+=3)for(let x=1;x<w;x+=3)if(noiseAt(x,y)>.81)stipples.push(x,y);
      }
      function draw(progress=null){
       if(!w||!h)return;
       const dark=isDark(),disabled=button.disabled,bright=!dark&&disabled;
       ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
       const base=ctx.createLinearGradient(0,0,w*.65,h);
       base.addColorStop(0,stops[0]);base.addColorStop(.55,stops[1]);base.addColorStop(1,stops[2]);
       ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
       const glow=ctx.createRadialGradient(px*w,py*h,0,px*w,py*h,Math.max(w*.48,h*1.6));
       glow.addColorStop(0,rgba(255,217,221,disabled?.008:.055+hover*.095));
       glow.addColorStop(.65,rgba(255,222,225,disabled?.003:.014+hover*.015));
       glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
       const pitch=7.8,origin=ripX+.34*(1-ripY),ripAmp=progress!==null?Math.sin(Math.PI*progress):0;
       ctx.font='6.9px "SFMono-Regular",Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
       for(let i=0;i<cells.length;i++){
        const c=cells[i];
        const pointer=Math.exp(-((c.u-px)*(c.u-px)*13+(c.v-py)*(c.v-py)*2.7));
        let light=c.baseLight+hover*.38*pointer;
        if(progress!==null){
         const axis=c.u+.34*(1-c.v);
         const wave=Math.exp(-Math.pow((axis-origin-progress*1.53)/.115,2));
         const tail=Math.exp(-Math.pow((axis-origin-progress*1.53+.14)/.27,2));
         light+=ripAmp*(.64*wave+.12*tail);
        }
        light*=c.center;
        if(disabled)light*=.26;
        light=clamp(light,0,.90);
        const cellAlpha=clamp(light*(.18+.43*c.n),0,.40);
        if(cellAlpha>.024){
         const tone=bright?mix(105,160,c.n):mix(174,246,c.n);
         ctx.fillStyle=rgba(tone,bright?mix(70,115,c.n):mix(82,177,c.n),bright?mix(79,126,c.n):mix(94,186,c.n),cellAlpha*(bright?.62:.7));
         ctx.fillRect(c.x,c.y,pitch-.45,pitch-.45);
        }
        const glyphAlpha=clamp((light-.02)*(.28+.50*c.n),.016,.62);
        const glyphTone=bright?mix(121,148,c.n):mix(209,255,c.n);
        ctx.fillStyle=rgba(glyphTone,bright?mix(70,115,c.n):mix(143,233,c.n),bright?mix(80,125,c.n):mix(150,235,c.n),glyphAlpha*(bright?.68:.78));
        ctx.fillText(c.glyph,c.x+pitch*.50,c.y+pitch*.51);
       }
       ctx.fillStyle=bright?rgba(100,66,72,.018):rgba(255,222,226,disabled?.018:.036);
       for(let i=0;i<stipples.length;i+=2)ctx.fillRect(stipples[i],stipples[i+1],.65,.65);
      }
      function resize(){
       w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
       dpr=Math.min(window.devicePixelRatio||1,2);
       canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
       cacheTokens();rebuildGrid();draw();
      }
      function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
      function tick(time){
       const dt=last?Math.min(time-last,40):16;last=time;
       const rate=1-Math.exp(-dt/76);
       hover+=(targetHover-hover)*rate;px+=(targetX-px)*rate;py+=(targetY-py)*rate;
       let progress=null;
       if(rippleStart!==null){if(rippleStart===0)rippleStart=time;progress=clamp((time-rippleStart)/570);if(progress>=1){progress=null;rippleStart=null;}}
       draw(progress);
       if(rippleStart!==null||Math.abs(hover-targetHover)>.004||Math.abs(px-targetX)>.004||Math.abs(py-targetY)>.004)frame=requestAnimationFrame(tick);
       else{hover=targetHover;px=targetX;py=targetY;stop();draw();}
      }
      function schedule(){
       if(motion.matches||document.hidden){hover=targetHover;px=targetX;py=targetY;rippleStart=null;draw();return;}
       if(!frame)frame=requestAnimationFrame(tick);
      }
      function coords(e){const r=button.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];}
      if(!button.disabled){
       button.addEventListener('pointerenter',e=>{[targetX,targetY]=coords(e);targetHover=1;schedule();});
       button.addEventListener('pointermove',e=>{[targetX,targetY]=coords(e);schedule();});
       button.addEventListener('pointerleave',()=>{targetHover=0;targetX=.14;targetY=.23;schedule();});
       button.addEventListener('click',e=>{
        if(e.detail>0)[ripX,ripY]=coords(e);else{ripX=.07;ripY=.93;}
        rippleStart=0;schedule();button.dispatchEvent(new CustomEvent('destructiveaction',{bubbles:true}));
       });
      }
      motion.addEventListener?.('change',()=>{if(motion.matches){stop();rippleStart=null;hover=targetHover;px=targetX;py=targetY;draw();}});
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){stop();rippleStart=null;hover=targetHover;px=targetX;py=targetY;draw();}});
      renderers.push(()=>{cacheTokens();draw();});
      if('ResizeObserver'in window)new ResizeObserver(resize).observe(button);
      else window.addEventListener('resize',resize);
      resize();
     }
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <div className="ds-destructive-group" role="group" aria-label="Destructive button examples">
 <button className="ds-destructive" type="button">
  <span className="ds-button-material" aria-hidden="true"><canvas className="ds-button-dither"></canvas></span>
  <span className="ds-button-label">Delete account</span>
 </button>
 <button className="ds-destructive" type="button" disabled>
  <span className="ds-button-material" aria-hidden="true"><canvas className="ds-button-dither"></canvas></span>
  <span className="ds-button-label">Delete account</span>
 </button>
</div>
    </div>
  );
}

export default DestructiveButton;
