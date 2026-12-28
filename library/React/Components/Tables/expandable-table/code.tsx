/**
 * ExpandableTable — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material expandable row table with animated detail drawers, aria-expanded triggers, DM Mono tabular metrics, and semantic status indicators.
 */
import { useEffect, useRef } from 'react';

export interface ExpandableTableProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2b2b2b;--bottom:#222;--well:#1d1d1d;--hover:#2c2c2c;--border:#3c3c3c;--control:#707070;--edge:#ffffff12;--shadow:#00000055;--ink:#ededed;--muted:#b0b0b0;--quiet:#a0a0a0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--track:#424242;--growth-top:#d5e9ac;--growth-bottom:#91b56b;--status:#b9d894;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#f6f6f6;--border:#d5d5d5;--control:#8a8a8a;--edge:#ffffffc0;--shadow:#0000001c;--ink:#242424;--muted:#5e5e5e;--quiet:#6a6a6a;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--track:#d4d4d4;--growth-top:#85a956;--growth-bottom:#658b43;--status:#577839}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#f6f6f6;--border:#d5d5d5;--control:#8a8a8a;--edge:#ffffffc0;--shadow:#0000001c;--ink:#242424;--muted:#5e5e5e;--quiet:#6a6a6a;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--track:#d4d4d4;--growth-top:#85a956;--growth-bottom:#658b43;--status:#577839}}body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--page);color:var(--ink);-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}[hidden]{display:none!important}
.ds-shell{width:min(100%,845px);min-width:0;border:1px solid var(--border);border-radius:12px;background:var(--surface);overflow:hidden;box-shadow:0 18px 34px -25px var(--shadow),0 2px 6px var(--shadow),inset 0 1px 0 var(--edge);}
.ds-table{width:100%;border-collapse:collapse;table-layout:auto;text-align:left}
.ds-table thead{background:linear-gradient(158deg,var(--top),var(--bottom));border-bottom:1px solid var(--border)}
.ds-table th{font:11px/1.3 var(--mono);font-weight:400;color:var(--muted);letter-spacing:-.035em;white-space:nowrap;text-align:left;padding:13px 12px}
.ds-table th:first-child{width:53px;padding:0}
.ds-table th:last-child{padding-right:18px}
.ds-summary td{border-bottom:1px solid var(--border);padding:9px 12px;font-size:12px;color:var(--muted);white-space:nowrap;vertical-align:middle;transition:background-color .24s}
.ds-summary .ds-expand-cell{width:53px;padding:0 2px 0 7px;}
.ds-summary td:last-child{padding-right:18px;}
.ds-summary.is-open td{background:var(--hover);}
.ds-summary.is-open td:first-child{box-shadow:inset 2px 0 0 var(--ink)}
.ds-summary:last-of-type td{border-bottom:0}
@media(hover:hover) and (pointer:fine){.ds-summary:hover td{background:var(--hover)}}
.ds-expand{position:relative;isolation:isolate;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:var(--muted);}
.ds-expand::before,.ds-expand::after{content:"";position:absolute;inset:auto;left:50%;top:50%;width:25px;height:25px;transform:translate(-50%,-50%);border-radius:5px;z-index:-1;transition:opacity .24s,transform .24s var(--ease);}
.ds-expand::before{border:1px solid var(--border);background:linear-gradient(158deg,var(--top),var(--bottom));box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow)}
.ds-expand::after{opacity:0;border:1px solid var(--primary-rim);border-top-color:var(--primary-edge);background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));box-shadow:0 1px 0 var(--primary-rim),0 2px 4px var(--shadow);}
.ds-expand[aria-expanded=true]{color:var(--primary-ink)}
.ds-expand[aria-expanded=true]::after{opacity:1}
.ds-chevron{display:block;width:7px;height:7px;border-right:1.5px solid currentColor;border-top:1.5px solid currentColor;transform:translateX(-1.5px) rotate(45deg);transition:transform .3s var(--ease);}
.ds-expand[aria-expanded=true] .ds-chevron{transform:translateY(-1.5px) rotate(135deg);}
.ds-expand:active::before,.ds-expand:active::after{transform:translate(-50%,-50%) scale(.92)}
.ds-expand:focus-visible{outline:none}.ds-expand:focus-visible::before{outline:2px solid var(--focus);outline-offset:3px;}
.ds-project{display:flex;align-items:center;gap:10px;min-width:0;}
.ds-project-art{width:38px;height:38px;flex:none;position:relative;overflow:hidden;isolation:isolate;border:1px solid var(--border);border-radius:7px;background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -2px var(--shadow)}
.ds-project-art canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ds-project-name{display:flex;flex-direction:column;gap:3px;min-width:0}
.ds-project-name strong{font-size:13px;line-height:1.25;color:var(--ink);font-weight:700;letter-spacing:-.025em;white-space:normal;overflow-wrap:anywhere}
.ds-project-name small{font:11px/1.3 var(--mono);color:var(--quiet);letter-spacing:-.03em;}
.ds-lead{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--ink)}
.ds-avatar{position:relative;display:flex;align-items:center;justify-content:center;width:29px;height:29px;flex:none;border-radius:50%;border:1px solid var(--border);overflow:hidden;background:linear-gradient(158deg,var(--top),var(--well));color:var(--ink);font:10px/1 var(--mono);}
.ds-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1)}
.ds-progress{display:flex;align-items:center;gap:8px;min-width:0;}
.ds-progress-track{position:relative;width:clamp(60px,10vw,95px);height:5px;flex:none;overflow:hidden;border-radius:3px;background:var(--track);box-shadow:inset 0 1px 2px #00000019}
.ds-progress-track>span{display:block;width:var(--progress);height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--growth-bottom),var(--growth-top));}
.ds-progress-number{font:12px/1.2 var(--mono);color:var(--ink);letter-spacing:-.035em;}
.ds-status{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-size:12px;white-space:nowrap;}
.ds-status i{display:block;width:6px;height:6px;border-radius:50%;background:var(--muted);}
.ds-status.on-track i{background:var(--status);box-shadow:0 0 0 2px color-mix(in srgb,var(--status),transparent 85%)}
.ds-detail-row .ds-detail-cell{padding:0;border:0;border-bottom:1px solid var(--border);background:var(--well);}
.ds-detail-wrap{height:auto;overflow:hidden;}
.ds-detail-content{position:relative;isolation:isolate;display:flex;flex-wrap:wrap;align-items:flex-start;gap:17px 25px;padding:17px 19px 18px 23px;overflow:hidden;}
.ds-detail-content::before{content:"";position:absolute;left:9px;top:13px;bottom:13px;width:2px;border-radius:2px;background:var(--control);}
.ds-detail-ink{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;}
.ds-team{flex:0 0 125px;min-width:0}
.ds-team h2,.ds-detail-values dt{font-size:11px;font-weight:400;color:var(--muted);margin:0 0 8px;line-height:1.3;letter-spacing:-.01em}
.ds-team-avatars{display:flex;align-items:center;padding-left:0;min-height:29px;}
.ds-team-avatars .ds-avatar{margin-left:-5px;box-shadow:0 0 0 2px var(--well);}
.ds-team-avatars .ds-avatar:first-child{margin-left:0}
.ds-detail-values{display:flex;flex:1;flex-wrap:wrap;gap:16px 25px;margin:0;min-width:0;}
.ds-detail-values>div{flex:1 1 112px;min-width:0}
.ds-detail-values dd{font:12px/1.4 var(--mono);color:var(--ink);letter-spacing:-.035em;margin:0;white-space:normal;overflow-wrap:anywhere;}
.ds-detail-values>div:last-child dd{font-weight:400;}
/* Compact, full-width mobile summaries. Explicit table roles preserve structure
   when the visual table is reflowed, so the content never needs horizontal scroll. */
