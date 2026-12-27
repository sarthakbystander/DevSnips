/**
 * BentoGridNavbar — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material navbar with recessed search trigger, structured dropdown menu, mobile drawer, keyboard focus rings, and reduced-motion support.
 */
import { useEffect, useRef } from 'react';

export interface BentoGridNavbarProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--quiet:#a2a2a2;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--quiet:#6c6c6c;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--quiet:#6c6c6c;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4}}body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--page);color:var(--ink);-webkit-font-smoothing:antialiased}
button,input{font:inherit;color:inherit;}button{cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid var(--focus);outline-offset:2px}[hidden]{display:none!important}
.ds-navbar{position:relative;isolation:isolate;width:min(100%,930px);border:1px solid var(--border);border-radius:11px;background:linear-gradient(158deg,var(--top),var(--bottom));box-shadow:0 10px 24px -16px var(--shadow),0 2px 5px var(--shadow),inset 0 1px 0 var(--edge);}
.ds-navbar-material{position:absolute;inset:0;pointer-events:none;z-index:-1;width:100%;height:100%;border-radius:10px;}
.ds-nav-row{display:flex;align-items:center;justify-content:space-between;gap:13px;min-height:66px;padding:9px 13px;}
.ds-nav-left,.ds-nav-right{display:flex;align-items:center;gap:7px;min-width:0;}
.ds-nav-left{flex:1;}
.ds-nav-right{flex:none;}
.ds-brand{display:flex;align-items:center;gap:8px;min-width:0;flex:none;border:0;background:none;padding:0 2px;cursor:pointer;}
.ds-brand-mark{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;flex:none;width:31px;height:31px;border-radius:7px;border:1px solid var(--border);background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -2px var(--shadow);overflow:hidden;}
.ds-brand-mark canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.ds-brand-mark svg{width:18px;height:18px;color:var(--ink);filter:drop-shadow(0 1px 0 var(--shadow))}
.ds-brand-name{font-size:15px;font-weight:700;letter-spacing:-.04em;white-space:nowrap;}
.ds-divider{height:22px;width:1px;background:var(--border);margin:0 3px;flex:none;}
.ds-workspace{font:11px/1.2 var(--mono);letter-spacing:-.045em;color:var(--muted);padding:8px 9px;border:1px solid var(--border);border-radius:6px;white-space:nowrap;background:var(--well);box-shadow:inset 0 1px 2px var(--shadow);overflow:hidden;text-overflow:ellipsis;min-width:0;}
.ds-control{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;width:41px;height:44px;flex:none;border:0;background:none;color:var(--muted);border-radius:7px;transition:color .22s;}
.ds-control::before,.ds-control::after{content:"";position:absolute;inset:4px 3px;border-radius:7px;z-index:-1;transition:opacity .23s,transform .23s var(--ease);}
.ds-control::before{background:linear-gradient(158deg,var(--top),var(--bottom));border:1px solid var(--border);box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow);}
.ds-control::after{opacity:0;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));border:1px solid var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 3px 5px var(--shadow);}
.ds-control[aria-expanded=true],.ds-control.ds-account{color:var(--primary-ink);}
.ds-control[aria-expanded=true]::after,.ds-control.ds-account::after{opacity:1;}
.ds-control:active::before,.ds-control:active::after{transform:scale(.94)}
.ds-control:focus-visible{outline-offset:-1px}
.ds-control svg{width:16px;height:16px;flex:none;position:relative;z-index:2;}
.ds-control canvas{position:absolute;inset:5px 4px;width:calc(100% - 8px);height:calc(100% - 10px);pointer-events:none;border-radius:5px;z-index:0;opacity:.62;}
.ds-control[aria-expanded=true] canvas,.ds-account canvas{opacity:1;}
.ds-search{width:123px;gap:7px;justify-content:flex-start;padding:0 12px;}
.ds-search-label{font-size:12px;letter-spacing:-.02em;font-weight:700;}
.ds-shortcut{margin-left:auto;font:10px/1 var(--mono);font-weight:400;letter-spacing:-.02em;border:1px solid var(--border);padding:3px 4px;border-radius:4px;white-space:nowrap;}
.ds-search[aria-expanded=true] .ds-shortcut{border-color:color-mix(in srgb,currentColor,transparent 60%);}
.ds-unread{position:absolute;width:6px;height:6px;top:8px;right:7px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 2px var(--surface);z-index:3;}
.ds-control[aria-expanded=true] .ds-unread{background:var(--primary-ink);}
.ds-account-label{position:relative;z-index:2;font:12px/1 var(--mono);letter-spacing:-.04em;}
@media(hover:hover) and (pointer:fine){.ds-control:hover:not([aria-expanded=true]):not(.ds-account){color:var(--ink)}.ds-control:hover::before{border-color:var(--control)}}
.ds-panel{position:absolute;top:calc(100% + 8px);z-index:20;max-width:calc(100% - 16px);padding:8px;border:1px solid var(--control);border-radius:10px;background:linear-gradient(158deg,var(--top),var(--surface));box-shadow:0 12px 28px var(--shadow),inset 0 1px 0 var(--edge);animation:panel-in .22s var(--ease);transform-origin:top right;}
.ds-panel.launcher{left:13px;width:275px;transform-origin:top left}
.ds-panel.search-panel{right:13px;width:330px}
.ds-panel.notifications{right:13px;width:274px}
.ds-panel.account-panel{right:13px;width:225px}
@keyframes panel-in{from{opacity:0;transform:translateY(-4px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
.ds-panel-title{font-size:12px;font-weight:700;color:var(--muted);letter-spacing:-.02em;margin:4px 5px 9px;}
.ds-launcher-items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}
.ds-launcher-item{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:8px;min-height:81px;padding:10px;border:1px solid var(--border);border-radius:7px;background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge);font-size:12px;font-weight:700;text-align:left;letter-spacing:-.02em;}
.ds-launcher-item canvas{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:-1;border-radius:6px;}
.ds-launcher-item svg{width:20px;height:20px;color:var(--muted);}
.ds-launcher-item[aria-current=true]{border-color:var(--control);color:var(--ink);}
.ds-launcher-item[aria-current=true]::after{content:"";position:absolute;top:9px;right:9px;width:5px;height:5px;border-radius:50%;background:var(--ink);}
.ds-launcher-item:active{transform:scale(.98)}
.ds-launcher-item:hover{border-color:var(--control)}
.ds-query{display:flex;align-items:center;gap:9px;border:1px solid var(--control);border-radius:7px;background:var(--well);box-shadow:inset 0 1px 3px var(--shadow);padding:0 10px;min-height:43px;margin-bottom:6px;}
.ds-query svg{width:15px;height:15px;flex:none;color:var(--muted)}
.ds-query input{width:100%;min-width:0;border:0;outline:0!important;background:none;font-size:13px}
.ds-query:focus-within{border-color:var(--focus);}
.ds-result,.ds-account-action{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:38px;padding:0 8px;border:1px solid transparent;border-radius:6px;background:transparent;text-align:left;font-size:12px;color:var(--ink);letter-spacing:-.015em;}
.ds-result:hover,.ds-result:focus-visible,.ds-account-action:hover,.ds-account-action:focus-visible{background:var(--hover);border-color:var(--border);outline:none}
.ds-result small{font:10px/1 var(--mono);color:var(--muted)}
.ds-search-empty{font-size:12px;color:var(--muted);padding:9px 8px;margin:0;}
.ds-notice{display:flex;align-items:flex-start;gap:9px;padding:9px 8px;border:1px solid var(--border);border-radius:7px;background:var(--well);font-size:12px;line-height:1.4;}
.ds-notice i{width:6px;height:6px;flex:none;margin-top:6px;background:var(--ink);border-radius:50%;}
.ds-notice strong{display:block;letter-spacing:-.02em}
.ds-notice span{display:block;color:var(--muted);font-size:11px;margin-top:3px;}
.ds-account-info{display:flex;align-items:center;gap:9px;padding:7px 7px 12px;border-bottom:1px solid var(--border);margin-bottom:5px;}
.ds-account-avatar{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border:1px solid var(--primary-rim);border-radius:7px;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);font:12px/1 var(--mono);}
.ds-account-info strong{display:block;font-size:13px;letter-spacing:-.025em}.ds-account-info small{display:block;font:10px/1.4 var(--mono);color:var(--muted);}
.ds-sr{position:absolute;width:1px;height:1px;clip:rect(0,0,0,0);margin:-1px;overflow:hidden;white-space:nowrap;}
@media(max-width:660px){.ds-workspace,.ds-divider{display:none}.ds-nav-row{min-height:59px;padding:6px 8px;gap:5px}.ds-nav-left,.ds-nav-right{gap:4px}.ds-search{width:41px;justify-content:center;padding:0}.ds-search-label,.ds-shortcut{display:none}.ds-brand{gap:6px}.ds-brand-name{font-size:14px}.ds-brand-mark{width:28px;height:28px;}.ds-panel.launcher,.ds-panel.search-panel,.ds-panel.notifications,.ds-panel.account-panel{left:auto;right:8px;max-width:calc(100% - 16px);}}
@media(max-width:350px){body{padding:8px}.ds-nav-row{padding:5px 6px;gap:3px}.ds-nav-left,.ds-nav-right{gap:2px}.ds-control,.ds-search{width:38px}.ds-control::before,.ds-control::after{inset:5px 2px}.ds-brand-name{font-size:13px}.ds-brand-mark{width:26px;height:26px;}.ds-brand{gap:5px}.ds-panel{padding:7px;}}
@media(prefers-reduced-motion:reduce){.ds-navbar *,.ds-navbar *::before,.ds-navbar *::after{animation:none!important;transition:none!important}.ds-control:active::before,.ds-control:active::after,.ds-launcher-item:active{transform:none}}

