/**
 * ToggleSwitch — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material toggle switch with recessed track, beveled thumb, procedural ASCII canvas texture, smooth 240ms easing, keyboard support, and reduced-motion guard.
 */
import { useEffect, useRef } from 'react';

export interface ToggleSwitchProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{
 color-scheme:dark;
 --page:#181818;--surface-top:#2a2a2a;--surface-bottom:#222;--rim:#3e3e3e;--edge:#ffffff0e;--shadow:#00000054;
 --ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;
 --off-top:#151515;--off-bottom:#242424;--off-rim:#666;--off-thumb-top:#7b7b7b;--off-thumb-bottom:#4b4b4b;--off-thumb-rim:#969696;--off-ink:#e5e5e5;
 --on-top:#fcfcfc;--on-bottom:#c5c5c5;--on-rim:#d1d1d1;--on-highlight:#fff;--on-thumb-top:#414141;--on-thumb-bottom:#141414;--on-thumb-rim:#222;--on-ink:#f3f3f3;
 --ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif;
}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){
 color-scheme:light;
 --page:#f5f5f5;--surface-top:#fff;--surface-bottom:#f0f0f0;--rim:#d5d5d5;--edge:#ffffffb0;--shadow:#00000019;
 --ink:#242424;--muted:#626262;--focus:#303030;
 --off-top:#d0d0d0;--off-bottom:#e1e1e1;--off-rim:#848484;--off-thumb-top:#fff;--off-thumb-bottom:#ddd;--off-thumb-rim:#8a8a8a;--off-ink:#565656;
 --on-top:#363636;--on-bottom:#111;--on-rim:#1e1e1e;--on-highlight:#585858;--on-thumb-top:#fefefe;--on-thumb-bottom:#c9c9c9;--on-thumb-rim:#bdbdbd;--on-ink:#252525;
}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){
 color-scheme:light;
 --page:#f5f5f5;--surface-top:#fff;--surface-bottom:#f0f0f0;--rim:#d5d5d5;--edge:#ffffffb0;--shadow:#00000019;
 --ink:#242424;--muted:#626262;--focus:#303030;
 --off-top:#d0d0d0;--off-bottom:#e1e1e1;--off-rim:#848484;--off-thumb-top:#fff;--off-thumb-bottom:#ddd;--off-thumb-rim:#8a8a8a;--off-ink:#565656;
 --on-top:#363636;--on-bottom:#111;--on-rim:#1e1e1e;--on-highlight:#585858;--on-thumb-top:#fefefe;--on-thumb-bottom:#c9c9c9;--on-thumb-rim:#bdbdbd;--on-ink:#252525;
}}
.ds-notification{position:relative;display:flex;align-items:center;justify-content:space-between;gap:18px;width:min(100%,407px);padding:17px 18px;border:1px solid var(--rim);border-radius:11px;background:linear-gradient(158deg,var(--surface-top),var(--surface-bottom));box-shadow:0 5px 14px -8px var(--shadow),inset 0 1px 0 var(--edge);cursor:pointer;isolation:isolate;}
.ds-label{min-width:0;display:block}
.ds-label strong{display:block;font-size:14px;font-weight:700;letter-spacing:-.025em;line-height:1.3}
.ds-label small{display:block;font-size:12px;line-height:1.5;margin-top:4px;color:var(--muted);letter-spacing:-.012em}
.ds-control{position:relative;flex:none;display:inline-flex;align-items:center;justify-content:center;width:68px;height:44px;isolation:isolate;}
.ds-input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;z-index:3;margin:0;}
/* Both materials stay mounted; only their opacity and position change. */
.ds-track,.ds-thumb{--state:0;--offset:0px;}
.ds-track{position:absolute;width:68px;height:35px;inset:auto 0;overflow:hidden;border-radius:19px;border:1px solid var(--off-rim);border-color:color-mix(in srgb,var(--off-rim),var(--on-rim) calc(var(--state)*100%));background:linear-gradient(165deg,var(--off-top),var(--off-bottom));box-shadow:inset 0 2px 5px #00000026,0 1px 0 var(--edge);isolation:isolate;transition:border-color .28s ease;}
.ds-track::before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(158deg,var(--on-top),var(--on-bottom));opacity:var(--state);transition:opacity .28s cubic-bezier(.22,.8,.28,1);}
.ds-track canvas{position:absolute;width:100%;height:100%;inset:0;pointer-events:none;z-index:1;}
.ds-track::after{content:"";position:absolute;inset:1px;border-radius:inherit;box-shadow:inset 0 1px 0 #ffffff12,inset 0 -1px 0 #00000013;pointer-events:none;z-index:2;}
.ds-thumb{position:absolute;left:3px;top:8px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:linear-gradient(158deg,var(--off-thumb-top),var(--off-thumb-bottom));box-shadow:0 2px 4px #00000040,inset 0 1px 0 #ffffff35;border:1px solid var(--off-thumb-rim);border-color:color-mix(in srgb,var(--off-thumb-rim),var(--on-thumb-rim) calc(var(--state)*100%));color:var(--off-ink);overflow:hidden;isolation:isolate;transform:translate3d(var(--offset),0,0);transition:transform .30s cubic-bezier(.22,.8,.28,1),border-color .28s ease;pointer-events:none;z-index:2;}
.ds-thumb::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(158deg,var(--on-thumb-top),var(--on-thumb-bottom));opacity:var(--state);transition:opacity .28s cubic-bezier(.22,.8,.28,1);z-index:0;}
.ds-thumb::before{content:"";position:absolute;inset:2px;border-radius:inherit;background:radial-gradient(ellipse at 30% 17%,#ffffff1f,transparent 60%);box-shadow:inset 0 -1px 0 #00000012;z-index:1;}
.ds-glyph{position:relative;width:10px;height:10px;z-index:2;display:block;}
.ds-glyph::before,.ds-glyph::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);transition:opacity .2s ease;}
.ds-glyph::before{width:8px;height:8px;border:1.25px solid var(--off-ink);border-radius:50%;opacity:calc(1 - var(--state));}
.ds-glyph::after{width:2px;height:9px;border-radius:2px;background:var(--on-ink);opacity:var(--state);}
.ds-input:checked~.ds-track,.ds-input:checked~.ds-thumb{--state:1;--offset:34px;}
/* JavaScript enhances the native control with one shared spring progress value. */
.ds-control.has-spring .ds-track,.ds-control.has-spring .ds-thumb{--state:var(--progress,0);--offset:var(--shift,0px);transition:none;}
.ds-control.has-spring .ds-track::before,.ds-control.has-spring .ds-thumb::after,.ds-control.has-spring .ds-glyph::before,.ds-control.has-spring .ds-glyph::after{transition:none;}
.ds-input:focus-visible~.ds-track{outline:2px solid var(--focus);outline-offset:3px;}
@media(hover:hover) and (pointer:fine){.ds-notification:hover .ds-thumb{box-shadow:0 3px 6px #00000054,inset 0 1px 0 #ffffff40}}
@media(max-width:350px){body{padding:14px}.ds-notification{padding:14px;gap:10px}.ds-label small{font-size:11px}}
@media(prefers-reduced-motion:reduce){.ds-track,.ds-thumb,.ds-track::before,.ds-thumb::after,.ds-glyph::before,.ds-glyph::after{transition:none!important}}`;

export function ToggleSwitch({ className = '' }: ToggleSwitchProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,input=rootEl.querySelector('#notify-toggle'),control=rootEl.querySelector('.ds-control'),canvas=rootEl.querySelector('.ds-track canvas');
     const media=matchMedia('(prefers-color-scheme: dark)'),motion=matchMedia('(prefers-reduced-motion: reduce)');
     const ctx=canvas.getContext('2d');if(!ctx)return;
     const glyphs='08X8S0+010X:';
     const noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const clamp=x=>Math.max(0,Math.min(1,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const isDark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return media.matches;};
     let w=0,h=0,dpr=1,raf=0,last=0,material=[];
     let position=input.checked?1:0,target=position,velocity=0,direction=1,origin=position;
     control.style.setProperty('--progress',String(position));
     control.style.setProperty('--shift',position*34+'px');
     control.classList.add('has-spring');
     function resize(){
      w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
      dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      material=[];const pitch=5.8;
      for(let j=0;j<Math.ceil(h/pitch);j++)for(let i=0;i<Math.ceil(w/pitch);i++){
       const n=noise(i,j);material.push({x:(i+.5)*pitch,y:(j+.5)*pitch,n,g:glyphs[Math.floor(n*glyphs.length)]});
      }
      draw();
     }
     function draw(){
      const p=clamp(position);
      control.style.setProperty('--progress',p.toFixed(4));
      control.style.setProperty('--shift',(p*34).toFixed(3)+'px');
      if(!w||!h)return;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      // Continuous tone interpolation: no instant bright/dark material swap.
      const dark=isDark(),tone=Math.round(dark?226+(54-226)*p:54+(226-54)*p);
      const distance=Math.max(.001,Math.abs(target-origin)),travel=clamp(Math.abs(p-origin)/distance);
      const active=Math.sin(travel*Math.PI),front=direction>0?-.18+travel*1.6:1.42-travel*1.6;
      ctx.font='5.6px Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of material){
       const u=q.x/w,v=q.y/h;
       const contour=Math.exp(-Math.pow((v-(.91-.64*u+.08*Math.sin(u*9)))/.34,2));
       const wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.14,2))*active;
       const light=.065+.22*contour+.37*wave;
       if(q.n>.66&&light>.24){ctx.fillStyle=rgba(tone,light*.16);ctx.fillRect(q.x-2.6,q.y-2.6,5,5);}
       ctx.fillStyle=rgba(tone,light*(.40+.60*q.n));ctx.fillText(q.g,q.x,q.y);
      }
     }
     function settle(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;position=target;velocity=0;origin=target;draw();}
     function tick(now){
      if(!input.isConnected||document.hidden||motion.matches){settle();return;}
      const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
      // Exact critically damped spring. Maintains velocity on fast reversals.
      const omega=23,d=position-target,c=velocity+omega*d,decay=Math.exp(-omega*dt);
      position=target+(d+c*dt)*decay;
      velocity=(velocity-omega*c*dt)*decay;
      if(position<0||position>1){position=clamp(position);velocity=0;}
      draw();
      if(Math.abs(position-target)<.001&&Math.abs(velocity)<.025){settle();return;}
      raf=requestAnimationFrame(tick);
     }
     function update(){
      target=input.checked?1:0;origin=position;direction=target>=position?1:-1;
      if(motion.matches||document.hidden){settle();return;}
      if(!raf){last=0;raf=requestAnimationFrame(tick);}
     }
     input.addEventListener('change',update);
     if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
     if('MutationObserver'in window)new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
     media.addEventListener?.('change',draw);
     motion.addEventListener?.('change',()=>{if(motion.matches)settle();});
     document.addEventListener('visibilitychange',()=>{if(document.hidden)settle();else draw();});
     resize();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <label className="ds-notification flex items-center justify-between" htmlFor="notify-toggle">
 <span className="ds-label min-w-0">
  <strong id="notify-title">Desktop notifications</strong>
  <small id="notification-hint">Show an alert when someone mentions you.</small>
 </span>
 <span className="ds-control relative shrink-0">
  <input className="ds-input" id="notify-toggle" type="checkbox" name="notifications" role="switch" aria-labelledby="notify-title" aria-describedby="notification-hint" />
  <span className="ds-track" aria-hidden="true"><canvas></canvas></span>
  <span className="ds-thumb" aria-hidden="true"><span className="ds-glyph"></span></span>
 </span>
</label>
    </div>
  );
}

export default ToggleSwitch;
