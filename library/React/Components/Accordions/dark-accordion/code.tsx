/**
 * MaterialAccordion — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material analytics accordion with single-open mode, edge ASCII canvas wave sweep, DM Mono tabular metrics, arrow-key navigation, inert closed panels, and reduced-motion support.
 */
import { useEffect, useRef } from 'react';

export interface MaterialAccordionProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-accordion{
 color-scheme:light;
 --ds-page:#f5f5f5;--ds-ink:#262626;--ds-muted:#686868;--ds-subtle:#868686;
 --ds-surface:#f5f5f5;--ds-raised:#fff;--ds-inset:#eaeaea;--ds-border:#d7d7d7;
 --ds-edge:#ffffffd0;--ds-shadow:#00000013;--ds-focus:#484848;
 --ds-track:#d6d6d6;--ds-fill:#666;--ds-positive:#42694a;--ds-risk:#a4464f;
 --ds-mono:"DM Mono",Consolas,monospace;
 --ds-radius:10px;--ds-ease:cubic-bezier(.22,.8,.28,1);
 font-family:"Space Grotesk",system-ui,sans-serif;
 color:var(--ds-ink);
 width:min(100%,548px);display:grid;gap:9px;box-sizing:border-box;
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-accordion:not(.light):not([data-theme="light"]){
  color-scheme:dark;
  --ds-page:#181818;--ds-ink:#e9e9e9;--ds-muted:#a0a0a0;--ds-subtle:#777;
  --ds-surface:#252525;--ds-raised:#2c2c2c;--ds-inset:#1d1d1d;--ds-border:#383838;
  --ds-edge:#ffffff0c;--ds-shadow:#00000042;--ds-focus:#bdbdbd;
  --ds-track:#363636;--ds-fill:#a9a9a9;--ds-positive:#a8c3ad;--ds-risk:#e0a5a9;
 }
}
:is(.dark,[data-theme="dark"]) .ds-accordion,
.ds-accordion:is(.dark,[data-theme="dark"]){
 color-scheme:dark;
 --ds-page:#181818;--ds-ink:#e9e9e9;--ds-muted:#a0a0a0;--ds-subtle:#777;
 --ds-surface:#252525;--ds-raised:#2c2c2c;--ds-inset:#1d1d1d;--ds-border:#383838;
 --ds-edge:#ffffff0c;--ds-shadow:#00000042;--ds-focus:#bdbdbd;
 --ds-track:#363636;--ds-fill:#a9a9a9;--ds-positive:#a8c3ad;--ds-risk:#e0a5a9;
}
.ds-accordion *,.ds-accordion *::before,.ds-accordion *::after{box-sizing:border-box}
.ds-accordion button{font:inherit;color:inherit;cursor:pointer}
.ds-accordion-item{
 position:relative;isolation:isolate;overflow:hidden;border:1px solid var(--ds-border);border-radius:var(--ds-radius);
 background:var(--ds-surface);box-shadow:0 2px 4px var(--ds-shadow),inset 0 1px 0 var(--ds-edge);
 transition:border-color .24s,box-shadow .24s;
}
.ds-accordion-item[data-open=true]{
 border-color:color-mix(in srgb,var(--ds-border) 74%,var(--ds-focus));
 box-shadow:0 4px 12px var(--ds-shadow),inset 0 1px 0 var(--ds-edge);
}
.ds-accordion-item h3{margin:0;}
.ds-accordion-trigger{
 position:relative;isolation:isolate;display:grid;grid-template-columns:8px minmax(0,1fr) auto 30px;
 align-items:center;gap:13px;width:100%;min-height:68px;padding:12px 14px 12px 17px;
 border:0;background:linear-gradient(155deg,var(--ds-raised),var(--ds-surface) 84%);
 color:var(--ds-ink);text-align:left;overflow:hidden;
 transition:background .22s;
}
.ds-accordion-trigger:focus-visible{outline:2px solid var(--ds-focus);outline-offset:-3px;border-radius:calc(var(--ds-radius) - 1px);}
.ds-accordion-trigger:hover{background:var(--ds-raised);}
.ds-accordion-trigger:active .ds-toggle-icon{transform:scale(.94);}
.ds-trigger-text{display:grid;gap:4px;position:relative;z-index:1;min-width:0;}
.ds-trigger-title{font-size:14px;font-weight:700;line-height:1.25;letter-spacing:-.025em;}
.ds-trigger-description{font-size:11.5px;line-height:1.4;color:var(--ds-muted);font-weight:400;}
.ds-status-dot{
 width:7px;height:7px;background:var(--ds-track);border:1px solid color-mix(in srgb,var(--ds-border) 45%,var(--ds-muted));
 border-radius:50%;position:relative;z-index:1;transition:background .25s,box-shadow .25s,border-color .25s;
}
.ds-accordion-item[data-open=true] .ds-status-dot{
 background:var(--ds-focus);border-color:var(--ds-focus);box-shadow:0 0 0 3px color-mix(in srgb,var(--ds-focus) 12%,transparent);
}
.ds-metric{
 font:400 12px/1.2 var(--ds-mono);font-variant-numeric:tabular-nums;
 color:var(--ds-ink);white-space:nowrap;position:relative;z-index:1;letter-spacing:-.055em;
}
.ds-metric.positive{color:var(--ds-positive);}
.ds-metric.risk{color:var(--ds-risk);}
.ds-toggle-icon{
 width:29px;height:29px;border:1px solid var(--ds-border);border-radius:7px;
 background:var(--ds-raised);box-shadow:inset 0 1px 0 var(--ds-edge),0 1px 2px var(--ds-shadow);
 display:grid;place-items:center;position:relative;z-index:1;
 transition:transform .22s var(--ds-ease),background .25s,border-color .25s;
 color:var(--ds-muted);
}
.ds-toggle-icon::before,.ds-toggle-icon::after{
 content:"";position:absolute;width:10px;height:1.5px;background:currentColor;border-radius:1px;
 transition:transform .28s var(--ds-ease),opacity .2s,color .2s;
}
.ds-toggle-icon::after{transform:rotate(90deg);}
.ds-accordion-item[data-open=true] .ds-toggle-icon{
 color:var(--ds-ink);background:var(--ds-inset);border-color:var(--ds-border);
 box-shadow:inset 0 1px 3px var(--ds-shadow);
}
.ds-accordion-item[data-open=true] .ds-toggle-icon::after{transform:rotate(90deg) scaleX(0);opacity:0;}
.ds-accordion-material{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;}
.ds-accordion-material canvas{display:block;position:absolute;inset:0;width:100%;height:100%;}
.ds-accordion-panel{
 display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--ds-ease),opacity .25s;
 opacity:0;background:var(--ds-inset);
}
.ds-accordion-item[data-open=true] .ds-accordion-panel{grid-template-rows:1fr;opacity:1;}
.ds-accordion-inner{min-height:0;overflow:hidden;}
.ds-accordion-content{
 border-top:1px solid var(--ds-border);
 padding:16px 18px 18px;transform:translateY(-5px);
 transition:transform .30s var(--ds-ease);
}
.ds-accordion-item[data-open=true] .ds-accordion-content{transform:translateY(0);}
.ds-accordion-content p{
 color:var(--ds-muted);font-size:13px;line-height:1.67;margin:0;letter-spacing:-.008em;
}
.ds-stat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 15px;}
.ds-stat{
 position:relative;min-width:0;overflow:hidden;padding:11px 10px 12px;
 background:var(--ds-surface);border:1px solid var(--ds-border);border-radius:7px;
 box-shadow:inset 0 1px 2px var(--ds-shadow),0 1px 0 var(--ds-edge);
}
.ds-stat dt{font-size:11px;color:var(--ds-muted);margin:0 0 7px;}
.ds-stat dd{font:400 clamp(17px,3.7vw,20px)/1.15 var(--ds-mono);letter-spacing:-.085em;margin:0;color:var(--ds-ink);}
.ds-stat-track{display:block;margin-top:9px;height:3px;border-radius:2px;background:var(--ds-track);overflow:hidden;}
.ds-stat-fill{
 display:block;height:100%;width:var(--percent);border-radius:2px;background:var(--ds-fill);
 transform:scaleX(0);transform-origin:left center;transition:transform .5s var(--ds-ease);
}
.ds-accordion-item[data-open=true] .ds-stat-fill{transform:scaleX(1);}
.ds-stat:nth-child(2) .ds-stat-fill{transition-delay:45ms;}
.ds-stat:nth-child(3) .ds-stat-fill{transition-delay:90ms;}
@media(max-width:440px){
 .ds-accordion-trigger{grid-template-columns:7px minmax(0,1fr) auto 27px;gap:9px;padding:12px;min-height:64px}
 .ds-trigger-title{font-size:13px}.ds-trigger-description{font-size:10.5px}
 .ds-metric{font-size:11px}.ds-toggle-icon{width:27px;height:27px}
 .ds-accordion-content{padding:13px}.ds-stat{padding:10px 8px}.ds-stat dt{font-size:10px}
}
@media(prefers-reduced-motion:reduce){
 .ds-accordion *,.ds-accordion *::before,.ds-accordion *::after{transition:none!important;animation:none!important}
 .ds-accordion-trigger:active .ds-toggle-icon,.ds-accordion-content{transform:none!important}
}`;

export function MaterialAccordion({ className = '' }: MaterialAccordionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (() => {
     const root = rootEl;
     const items=[...root.querySelectorAll('[data-accordion-item]')];
     const triggers=items.map(item=>item.querySelector('.ds-accordion-trigger'));
     const motion=matchMedia('(prefers-reduced-motion: reduce)');
     const media=matchMedia('(prefers-color-scheme: dark)');
     const theme=document.documentElement;
     const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
     const glyphs='08X0S+1.:';
     const hash=(x,y)=>{let v=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;};
     const materials=[];
     function dark(){
      for(const el of [root,theme]){
       const t=el.getAttribute('data-theme');
       if(t==='dark'||t==='light')return t==='dark';
       if(el.classList.contains('dark'))return true;
       if(el.classList.contains('light'))return false;
      }
      return media.matches;
     }
     function createMaterial(item,trigger){
      const canvas=trigger.querySelector('canvas'),ctx=canvas?.getContext('2d');
      if(!ctx)return {paint(){},wave(){}};
      let w=0,h=0,dpr=1,raf=0,start=null;
      function paint(progress=null){
       if(!w||!h)return;
       ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
       const opened=item.dataset.open==='true',tone=dark()?220:60;
       const pitch=8,cols=Math.ceil(w/pitch),rows=Math.ceil(h/pitch);
       ctx.font='7px "DM Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
       for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const u=(x+.5)*pitch/w,v=(y+.5)*pitch/h,n=hash(x,y);
        const edge=Math.pow(Math.max(0,(u-.48)/.52),1.6);
        let light=edge*(opened?.125:.052)*(.5+n*.5);
        if(progress!==null){
         const axis=u+.22*(1-v),sweep=progress*1.48-.1;
         light+=Math.exp(-Math.pow((axis-sweep)/.11,2))*Math.sin(Math.PI*progress)*.15;
        }
        const alpha=clamp(light,0,.23);
        if(alpha>.009){
         ctx.fillStyle='rgba('+tone+','+tone+','+tone+','+(alpha*.33)+')';
         if(n>.48)ctx.fillRect(x*pitch,y*pitch,pitch-.7,pitch-.7);
         ctx.fillStyle='rgba('+tone+','+tone+','+tone+','+alpha+')';
         ctx.fillText(glyphs[Math.floor(n*glyphs.length)%glyphs.length],x*pitch+pitch*.5,y*pitch+pitch*.52);
        }
       }
      }
      function resize(){
       w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
       dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);paint();
      }
      function wave(){
       if(raf)cancelAnimationFrame(raf);raf=0;start=null;
       if(motion.matches||document.hidden){paint();return;}
       function tick(time){
        if(start===null)start=time;
        const progress=clamp((time-start)/480);
        paint(progress);
        if(document.hidden){raf=0;paint();return;}if(progress<1)raf=requestAnimationFrame(tick);else{raf=0;paint();}
       }
       raf=requestAnimationFrame(tick);
      }
      if('ResizeObserver'in window)new ResizeObserver(resize).observe(trigger);
      else window.addEventListener('resize',resize);
      motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;paint();}});
      resize();return {paint,wave};
     }
     items.forEach((item,i)=>materials.push(createMaterial(item,triggers[i])));
     function setOpen(index,open,animate=true){
      const item=items[index],trigger=triggers[index],panel=item.querySelector('.ds-accordion-panel');
      item.dataset.open=String(open);
      trigger.setAttribute('aria-expanded',String(open));
      panel.setAttribute('aria-hidden',String(!open));
      panel.inert=!open;
      if(animate&&open)materials[index].wave();else materials[index].paint();
     }
     triggers.forEach((trigger,i)=>{
      trigger.addEventListener('click',()=>{
       const open=trigger.getAttribute('aria-expanded')!=='true';
       if(open&&root.hasAttribute('data-single-open'))items.forEach((item,j)=>{if(j!==i&&item.dataset.open==='true')setOpen(j,false);});
       setOpen(i,open);
      });
      trigger.addEventListener('keydown',e=>{
       let next=null;
       if(e.key==='ArrowDown')next=(i+1)%triggers.length;
       else if(e.key==='ArrowUp')next=(i-1+triggers.length)%triggers.length;
       else if(e.key==='Home')next=0;else if(e.key==='End')next=triggers.length-1;
       if(next!==null){e.preventDefault();triggers[next].focus();}
      });
     });
     const redraw=()=>materials.forEach(material=>material.paint());
     media.addEventListener?.('change',redraw);
     document.addEventListener('visibilitychange',()=>{if(!document.hidden)redraw();});if('MutationObserver'in window){const mo=new MutationObserver(redraw);mo.observe(theme,{attributes:true,attributeFilter:['class','data-theme']});mo.observe(root,{attributes:true,attributeFilter:['class','data-theme']});}
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <main className="ds-accordion" data-accordion="material" data-single-open aria-label="Analytics metrics">
 <section className="ds-accordion-item" data-accordion-item data-open="true">
  <h3><button type="button" className="ds-accordion-trigger" id="dark-trigger-1" aria-controls="dark-panel-1" aria-expanded="true">
   <span className="ds-accordion-material" aria-hidden="true"><canvas></canvas></span>
   <span className="ds-status-dot" aria-hidden="true"></span>
   <span className="ds-trigger-text"><span className="ds-trigger-title">Traffic sources</span><span className="ds-trigger-description">Where visitors come from</span></span>
   <span className="ds-metric positive">+12.4%</span><span className="ds-toggle-icon" aria-hidden="true"></span>
  </button></h3>
  <div id="dark-panel-1" className="ds-accordion-panel" role="region" aria-labelledby="dark-trigger-1" aria-hidden="false">
   <div className="ds-accordion-inner"><div className="ds-accordion-content">
    <dl className="ds-stat-grid">
     <div className="ds-stat"><dt>Organic</dt><dd>48.2%<span className="ds-stat-track" aria-hidden="true"><span className="ds-stat-fill" style={{ "--percent": "48.2%" }}></span></span></dd></div>
     <div className="ds-stat"><dt>Referral</dt><dd>31.0%<span className="ds-stat-track" aria-hidden="true"><span className="ds-stat-fill" style={{ "--percent": "31%" }}></span></span></dd></div>
     <div className="ds-stat"><dt>Direct</dt><dd>20.8%<span className="ds-stat-track" aria-hidden="true"><span className="ds-stat-fill" style={{ "--percent": "20.8%" }}></span></span></dd></div>
    </dl>
    <p>Organic search grew 12.4% week over week, driven by improved rankings on three high-intent terms. Referral traffic is concentrated in two partner domains.</p>
   </div></div>
  </div>
 </section>
 <section className="ds-accordion-item" data-accordion-item data-open="false">
  <h3><button type="button" className="ds-accordion-trigger" id="dark-trigger-2" aria-controls="dark-panel-2" aria-expanded="false">
   <span className="ds-accordion-material" aria-hidden="true"><canvas></canvas></span>
   <span className="ds-status-dot" aria-hidden="true"></span>
   <span className="ds-trigger-text"><span className="ds-trigger-title">Active users</span><span className="ds-trigger-description">Daily and monthly active</span></span>
   <span className="ds-metric positive">+5.1%</span><span className="ds-toggle-icon" aria-hidden="true"></span>
  </button></h3>
  <div id="dark-panel-2" className="ds-accordion-panel" role="region" aria-labelledby="dark-trigger-2" aria-hidden="true" inert="">
   <div className="ds-accordion-inner"><div className="ds-accordion-content">
    <p>DAU climbed to 18,420 with a sticky factor of 0.62. Retention for the cohort that joined two weeks ago is tracking 8% above the prior 90-day baseline.</p>
   </div></div>
  </div>
 </section>
 <section className="ds-accordion-item" data-accordion-item data-open="false">
  <h3><button type="button" className="ds-accordion-trigger" id="dark-trigger-3" aria-controls="dark-panel-3" aria-expanded="false">
   <span className="ds-accordion-material" aria-hidden="true"><canvas></canvas></span>
   <span className="ds-status-dot" aria-hidden="true"></span>
   <span className="ds-trigger-text"><span className="ds-trigger-title">Churn risk</span><span className="ds-trigger-description">Accounts at risk this cycle</span></span>
   <span className="ds-metric risk">3 accounts</span><span className="ds-toggle-icon" aria-hidden="true"></span>
  </button></h3>
  <div id="dark-panel-3" className="ds-accordion-panel" role="region" aria-labelledby="dark-trigger-3" aria-hidden="true" inert="">
   <div className="ds-accordion-inner"><div className="ds-accordion-content">
    <p>Three accounts show declining usage for two consecutive weeks. A customer success play has been queued for each; expected outreach completes within 48 hours.</p>
   </div></div>
  </div>
 </section>
</main>
    </div>
  );
}

export default MaterialAccordion;
