/**
 * Breadcrumb — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material breadcrumb navigation with semantic nav/ol structure, aria-current page marker, DM Mono separators, and responsive overflow handling.
 */
import { useEffect, useRef } from 'react';

export interface BreadcrumbProps {
  className?: string;
}

const COMPONENT_CSS = `:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--primary-inset:#ffffff90;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:var(--page);color:var(--ink);padding:16px;font-family:"Space Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,a{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid var(--focus);outline-offset:2px}[hidden]{display:none!important}
.ds-breadcrumb{width:min(100%,540px);display:flex;justify-content:center;position:relative}
.ds-trail{position:relative;isolation:isolate;display:flex;align-items:center;list-style:none;gap:3px;margin:0;padding:5px;max-width:100%;border:1px solid var(--border);border-radius:10px;background:linear-gradient(160deg,var(--top),var(--bottom));box-shadow:inset 0 1px 0 var(--edge),0 2px 4px var(--shadow),0 9px 18px -14px var(--shadow)}
.ds-background{position:absolute;inset:0;z-index:-1;pointer-events:none;list-style:none;border-radius:inherit}
.ds-material{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:inherit;pointer-events:none;z-index:-1}
.ds-segment{display:flex;align-items:center;min-width:0;flex:none}
.ds-segment.ds-current-item{flex:0 1 auto;min-width:0}
.ds-link,.ds-current,.ds-overflow-button{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 9px;border:1px solid transparent;border-radius:7px;white-space:nowrap;color:var(--muted);text-decoration:none;font-size:13px;letter-spacing:-.025em;line-height:1.25;transition:border-color .24s,background-color .24s,color .24s,transform .24s var(--ease);font-weight:500}
.ds-link svg,.ds-current svg{width:16px;height:16px;flex:none;stroke-width:1.5}
.ds-link:active,.ds-overflow-button:active{transform:scale(.96)}
.ds-link.ds-home{padding:0 8px}
.ds-home-icon{color:var(--muted)}
.ds-separator{display:grid;place-items:center;flex:none;width:10px;color:var(--muted);opacity:.7}
.ds-separator svg{width:10px;height:17px;stroke-width:1.35}
.ds-current{min-width:0;max-width:100%;font-weight:700;color:var(--ink);padding:0 11px;border-color:var(--border);border-top-color:var(--control);background:linear-gradient(151deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow);overflow:hidden}
.ds-current::after{content:"";position:absolute;inset:2px;border:1px solid var(--edge);border-radius:5px;pointer-events:none;z-index:-1}
.ds-current:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.ds-current span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.ds-overflow{position:relative;z-index:5}
.ds-overflow-button{width:44px;padding:0;background:linear-gradient(158deg,var(--top),var(--well));border-color:var(--border);box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow)}
.ds-overflow-button svg{width:17px;height:17px}
.ds-overflow-button[aria-expanded=true]{border-color:var(--control);color:var(--ink);box-shadow:inset 0 2px 4px var(--shadow)}
.ds-menu{position:absolute;top:calc(100% + 10px);left:0;z-index:20;width:182px;padding:5px;border:1px solid var(--control);border-radius:9px;background:linear-gradient(158deg,var(--top),var(--surface));box-shadow:inset 0 1px 0 var(--edge),0 12px 24px -8px var(--shadow);animation:ds-menu-in .18s var(--ease) both}
.ds-menu[data-placement=above]{top:auto;bottom:calc(100% + 10px)}
@keyframes ds-menu-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
.ds-menu a{display:flex;align-items:center;gap:9px;min-height:44px;padding:0 9px;color:var(--ink);text-decoration:none;border:1px solid transparent;border-radius:6px;font-size:13px;font-weight:500}
.ds-menu a svg{width:16px;height:16px;stroke-width:1.5;color:var(--muted);flex:none}
.ds-menu a:focus-visible{outline:none;border-color:var(--control);background:var(--well)}
.ds-trail[data-compact=true]{gap:2px}
.ds-trail[data-compact=true] .ds-home .ds-home-label{display:none}
.ds-trail[data-compact=true] .ds-link.ds-home{width:44px;padding:0}
.ds-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;clip:rect(0,0,0,0);overflow:hidden;white-space:nowrap}
@media(hover:hover) and (pointer:fine){.ds-link:hover{border-color:var(--border);background:var(--well);color:var(--ink)}.ds-overflow-button:hover{border-color:var(--control);color:var(--ink)}.ds-menu a:hover{border-color:var(--border);background:var(--well)}}
@media(max-width:400px){body{padding:12px}.ds-trail{gap:2px;padding:4px}.ds-link,.ds-current{font-size:12px;padding:0 7px}.ds-current svg{width:15px;height:15px}.ds-separator{width:8px}.ds-separator svg{width:8px}}
@media(max-width:300px){.ds-current svg{display:none}.ds-trail{gap:1px}.ds-menu{width:154px}}
@media(prefers-reduced-motion:reduce){.ds-breadcrumb *,.ds-breadcrumb *::before,.ds-breadcrumb *::after{animation:none!important;transition:none!important}.ds-link:active,.ds-overflow-button:active{transform:none}}`;