/* Search is a compact recessed command trigger, not a crowded action button. */
.ds-search{min-width:0;}
.ds-search::before{background:linear-gradient(158deg,var(--well),var(--surface));border-color:var(--border);box-shadow:inset 0 1px 3px var(--shadow),0 1px 0 var(--edge);}
.ds-search::after{background:linear-gradient(158deg,var(--well),var(--surface));border-color:var(--control);box-shadow:inset 0 1px 3px var(--shadow),0 1px 0 var(--edge);}
.ds-search[aria-expanded=true]{color:var(--ink);}
.ds-search canvas,.ds-search[aria-expanded=true] canvas{opacity:.40;mask-image:linear-gradient(110deg,#000 0%,#000 12%,transparent 40%,transparent 72%,#000 100%);}
.ds-search-label{font-weight:400;white-space:nowrap;line-height:1.1;}
.ds-search .ds-shortcut{display:inline-flex;align-items:center;justify-content:center;flex:none;align-self:center;font:10px/1 var(--mono);padding:4px 5px;white-space:nowrap;letter-spacing:-.035em;border:1px solid var(--border);border-radius:4px;color:var(--muted);background:var(--surface);box-shadow:inset 0 1px 0 var(--edge);}
.ds-search[aria-expanded=true] .ds-shortcut{border-color:var(--border);}
@media(min-width:661px){.ds-search{width:151px;padding:0 13px;gap:8px;}.ds-search svg{width:15px;height:15px;}.ds-search .ds-shortcut{margin-left:auto;}}
@media(max-width:660px){.ds-search .ds-shortcut,.ds-search .ds-search-label{display:none;}.ds-search{padding:0;}}`;

export function BentoGridNavbar({ className = '' }: BentoGridNavbarProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,nav=rootEl.querySelector('[data-navbar]'),triggers=[...nav.querySelectorAll('[data-panel]')],panels=[...nav.querySelectorAll('.ds-panel')],routeButtons=[...nav.querySelectorAll('[data-route]')],launcher=[...nav.querySelectorAll('.ds-launcher-item')],query=nav.querySelector('#workspace-query'),results=[...nav.querySelectorAll('.ds-result')],empty=nav.querySelector('.ds-search-empty'),status=nav.querySelector('#nav-status'),shortcut=nav.querySelector('.ds-shortcut');
     const motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     let open=null,anchor=null,route='Dashboard',unread=true;
     const mac=/Mac|iPhone|iPad/.test(navigator.platform||'');shortcut.textContent=mac?'⌘K':'Ctrl K';
     function filter(){const needle=query.value.trim().toLowerCase();let n=0;for(const result of results){result.hidden=!result.dataset.route.toLowerCase().includes(needle);if(!result.hidden)n++;}empty.hidden=n>0;}
     function close(restore=false){if(!open)return;const previous=anchor;open.hidden=true;anchor.setAttribute('aria-expanded','false');open=null;anchor=null;if(restore&&previous.isConnected)previous.focus();redraw();}
     function show(button){
      if(anchor===button){close(true);return;}
      close();const panel=nav.querySelector('#'+button.getAttribute('aria-controls'));if(!panel)return;open=panel;anchor=button;panel.hidden=false;button.setAttribute('aria-expanded','true');
      if(button.dataset.panel==='search-panel'){query.value='';filter();query.focus();}
      else if(button.dataset.panel==='notifications'&&unread){unread=false;button.querySelector('.ds-unread').hidden=true;button.setAttribute('aria-label','Notifications');}
      else panel.querySelector('button')?.focus();
      redraw();pulse(button.querySelector('canvas'));
     }
     function navigate(name){
      route=name;launcher.forEach(b=>{if(b.dataset.route===name)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});status.textContent=name+' selected';close(true);
      nav.dispatchEvent(new CustomEvent('workspacenavigate',{detail:{section:route},bubbles:true}));
     }
     triggers.forEach(b=>b.addEventListener('click',()=>show(b)));
     routeButtons.forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.route)));
     query.addEventListener('input',filter);
     query.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();results.find(b=>!b.hidden)?.focus();}else if(e.key==='Enter'){e.preventDefault();const first=results.find(b=>!b.hidden);if(first)navigate(first.dataset.route);}});
     document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.preventDefault();close(true);}else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();const b=triggers.find(x=>x.dataset.panel==='search-panel');if(anchor!==b)show(b);else query.focus();}});
     document.addEventListener('pointerdown',e=>{if(open&&!open.contains(e.target)&&!anchor.contains(e.target))close();});
     nav.addEventListener('focusout',e=>{if(open&&e.relatedTarget&&!open.contains(e.relatedTarget)&&e.relatedTarget!==anchor)close();});
     // ASCII material remains local to compact control surfaces.
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const canvases=[...nav.querySelectorAll('canvas')],cache=new WeakMap(),active=new Map();let raf=0;
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),parent=canvas.parentElement,header=canvas.classList.contains('ds-navbar-material'),chosen=parent.classList.contains('ds-account')||!parent.classList.contains('ds-search')&&parent.getAttribute('aria-expanded')==='true',pitch=header?6.8:5.6;let rec=cache.get(canvas);
      if(!rec||rec.w!==w||rec.h!==h||rec.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      const tone=chosen?(dark()?48:230):(dark()?230:55),front=-.18+p*1.6,travel=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(header?'5.8px':'5.5px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of rec.cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.08*Math.sin(u*9)))/.27,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*travel;const mask=header?Math.pow(u,2.2):.23+.77*Math.pow(Math.abs(v-.5)*2,1.2);const a=(.02+(header?.18:.38)*curve+.35*wave)*mask*(.4+.6*q.n);if(q.n>.65&&a>.17){ctx.fillStyle=rgba(tone,a*.17);ctx.fillRect(q.x-2,q.y-2,4,4);}ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);}
     }
     function redraw(){for(const c of canvases)draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(!nav.isConnected||document.hidden||motion.matches){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/450);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
     if('ResizeObserver'in window)new ResizeObserver(redraw).observe(nav);else window.addEventListener('resize',redraw);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
     system.addEventListener?.('change',redraw);
     motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}});
     document.addEventListener('visibilitychange',()=>{if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();});
     redraw();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <header className="ds-navbar w-full" data-navbar="bento-grid">
 <canvas className="ds-navbar-material" aria-hidden="true"></canvas>
 <nav className="ds-nav-row flex items-center justify-between" aria-label="Workspace">
  <div className="ds-nav-left flex items-center">
   <button type="button" className="ds-brand" data-route="Dashboard" aria-label="Flowbase dashboard"><span className="ds-brand-mark"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 2 19h20L12 2z" fill="currentColor" /></svg></span><span className="ds-brand-name">Flowbase</span></button>
   <button type="button" className="ds-control" data-panel="launcher" aria-label="Workspace navigation" aria-controls="workspace-launcher" aria-expanded="false"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" /></svg></button>
   <span className="ds-divider" aria-hidden="true"></span><span className="ds-workspace">Acme Workspace</span>
  </div>
  <div className="ds-nav-right flex items-center">
   <button type="button" className="ds-control ds-search" data-panel="search-panel" aria-label="Search workspace" aria-controls="workspace-search" aria-expanded="false"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><span className="ds-search-label">Search</span><kbd className="ds-shortcut">⌘K</kbd></button>
   <button type="button" className="ds-control" data-panel="notifications" aria-label="Notifications, one unread" aria-controls="workspace-notifications" aria-expanded="false"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg><span className="ds-unread" aria-hidden="true"></span></button>
   <button type="button" className="ds-control ds-account" data-panel="account-panel" aria-label="Account JD" aria-controls="workspace-account" aria-expanded="false"><canvas aria-hidden="true"></canvas><span className="ds-account-label">JD</span></button>
  </div>
 </nav>
 <section className="ds-panel launcher" id="workspace-launcher" aria-label="Workspace navigation" hidden>
  <h2 className="ds-panel-title">Acme Workspace</h2><div className="ds-launcher-items">
   <button type="button" className="ds-launcher-item" data-route="Dashboard" aria-current="true"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /></svg>Dashboard</button>
   <button type="button" className="ds-launcher-item" data-route="Projects"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8M8 13h8M8 17h5" /></svg>Projects</button>
   <button type="button" className="ds-launcher-item" data-route="Files"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 7h7l2 2h9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 7V5a2 2 0 0 1 2-2h5l2 2h7v4" /></svg>Files</button>
   <button type="button" className="ds-launcher-item" data-route="Settings"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="2" fill="var(--well)" /><circle cx="16" cy="12" r="2" fill="var(--well)" /><circle cx="10" cy="18" r="2" fill="var(--well)" /></svg>Settings</button>
  </div>
 </section>
 <section className="ds-panel search-panel" id="workspace-search" aria-label="Search workspace" hidden>
  <label className="ds-query"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><input type="search" id="workspace-query" placeholder="Search workspace..." aria-label="Search destinations" autoComplete="off" /></label>
  <div id="workspace-results"><button type="button" className="ds-result" data-route="Dashboard">Dashboard<small>↵</small></button><button type="button" className="ds-result" data-route="Projects">Projects<small>↵</small></button><button type="button" className="ds-result" data-route="Files">Files<small>↵</small></button><button type="button" className="ds-result" data-route="Settings">Settings<small>↵</small></button></div>
  <p className="ds-search-empty" hidden>No matching destinations.</p>
 </section>
 <section className="ds-panel notifications" id="workspace-notifications" aria-label="Notifications" hidden><h2 className="ds-panel-title">Notifications</h2><div className="ds-notice"><i aria-hidden="true"></i><div><strong>Welcome to Acme Workspace</strong><span>Your workspace is ready.</span></div></div></section>
 <section className="ds-panel account-panel" id="workspace-account" aria-label="Account" hidden><div className="ds-account-info"><span className="ds-account-avatar" aria-hidden="true">JD</span><div><strong>Account JD</strong><small>Acme Workspace</small></div></div><button type="button" className="ds-account-action" data-route="Settings">Workspace settings</button></section>
 <span className="ds-sr" role="status" aria-live="polite" id="nav-status">Dashboard selected</span>
</header>
    </div>
  );
}

export default BentoGridNavbar;
