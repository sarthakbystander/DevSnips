/**
 * BasicButton — DevSnips Monochrome ASCII Material
 * Dual-theme monochrome primary button with an interactive ASCII-dither canvas, pointer-reactive bloom, diagonal click ripple, arrow hover nudge, disabled state, and embedded Space Grotesk Bold font.
 */
import { useEffect, useRef } from 'react';

export interface BasicButtonProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-primary-group{
 color-scheme:light;
 --button-top:#363636;--button-bottom:#111;--button-ink:#f4f4f4;--button-rim:#202020;
 --button-highlight:#585858;--button-shadow:#00000035;--button-inset:#ffffff19;
 --disabled-top:#e7e7e7;--disabled-bottom:#dedede;--disabled-ink:#888;--disabled-rim:#d6d6d6;
 --focus:#242424;--label-shadow:0 1px 2px #00000045;
 display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px;
 font-family:"Space Grotesk",system-ui,sans-serif;
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-primary-group:not(.light):not([data-theme="light"]){
  color-scheme:dark;
 --button-top:#fcfcfc;--button-bottom:#c5c5c5;--button-ink:#191919;--button-rim:#d1d1d1;
 --button-highlight:#fff;--button-shadow:#0000006b;--button-inset:#ffffffd0;
 --disabled-top:#2d2d2d;--disabled-bottom:#252525;--disabled-ink:#777;--disabled-rim:#3d3d3d;
 --focus:#d4d4d4;--label-shadow:0 1px 0 #ffffff5c;
 }
}
:is(.dark,[data-theme="dark"]) .ds-primary-group:not(.light):not([data-theme="light"]),
.ds-primary-group:is(.dark,[data-theme="dark"]){
 color-scheme:dark;
 --button-top:#fcfcfc;--button-bottom:#c5c5c5;--button-ink:#191919;--button-rim:#d1d1d1;
 --button-highlight:#fff;--button-shadow:#0000006b;--button-inset:#ffffffd0;
 --disabled-top:#2d2d2d;--disabled-bottom:#252525;--disabled-ink:#777;--disabled-rim:#3d3d3d;
 --focus:#d4d4d4;--label-shadow:0 1px 0 #ffffff5c;
}
.ds-primary-group,.ds-primary-group *,.ds-primary-group *::before,.ds-primary-group *::after{box-sizing:border-box}
.ds-primary-group button{font:inherit}
.ds-primary{
 position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;
 min-height:49px;min-width:166px;gap:15px;padding:0 16px;border-radius:9px;overflow:hidden;
 color:var(--button-ink);background:linear-gradient(160deg,var(--button-top),var(--button-bottom));
 border:1px solid var(--button-rim);border-top-color:var(--button-highlight);
 box-shadow:0 1px 0 var(--button-rim),0 4px 9px var(--button-shadow),inset 0 1px 0 var(--button-inset);
 cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;
 font-family:"Space Grotesk",system-ui,sans-serif;font-size:15px;font-weight:700;letter-spacing:-.035em;line-height:1;
 transition:transform .22s cubic-bezier(.2,.75,.25,1),box-shadow .22s,border-color .22s;
}
.ds-primary .ds-button-material{
 position:absolute;inset:1px;z-index:-1;border-radius:7px;overflow:hidden;
 background:linear-gradient(158deg,var(--button-top),var(--button-bottom));pointer-events:none;
}
.ds-primary .ds-button-dither{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;}
.ds-primary .ds-button-material::after{
 content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
 box-shadow:inset 0 1px 0 var(--button-inset),inset 0 -1px 0 #00000029,inset 0 0 0 1px #ffffff06;
}
.ds-primary .ds-button-label{position:relative;z-index:1;text-shadow:var(--label-shadow);}
.ds-primary .ds-arrow{
 display:block;position:relative;width:15px;height:15px;flex:none;
 transform:translateX(0);transition:transform .25s cubic-bezier(.22,.8,.28,1.06);
}
.ds-primary .ds-arrow::before{
 content:"";position:absolute;left:1px;right:2px;top:7px;height:1.5px;background:currentColor;border-radius:1px;
}
.ds-primary .ds-arrow::after{
 content:"";position:absolute;right:1.5px;top:4px;width:6px;height:6px;
 border:solid currentColor;border-width:1.5px 1.5px 0 0;transform:rotate(45deg);border-radius:0 .6px 0 0;
}
@media(hover:hover) and (pointer:fine){
 .ds-primary:not(:disabled):hover{
  transform:translateY(-1px);
  box-shadow:0 1px 0 var(--button-rim),0 6px 14px var(--button-shadow),inset 0 1px 0 var(--button-inset);
 }
 .ds-primary:not(:disabled):hover .ds-arrow{transform:translateX(3px);}
}
.ds-primary:not(:disabled):active{
 transform:translateY(1px) scale(.985);
 box-shadow:0 1px 1px var(--button-shadow),inset 0 2px 3px #00000028;
}
.ds-primary:focus-visible{outline:2px solid var(--focus);outline-offset:4px;}
.ds-primary:disabled{
 min-width:116px;color:var(--disabled-ink);background:linear-gradient(160deg,var(--disabled-top),var(--disabled-bottom));
 border-color:var(--disabled-rim);box-shadow:inset 0 1px 0 #ffffff0a;cursor:not-allowed;
}
.ds-primary:disabled .ds-button-material{background:linear-gradient(160deg,var(--disabled-top),var(--disabled-bottom));}
.ds-primary:disabled .ds-button-material::after{box-shadow:inset 0 1px 0 #ffffff12;}
.ds-primary:disabled .ds-button-label{text-shadow:none;}
@media(max-width:360px){.ds-primary-group{gap:11px}.ds-primary{min-width:145px}.ds-primary:disabled{min-width:105px}}
@media(prefers-reduced-motion:reduce){
 .ds-primary-group,.ds-primary,.ds-primary *,.ds-primary *::before,.ds-primary *::after{animation:none!important;transition:none!important}
 .ds-primary:not(:disabled):hover,.ds-primary:not(:disabled):active,.ds-primary:not(:disabled):hover .ds-arrow{transform:none}
}`;

export function BasicButton({ className = '' }: BasicButtonProps) {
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
     const scope=(scriptEl&&scriptEl.previousElementSibling&&scriptEl.previousElementSibling.matches('.ds-primary-group'))?scriptEl.previousElementSibling:rootEl.querySelector('.ds-primary-group');
     if(!scope)return;
     const html=document.documentElement;
     const motion=matchMedia('(prefers-reduced-motion: reduce)');
     const systemTheme=matchMedia('(prefers-color-scheme: dark)');
     const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
     const gray=(value,alpha=1)=>'rgba('+value+','+value+','+value+','+alpha+')';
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
     for(const button of scope.querySelectorAll('.ds-primary')){
      const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d');
      if(!ctx)continue;
      let w=0,h=0,dpr=1,frame=0,last=0,rippleStart=null,ripX=.07,ripY=.93;
      let hover=0,targetHover=0,px=.14,py=.23,targetX=.14,targetY=.23;
      let cells=[],stipples=[];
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
       const dark=isDark(),disabled=button.disabled;
       const bright=(dark&&!disabled)||(!dark&&disabled);
       ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
       const base=ctx.createLinearGradient(0,0,w*.65,h);
       if(bright){
        base.addColorStop(0,disabled?'#e9e9e9':'#f4f4f4');
        base.addColorStop(.55,disabled?'#e6e6e6':'#e5e5e5');
        base.addColorStop(1,disabled?'#dfdfdf':'#cbcbcb');
       }else{
        base.addColorStop(0,disabled?'#2e2e2e':'#363636');
        base.addColorStop(.55,disabled?'#292929':'#222222');
        base.addColorStop(1,disabled?'#242424':'#161616');
       }
       ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
       const glow=ctx.createRadialGradient(px*w,py*h,0,px*w,py*h,Math.max(w*.48,h*1.6));
       glow.addColorStop(0,gray(255,disabled?.01:bright?.10+hover*.16:.105+hover*.16));
       glow.addColorStop(.65,gray(255,disabled?.005:.025+hover*.02));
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
         const tone=bright?mix(100,175,c.n):mix(95,213,c.n);
         ctx.fillStyle=gray(tone,cellAlpha*(bright?.72:1));
         ctx.fillRect(c.x,c.y,pitch-.45,pitch-.45);
        }
        const glyphAlpha=clamp((light-.02)*(.28+.50*c.n),.016,.62);
        const glyphTone=bright?mix(64,123,c.n):mix(142,231,c.n);
        ctx.fillStyle=gray(glyphTone,glyphAlpha*(bright?.74:1));
        ctx.fillText(c.glyph,c.x+pitch*.50,c.y+pitch*.51);
       }
       ctx.fillStyle=gray(bright?45:234,disabled?.018:.036);
       for(let i=0;i<stipples.length;i+=2)ctx.fillRect(stipples[i],stipples[i+1],.65,.65);
      }
      function resize(){
       w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
       dpr=Math.min(window.devicePixelRatio||1,2);
       canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
       rebuildGrid();draw();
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
        rippleStart=0;schedule();button.dispatchEvent(new CustomEvent('primaryaction',{bubbles:true}));
       });
      }
      motion.addEventListener?.('change',()=>{if(motion.matches){stop();rippleStart=null;hover=targetHover;px=targetX;py=targetY;draw();}});
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){stop();rippleStart=null;hover=targetHover;px=targetX;py=targetY;draw();}});
      renderers.push(()=>draw());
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
      <div className="ds-primary-group" role="group" aria-label="Primary button examples">
 <button className="ds-primary" type="button">
  <span className="ds-button-material" aria-hidden="true"><canvas className="ds-button-dither"></canvas></span>
  <span className="ds-button-label">Continue</span><span className="ds-arrow" aria-hidden="true"></span>
 </button>
 <button className="ds-primary" type="button" disabled>
  <span className="ds-button-material" aria-hidden="true"><canvas className="ds-button-dither"></canvas></span>
  <span className="ds-button-label">Disabled</span>
 </button>
</div>
    </div>
  );
}

export default BasicButton;