export function Breadcrumb({ className = '' }: BreadcrumbProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const nav=rootEl.querySelector('[data-breadcrumb]'),trail=nav.querySelector('.ds-trail'),status=nav.querySelector('[role=status]'),root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     const path=[
     {name:'Home',route:'home',icon:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 21v-7h6v7"/>'},
     {name:'Products',route:'products',icon:'<path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>'},
     {name:'Electronics',route:'electronics',icon:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3M10 10h4v4h-4z"/>'},
     {name:'Smartphones',route:'smartphones',icon:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17.5h2M11 6h2"/>'}
     ];
     const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path[i].icon+'</svg>';
     let depth=3,compactMode=-1,menu=null,overflowButton=null;
     const canvas=()=>{const c=document.createElement('canvas');c.className='ds-material';c.setAttribute('aria-hidden','true');return c;};
     function separator(){const li=document.createElement('li');li.className='ds-separator';li.setAttribute('aria-hidden','true');li.innerHTML='<svg viewBox="0 0 10 17" fill="none" stroke="currentColor" stroke-linecap="round"><path d="m3 3 4 5.5L3 14"/></svg>';trail.append(li);}
     function link(i,inMenu=false){
      const a=document.createElement('a');a.href='#'+path[i].route;a.dataset.route=path[i].route;a.className=inMenu?'ds-menu-link':'ds-link'+(i===0?' ds-home':'');a.innerHTML=(i===0||inMenu?icon(i):'')+'<span'+(i===0&&!inMenu?' class="ds-home-label"':'')+'>'+path[i].name+'</span>';a.setAttribute('aria-label',path[i].name);
      a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||(e.button!==undefined&&e.button!==0))return;e.preventDefault();go(i);});return a;
     }
     function go(i){
      if(i===depth)return;try{history.pushState(null,'','#'+path[i].route);}catch{location.hash=path[i].route;}depth=i;render(true);status.textContent=path[i].name+' selected';nav.dispatchEvent(new CustomEvent('breadcrumbnavigate',{detail:{route:path[i].route,path:path.slice(0,i+1).map(p=>p.name)},bubbles:true}));nav.querySelector('[aria-current=page]')?.focus({preventScroll:true});
     }
     function setMenu(open,restore=false){
      if(!menu||!overflowButton)return;menu.hidden=!open;overflowButton.setAttribute('aria-expanded',String(open));
      if(open){const r=overflowButton.getBoundingClientRect();menu.dataset.placement=window.innerHeight-r.bottom<menu.offsetHeight+15&&r.top>menu.offsetHeight+15?'above':'below';menu.querySelector('a')?.focus();}
      else if(restore)overflowButton.focus();
     }
     function overflow(hiddenIndices){
      const li=document.createElement('li');li.className='ds-segment ds-overflow';overflowButton=document.createElement('button');overflowButton.className='ds-overflow-button';overflowButton.type='button';overflowButton.setAttribute('aria-label','Show parent pages');overflowButton.setAttribute('aria-expanded','false');overflowButton.setAttribute('aria-controls','breadcrumb-parents');overflowButton.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>';menu=document.createElement('div');menu.id='breadcrumb-parents';menu.className='ds-menu';menu.hidden=true;hiddenIndices.forEach(i=>menu.append(link(i,true)));li.append(overflowButton,menu);overflowButton.addEventListener('click',()=>setMenu(menu.hidden,!menu.hidden));menu.addEventListener('keydown',e=>{const items=[...menu.querySelectorAll('a')];if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;e.preventDefault();const i=items.indexOf(document.activeElement),j=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[j].focus();});trail.append(li);
     }
     function calcMode(){const w=nav.clientWidth;return w<340?2:w<455?1:0;}
     function render(animate=false){
      const mode=calcMode();compactMode=mode;trail.dataset.compact=String(mode>0);trail.replaceChildren();menu=overflowButton=null;const background=document.createElement('li');background.className='ds-background';background.setAttribute('aria-hidden','true');background.append(canvas());trail.append(background);
      const hasOverflow=depth>=2&&mode>0,hiddenIndices=[];
      if(hasOverflow){for(let i=1;i<depth;i++){if(mode===2||i<depth-1)hiddenIndices.push(i);}}
      let first=true;
      for(let i=0;i<=depth;i++){
       if(hiddenIndices.includes(i)){if(i===hiddenIndices[0]){if(!first)separator();overflow(hiddenIndices);first=false;}continue;}
       if(!first)separator();first=false;const li=document.createElement('li');li.className='ds-segment';
       if(i===depth){li.classList.add('ds-current-item');const current=document.createElement('span');current.className='ds-current';current.setAttribute('aria-current','page');current.tabIndex=-1;current.innerHTML=icon(i)+'<span>'+path[i].name+'</span>';const grain=canvas();current.prepend(grain);li.append(current);trail.append(li);if(animate&&!motion.matches&&current.animate){current.animate([{opacity:.65,transform:'translateX(-3px)'},{opacity:1,transform:'translateX(0)'}],{duration:220,easing:'cubic-bezier(.22,.8,.28,1.06)'});pulse(grain);}}
       else{li.append(link(i));trail.append(li);}
      }
      redraw();
     }
     function syncHash(){const i=path.findIndex(p=>'#'+p.route===location.hash);depth=i>=0?i:3;render(true);}
     window.addEventListener('popstate',syncHash);window.addEventListener('hashchange',()=>{const i=path.findIndex(p=>'#'+p.route===location.hash);if(i!==depth)syncHash();});
     document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu&&!menu.hidden){e.preventDefault();setMenu(false,true);}});
     document.addEventListener('pointerdown',e=>{if(menu&&!menu.hidden&&!menu.contains(e.target)&&!overflowButton.contains(e.target))setMenu(false);});
     nav.addEventListener('focusout',e=>{if(menu&&!menu.hidden&&e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==overflowButton)setMenu(false);});
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')',cache=new WeakMap(),active=new Map();let raf=0;
     function draw(c,p=1){if(!c?.isConnected)return;const ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;if(!ctx||!w||!h)return;const surface=c.parentElement.classList.contains('ds-background'),dpr=Math.min(window.devicePixelRatio||1,2),pitch=surface?6.4:5.3;let r=cache.get(c);if(!r||r.w!==w||r.h!==h||r.dpr!==dpr){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}r={w,h,dpr,cells};cache.set(c,r);}const tone=dark()?236:45,front=-.18+p*1.6,travel=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(surface?'5.7px':'5px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';for(const q of r.cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.08*Math.sin(u*9)))/.25,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*travel,edge=Math.pow(Math.abs(v-.5)*2,1.4),mask=surface?.05+.95*Math.pow(u,2):.15+.85*edge;const a=(.015+(surface?.20:.49)*curve+.42*wave)*mask*(.35+.65*q.n);ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);if(q.n>.7&&a>.17){ctx.fillStyle=rgba(tone,a*.12);ctx.fillRect(q.x-2,q.y-2,4,4);}}}
     function redraw(){for(const c of nav.querySelectorAll('canvas'))draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!nav.isConnected){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(!c.isConnected){active.delete(c);continue;}if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/470);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
     function resetMotion(){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}
     function resize(){if(calcMode()!==compactMode)render();else redraw();}
     if('ResizeObserver'in window)new ResizeObserver(resize).observe(nav);window.addEventListener('resize',resize);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});system.addEventListener?.('change',redraw);motion.addEventListener?.('change',resetMotion);document.addEventListener('visibilitychange',resetMotion);
     const initial=path.findIndex(p=>'#'+p.route===location.hash);if(initial>=0)depth=initial;render();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <nav className="ds-breadcrumb" aria-label="Breadcrumb" data-breadcrumb>
 <ol className="ds-trail"></ol>
 <span className="ds-sr" role="status"></span>
</nav>
    </div>
  );
}

export default Breadcrumb;
