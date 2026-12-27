/**
 * DashboardStatCard — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material KPI stat card with procedural ASCII + particle canvas ribbon, beveled pistachio trend badge with micro-ASCII texture, tabular display metric, DM Mono comparison row, and reduced-motion/visibilitychange guards.
 */
import { useEffect, useRef } from 'react';

export interface DashboardStatCardProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-stat{
 color-scheme:light;
 --page:#f5f5f5;--top:#fff;--middle:#f6f6f6;--bottom:#efefef;
 --rim:#d5d5d5;--rim-top:#fff;--inset:#ffffffa0;--shadow:#00000018;
 --ink:#202020;--muted:#616161;--rule:#00000014;
 --badge-top:#e2f4bd;--badge-bottom:#a6c77a;--badge-ink:#263620;--badge-rim:#9fbf78;--badge-highlight:#ebffd2;--badge-inset:#ffffff80;--badge-text-shadow:0 1px 0 #ffffff38;
 --mono:"DM Mono",monospace;
 font-family:"Space Grotesk",system-ui,sans-serif;
 color:var(--ink);
 width:min(100%,380px);position:relative;isolation:isolate;overflow:hidden;
 background:linear-gradient(158deg,var(--top),var(--middle) 55%,var(--bottom));
 border:1px solid var(--rim);border-top-color:var(--rim-top);border-radius:11px;
 box-shadow:0 1px 0 var(--rim),0 6px 15px -5px var(--shadow),inset 0 1px 0 var(--inset);
 padding:19px 20px 16px;box-sizing:border-box;-webkit-font-smoothing:antialiased;
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-stat:not(.light):not([data-theme="light"]){
  color-scheme:dark;
  --page:#181818;--top:#2d2d2d;--middle:#242424;--bottom:#202020;
  --rim:#3e3e3e;--rim-top:#505050;--inset:#ffffff10;--shadow:#00000055;
  --ink:#f0f0f0;--muted:#ababab;--rule:#ffffff14;
 }
}
:is(.dark,[data-theme="dark"]) .ds-stat,
.ds-stat:is(.dark,[data-theme="dark"]){
 color-scheme:dark;
 --page:#181818;--top:#2d2d2d;--middle:#242424;--bottom:#202020;
 --rim:#3e3e3e;--rim-top:#505050;--inset:#ffffff10;--shadow:#00000055;
 --ink:#f0f0f0;--muted:#ababab;--rule:#ffffff14;
}
.ds-stat *,.ds-stat *::before,.ds-stat *::after{box-sizing:border-box}
.ds-material{position:absolute;inset:1px;z-index:-1;overflow:hidden;border-radius:9px;pointer-events:none;}
.ds-material canvas{width:100%;height:100%;display:block;pointer-events:none;}
.ds-material::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 1px 0 var(--inset),inset 0 -1px 0 #00000016;pointer-events:none;}
.ds-head{display:flex;justify-content:space-between;align-items:center;gap:12px;}
.ds-label{margin:0;font-size:13px;font-weight:700;letter-spacing:-.02em;color:var(--muted);}
.ds-delta{position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:6px;min-height:29px;padding:0 8px;border-radius:6px;overflow:hidden;border:1px solid var(--badge-rim);border-top-color:var(--badge-highlight);background:linear-gradient(158deg,var(--badge-top),var(--badge-bottom));color:var(--badge-ink);box-shadow:0 1px 0 var(--badge-rim),0 3px 8px var(--shadow),inset 0 1px 0 var(--badge-inset);font:11px/1 var(--mono);text-shadow:var(--badge-text-shadow);white-space:nowrap;}
.ds-delta canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;}
.ds-arrow{width:11px;height:11px;position:relative;flex:none;transform:rotate(-45deg);}
.ds-arrow::before{content:"";position:absolute;left:0;right:2px;top:5px;height:1.3px;background:currentColor;border-radius:1px;}
.ds-arrow::after{content:"";position:absolute;right:1px;top:2px;width:6px;height:6px;border:solid currentColor;border-width:1.3px 1.3px 0 0;transform:rotate(45deg);}
.ds-amount-row{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:20px 0 20px;}
.ds-amount{margin:0;font-weight:700;font-size:clamp(34px,10.5vw,46px);line-height:1.04;letter-spacing:-.075em;font-variant-numeric:tabular-nums;white-space:nowrap;}
.ds-period{font-size:12px;color:var(--muted);white-space:nowrap;letter-spacing:-.02em;}
.ds-foot{border-top:1px solid var(--rule);padding-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--muted);font-size:12px;letter-spacing:-.02em;}
.ds-foot strong{font:12px/1.3 var(--mono);color:var(--ink);letter-spacing:-.04em;}
@media(max-width:335px){.ds-stat{padding:17px 15px 14px}.ds-amount-row{gap:8px;margin:18px 0}.ds-amount{font-size:34px}}
@media(prefers-reduced-motion:reduce){.ds-stat *{transition:none!important;animation:none!important}}`;

export function DashboardStatCard({ className = '' }: DashboardStatCardProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const card = rootEl.querySelector(':scope > :not(style)') || rootEl;const root=document.documentElement;
     const field=card.querySelector('.ds-surface'),badge=card.querySelector('.ds-delta canvas');
     const system=matchMedia('(prefers-color-scheme: dark)'),motion=matchMedia('(prefers-reduced-motion: reduce)');
     const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
     const mix=(a,b,t)=>a+(b-a)*t;
     const ease=t=>1-Math.pow(1-clamp(t),3);
     const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+clamp(a)+')';
     let seed=77493;
     function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
     const particles=Array.from({length:3500},()=>{
      const u=random(),v=random(),spread=random(),tone=random(),size=.35+random()*.65,phase=random()*6.283;
      return {u,v,spread,tone,size,phase,jitter:random()-.5};
     });
     const badgeGrains=Array.from({length:270},()=>({x:random(),y:random(),a:random(),s:.4+random()*.45}));
     function dark(){for(const el of [card,root]){const t=el.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(el.classList.contains('dark'))return true;if(el.classList.contains('light'))return false;}return system.matches;}
     function prepare(canvas){
      const w=canvas.clientWidth,h=canvas.clientHeight,ctx=canvas.getContext('2d');
      if(!w||!h||!ctx)return null;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      return {ctx,w,h};
     }
     // Same character vocabulary as the primary button, with irregular print density.
     const glyphs='08X8S0+010X:';
     const hash=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const paletteDark=[[117,147,81],[165,202,118],[216,238,172],[241,255,211]];
     const paletteLight=[[81,112,50],[122,155,78],[158,189,111],[205,226,163]];
     let time=1,started=null,frame=0,last=0;
     function render(p){
      const b=prepare(field),d=dark();if(!b)return;
      const {ctx,w,h}=b,colors=d?paletteDark:paletteLight;
      const phase=clamp(p),active=Math.sin(phase*Math.PI),front=-.18+1.64*ease(phase);
      // Tiny soft bloom concentrated near the outgoing corner, not a tinted card.
      const glow=ctx.createRadialGradient(w*.94,h*.59,0,w*.94,h*.59,w*.55);
      glow.addColorStop(0,rgba(colors[1],d?.10:.075));
      glow.addColorStop(.45,rgba(colors[0],d?.035:.028));glow.addColorStop(1,'transparent');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      // Visible ASCII carbon material. The carrier is an irregular tapered ribbon,
      // not a grid or chart; only sparse islands of characters are exposed.
      const pitch=6.4,cols=Math.ceil(w/pitch),rows=Math.ceil(h/pitch);
      ctx.font='6.5px Consolas, "Courier New", monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
       const n=hash(i,j),k=hash(j+31,i+11),u=(i+.5)/cols,v=(j+.5)/rows;
       const axis=u+.31*(1-v);
       const trail=Math.exp(-Math.pow((v-(.94-.69*u+.085*Math.sin(u*10)))/.19,2));
       const flank=Math.exp(-Math.pow((v-(.68-.35*u+.08*Math.cos(u*8)))/.23,2)-Math.pow((u-.90)/.29,2));
       const grainWave=Math.exp(-Math.pow((axis-front)/.14,2))*active;
       // Enforce a clean area behind the text, not over the open right-hand material.
       const textMask=1-.92*Math.exp(-Math.pow((u-.32)/.32,2)-Math.pow((v-.45)/.24,2));
       const footerMask=v>.77?.62:1;
       const density=clamp((.06+.30*trail+.49*flank+.57*grainWave*(.14+.86*trail))*textMask*footerMask);
       if(k>clamp(density*1.7+.07)||density<.045)continue;
       const tone=colors[Math.min(3,Math.floor((.54*n+.46*u)*4))];
       const opacity=clamp(density*(.52+.61*n)*(d?1:.82),0,.70);
       // A few translucent pixel shoulders give the original button its digital material finish.
       if(n>.62&&density>.21){
        ctx.fillStyle=rgba(tone,opacity*.19);
        ctx.fillRect(i*pitch+.35,j*pitch+.35,pitch-1.5,pitch-1.5);
       }
       ctx.fillStyle=rgba(tone,opacity);
       ctx.fillText(glyphs[Math.floor(n*glyphs.length)],(i+.5)*pitch+(k-.5)*1.1,(j+.5)*pitch+(n-.5)*.85);
      }
      // Random continuous grains float through the characters and settle.
      for(const q of particles){
       const u=q.u,v=q.v,axis=u+.31*(1-v);
       const curve=.94-.65*u+.08*Math.sin(u*8);
       const envelope=Math.exp(-Math.pow((v-curve)/.18,2));
       const corner=Math.exp(-Math.pow((u-.94)/.25,2)-Math.pow((v-.59)/.40,2));
       const wave=Math.exp(-Math.pow((axis-front)/.17,2))*active;
       // Keep all content clear: almost none underneath the value, strongest on the right.
       const mask=.16+.84*Math.pow(u,1.5);
       const base=.070*envelope+.145*corner;
       const flare=wave*(.22+.39*envelope)*mask;
       const a=(base+flare)*(.27+.73*q.spread)*(d?1:.81);
       if(a<.018)continue;
       const drift=wave*3.2;
       const px=u*w+Math.sin(q.phase+phase*4)*drift;
       const py=v*h-Math.cos(q.phase+phase*3)*drift;
       const color=colors[Math.min(3,Math.floor((.67*q.tone+.33*u)*4))];
       ctx.fillStyle=rgba(color,a);
       ctx.fillRect(px,py,q.size,q.size);
      }
      // A smaller, denser spray adds lifted dust at the leading edge, then settles.
      if(active>0.002){
       for(let i=0;i<particles.length;i+=5){
        const q=particles[i],u=front-.31*(1-q.v)+(q.u-.5)*.17;
        if(u<0||u>1)continue;
        const y=.92-.69*u+(q.v-.5)*.35;
        const a=active*(.08+.18*q.spread)*(.28+.72*u);
        ctx.fillStyle=rgba(colors[Math.floor(q.tone*4)],a*(d?1:.85));
        ctx.fillRect(u*w+q.jitter*7,y*h+(q.spread-.5)*5,q.size+.1,q.size+.1);
       }
      }
      const chip=prepare(badge);
      if(chip){
       const pch=5.5;
       chip.ctx.font='5.3px Consolas, "Courier New", monospace';
       chip.ctx.textAlign='center';chip.ctx.textBaseline='middle';
       for(let j=0;j<Math.ceil(chip.h/pch);j++)for(let i=0;i<Math.ceil(chip.w/pch);i++){
        const n=hash(i+60,j+20),u=(i+.5)*pch/chip.w,v=(j+.5)*pch/chip.h;
        const edge=Math.pow(Math.abs(u-.5)*2,2);
        const ripple=Math.exp(-Math.pow((u+.35*(1-v)-front)/.19,2))*active;
        if(n>.2){
         chip.ctx.fillStyle=rgba(n>.64?[250,255,222]:[54,80,30],.045+.13*edge+.20*ripple);
         chip.ctx.fillText(glyphs[Math.floor(n*glyphs.length)],(i+.5)*pch,(j+.5)*pch);
        }
       }
      }
      if(chip)for(const q of badgeGrains){
       const diagonal=q.x+.35*(1-q.y);
       const pulse=Math.exp(-Math.pow((diagonal-front)/.22,2))*active;
       chip.ctx.fillStyle=rgba(q.a>.58?[236,255,205]:[49,78,31],.035+.065*q.a+.13*pulse);
       chip.ctx.fillRect(q.x*chip.w,q.y*chip.h,q.s,q.s);
      }
     }
     function tick(now){
      if(started===null)started=now;
      const p=clamp((now-started)/1900);time=p;
      if(!last||now-last>=1000/35||p===1){render(p);last=now;}
      if(p<1&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick);
      else{frame=0;time=1;render(1);}
     }
     function play(){
      if(frame)cancelAnimationFrame(frame);frame=0;started=null;last=0;
      if(motion.matches||document.hidden){time=1;render(1);return;}
      time=0;render(0);frame=requestAnimationFrame(tick);
     }
     function redraw(){render(time);}
     let lastHover=-Infinity;
     card.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||performance.now()-lastHover<2000)return;lastHover=performance.now();if(!frame)play();});
     if('ResizeObserver'in window)new ResizeObserver(redraw).observe(card);else window.addEventListener('resize',redraw);
     if('MutationObserver'in window){const mo=new MutationObserver(redraw);mo.observe(root,{attributes:true,attributeFilter:['data-theme','class']});mo.observe(card,{attributes:true,attributeFilter:['data-theme','class']});}
     system.addEventListener?.('change',redraw);
     motion.addEventListener?.('change',()=>{if(motion.matches){if(frame)cancelAnimationFrame(frame);frame=0;time=1;render(1);}});
     document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;time=1;render(1);}else redraw();});
     if('IntersectionObserver'in window){
      const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();play();}},{threshold:.2});
      observer.observe(card);
     }else play();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <article className="ds-stat" aria-labelledby="revenue-title">
 <div className="ds-material" aria-hidden="true"><canvas className="ds-surface"></canvas></div>
 <header className="ds-head">
  <h2 className="ds-label" id="revenue-title">Total Revenue</h2>
  <span className="ds-delta" aria-label="Up 12.5 percent"><canvas aria-hidden="true"></canvas><span className="ds-arrow" aria-hidden="true"></span>12.5%</span>
 </header>
 <div className="ds-amount-row"><p className="ds-amount">$48,294</p><span className="ds-period">this month</span></div>
 <footer className="ds-foot"><span>vs last month</span><strong>$42,928</strong></footer>
</article>
    </div>
  );
}

export default DashboardStatCard;