@media(max-width:660px){
 .ds-table,.ds-table tbody{display:block;width:100%}
 .ds-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;}
 .ds-summary{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;padding:9px 13px 12px;border-bottom:1px solid var(--border);}
 .ds-summary.is-open{background:var(--hover);box-shadow:inset 2px 0 0 var(--ink)}
 .ds-summary td,.ds-summary td:last-child,.ds-summary .ds-expand-cell{border:0;padding:0!important;background:transparent!important;box-shadow:none!important;width:auto;}
 .ds-summary .ds-project-cell{order:0;flex:1 1 calc(100% - 54px);min-width:0;}
 .ds-summary .ds-expand-cell{order:1;flex:0 0 44px;}
 .ds-summary .ds-lead-cell{order:2;flex:0 1 auto;min-width:0;}
 .ds-summary .ds-progress-cell{order:3;flex:1 1 auto;min-width:75px;}
 .ds-summary .ds-status-cell{order:4;flex:0 0 auto;}
 .ds-project-art{width:35px;height:35px;}
 .ds-lead{gap:5px;font-size:11px}.ds-lead .ds-avatar{width:22px;height:22px;}
 .ds-progress{gap:5px;justify-content:center;}.ds-progress-track{width:49px;}.ds-progress-number{font-size:11px;}
 .ds-status{font-size:11px;gap:5px;}
 .ds-detail-row,.ds-detail-row .ds-detail-cell{display:block;width:100%;}
 .ds-detail-content{padding:15px 14px 16px 21px;gap:15px;}
 .ds-team{flex:1 1 100%;}
 .ds-detail-values{flex:1 1 100%;gap:13px 14px}
 .ds-detail-values>div{flex:1 1 90px;}
 .ds-detail-values dd{font-size:11px;}
 .ds-detail-content::before{left:8px;}
}
@media(max-width:350px){body{padding:9px}.ds-summary{padding-left:9px;padding-right:9px;gap:5px 7px}.ds-progress-track{width:37px}.ds-project-name strong{font-size:12px}.ds-detail-values>div{flex:1 1 90px;}.ds-detail-values{gap:13px 10px;}}
@media(prefers-reduced-motion:reduce){.ds-shell *,.ds-shell *::before,.ds-shell *::after{transition:none!important;animation:none!important}.ds-expand:active::before,.ds-expand:active::after{transform:translate(-50%,-50%)}}`;

export function ExpandableTable({ className = '' }: ExpandableTableProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,shell=rootEl.querySelector('[data-expandable-table]'),motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     const summaries=[...shell.querySelectorAll('.ds-summary')];
     const states=summaries.map(row=>({row,button:row.querySelector('.ds-expand'),detail:row.nextElementSibling,panel:row.nextElementSibling.querySelector('.ds-detail-wrap'),inner:row.nextElementSibling.querySelector('.ds-detail-content'),open:false,animation:null,version:0}));
     function finish(s,version){if(version!==s.version)return;s.animation=null;s.panel.style.height=s.open?'auto':'0px';s.panel.style.opacity=s.open?'1':'0';s.detail.hidden=!s.open;}
     function toggle(s){
      s.open=!s.open;const version=++s.version;s.button.setAttribute('aria-expanded',String(s.open));s.button.setAttribute('aria-label',(s.open?'Collapse ':'Expand ')+s.row.querySelector('.ds-project-name strong').textContent);
      s.row.classList.toggle('is-open',s.open);
      const current=s.detail.hidden?0:s.panel.getBoundingClientRect().height;
      let currentOpacity=s.detail.hidden?0:Number(getComputedStyle(s.panel).opacity);
      if(s.animation){s.animation.cancel();s.animation=null;}
      if(s.open)s.detail.hidden=false;
      const end=s.open?s.inner.scrollHeight:0;
      s.detail.setAttribute('aria-hidden',String(!s.open));
      if(motion.matches||!s.panel.animate){finish(s,version);redraw();return;}
      s.panel.style.height=current+'px';s.panel.style.opacity=String(currentOpacity);
      // Start at the actual rendered height and opacity, even when the last expansion is interrupted.
      const distance=Math.abs(end-current),full=Math.max(end,current,1);
      const duration=Math.round(190+140*Math.min(1,distance/full));
      const a=s.panel.animate([{height:current+'px',opacity:currentOpacity},{height:end+'px',opacity:s.open?1:0}],{duration,easing:'cubic-bezier(.22,.8,.28,1)',fill:'both'});
      s.animation=a;a.onfinish=()=>{if(version!==s.version)return;finish(s,version);a.cancel();redraw();};
      if(s.open)pulse(s.inner.querySelector('canvas'));
      redraw();
     }
     states.forEach(s=>{s.button.addEventListener('click',()=>toggle(s));s.row.addEventListener('click',e=>{if(!e.target.closest('button')&&!window.getSelection()?.toString())toggle(s);});});
     shell.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>img.hidden=true);if(img.complete&&!img.naturalWidth)img.hidden=true;});
     // ASCII carbon texture: monitor / phone silhouettes and a tapered reveal in detail panels.
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const canvases=[...shell.querySelectorAll('canvas')],cache=new WeakMap();let raf=0,active=new Map();
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),kind=canvas.dataset.kind,old=cache.get(canvas),pitch=kind?4.45:6.3;
      let rec=old;if(!old||old.w!==w||old.h!==h||old.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(kind?'4.6px':'5.9px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';const tone=dark()?230:50;
      const travel=Math.sin(p*Math.PI),front=-.2+p*1.6;
      for(const q of rec.cells){const u=q.x/w,v=q.y/h;let a;
       if(kind==='web'){const surface=u>.12&&u<.88&&v>.18&&v<.63,stand=u>.40&&u<.60&&v>.63&&v<.77,base=u>.28&&u<.72&&v>.76&&v<.86;a=(surface||stand||base)?(.38+.44*q.n):0;}
       else if(kind==='app'){const surface=u>.30&&u<.70&&v>.10&&v<.89;a=surface?(.35+.45*q.n):0;if(v>.73&&v<.83&&u>.43&&u<.58)a*=.3;}
       else{const curve=Math.exp(-Math.pow((v-(.94-.63*u+.08*Math.sin(u*10)))/.26,2));const wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.18,2))*travel;a=(.025+.32*curve+.36*wave)*Math.pow(u,2.2)*(.34+.66*q.n);}
       if(a>.18&&q.n>.62){ctx.fillStyle=rgba(tone,a*.15);ctx.fillRect(q.x-1.8,q.y-1.8,3.6,3.6);}
       if(a>.015){ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);}
      }
     }
     function redraw(){for(const c of canvases)draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!shell.isConnected){active.clear();raf=0;redraw();return;}for(const [canvas,r] of active){if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/530);draw(canvas,r.p);if(r.p>=1)active.delete(canvas);}raf=active.size?requestAnimationFrame(tick):0;}
     if('ResizeObserver'in window){const sizes=new WeakMap();const observer=new ResizeObserver(entries=>{let changed=false;for(const entry of entries){const w=entry.contentRect.width,h=entry.target===shell?0:entry.contentRect.height;const before=sizes.get(entry.target);if(!before||before.w!==w||before.h!==h){sizes.set(entry.target,{w,h});changed=true;}}if(changed)redraw();});observer.observe(shell);states.forEach(s=>observer.observe(s.inner));}else window.addEventListener('resize',redraw);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['data-theme','class']});
     system.addEventListener?.('change',redraw);
     motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();for(const s of states)if(s.animation){s.animation.cancel();finish(s,s.version);}redraw();}});
     document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();for(const s of states)if(s.animation){s.animation.cancel();finish(s,s.version);}}redraw();});
     redraw();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-shell w-full" data-expandable-table aria-label="Expandable project table">
<table className="ds-table w-full" role="table" aria-label="Projects">
 <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader" aria-label="Expand"></th><th scope="col" role="columnheader">Project</th><th scope="col" role="columnheader">Team Lead</th><th scope="col" role="columnheader">Progress</th><th scope="col" role="columnheader">Status</th></tr></thead>
 <tbody role="rowgroup"><tr className="ds-summary" role="row" data-project="web">
 <td className="ds-expand-cell" role="cell"><button className="ds-expand" type="button" aria-expanded="false" aria-controls="details-web" aria-label="Expand Website Redesign"><span className="ds-chevron" aria-hidden="true"></span></button></td>
 <td className="ds-project-cell" role="cell"><div className="ds-project"><span className="ds-project-art" aria-hidden="true"><canvas data-kind="web"></canvas></span><span className="ds-project-name"><strong>Website Redesign</strong><small>12 tasks</small></span></div></td>
 <td className="ds-lead-cell" role="cell"><div className="ds-lead"><span className="ds-avatar" role="img" aria-label="Sarah"><span aria-hidden="true">S</span><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span>Sarah</span></div></td>
 <td className="ds-progress-cell" role="cell"><div className="ds-progress"><span className="ds-progress-track" aria-hidden="true"><span style={{ "--progress": "72%" }}></span></span><span className="ds-progress-number">72%</span></div></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status "><i aria-hidden="true"></i>In Progress</span></td>
</tr>
<tr className="ds-detail-row" role="row" id="details-web" hidden>
 <td colSpan="5" role="cell" className="ds-detail-cell"><div className="ds-detail-wrap"><div className="ds-detail-content">
  <canvas className="ds-detail-ink" aria-hidden="true"></canvas>
  <div className="ds-team"><h2>Team members</h2><div className="ds-team-avatars"><span className="ds-avatar" role="img" aria-label="Sarah"><span aria-hidden="true">S</span><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span className="ds-avatar" role="img" aria-label="Team member 2"><span aria-hidden="true">2</span><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span className="ds-avatar" role="img" aria-label="Team member 3"><span aria-hidden="true">3</span><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span className="ds-avatar" role="img" aria-label="Team member 4"><span aria-hidden="true">4</span><img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span></div></div>
  <dl className="ds-detail-values"><div><dt>Start date</dt><dd>Jan 15, 2026</dd></div><div><dt>End date</dt><dd>Apr 30, 2026</dd></div><div><dt>Budget</dt><dd>$45,000</dd></div></dl>
 </div></div></td>
</tr><tr className="ds-summary" role="row" data-project="app">
 <td className="ds-expand-cell" role="cell"><button className="ds-expand" type="button" aria-expanded="false" aria-controls="details-app" aria-label="Expand Mobile App v2.0"><span className="ds-chevron" aria-hidden="true"></span></button></td>
 <td className="ds-project-cell" role="cell"><div className="ds-project"><span className="ds-project-art" aria-hidden="true"><canvas data-kind="app"></canvas></span><span className="ds-project-name"><strong>Mobile App v2.0</strong><small>24 tasks</small></span></div></td>
 <td className="ds-lead-cell" role="cell"><div className="ds-lead"><span className="ds-avatar" role="img" aria-label="James"><span aria-hidden="true">J</span><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span>James</span></div></td>
 <td className="ds-progress-cell" role="cell"><div className="ds-progress"><span className="ds-progress-track" aria-hidden="true"><span style={{ "--progress": "45%" }}></span></span><span className="ds-progress-number">45%</span></div></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status on-track"><i aria-hidden="true"></i>On Track</span></td>
</tr>
<tr className="ds-detail-row" role="row" id="details-app" hidden>
 <td colSpan="5" role="cell" className="ds-detail-cell"><div className="ds-detail-wrap"><div className="ds-detail-content">
  <canvas className="ds-detail-ink" aria-hidden="true"></canvas>
  <div className="ds-team"><h2>Team members</h2><div className="ds-team-avatars"><span className="ds-avatar" role="img" aria-label="James"><span aria-hidden="true">J</span><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span className="ds-avatar" role="img" aria-label="Team member 2"><span aria-hidden="true">2</span><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span><span className="ds-avatar" role="img" aria-label="Team member 3"><span aria-hidden="true">3</span><img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop" alt="" width="30" height="30" loading="lazy" /></span></div></div>
  <dl className="ds-detail-values"><div><dt>Start date</dt><dd>Feb 1, 2026</dd></div><div><dt>End date</dt><dd>Jun 15, 2026</dd></div><div><dt>Budget</dt><dd>$120,000</dd></div></dl>
 </div></div></td>
</tr></tbody>
</table>
</section>
    </div>
  );
}

export default ExpandableTable;
