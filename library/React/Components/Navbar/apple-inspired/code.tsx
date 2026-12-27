/**
 * AppleInspiredNavbar — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material sticky documentation navbar with subtle ASCII texture header, search trigger, section links, and responsive menu.
 */
import { useEffect, useRef } from 'react';

export interface AppleInspiredNavbarProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--primary-inset:#ffffff90;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}}body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--page);color:var(--ink);-webkit-font-smoothing:antialiased;}
button,a{font:inherit;color:inherit}button{cursor:pointer}a{text-decoration:none}button:focus-visible,a:focus-visible{outline:2px solid var(--focus);outline-offset:3px}[hidden]{display:none!important}
.ds-sticky{position:sticky;top:12px;z-index:20;isolation:isolate;width:min(100%,970px);border:1px solid var(--border);border-radius:11px;background:linear-gradient(158deg,var(--top),var(--bottom));box-shadow:0 12px 26px -17px var(--shadow),0 2px 5px var(--shadow),inset 0 1px 0 var(--edge);}
.ds-nav-surface{position:absolute;inset:0;width:100%;height:100%;border-radius:10px;z-index:-1;pointer-events:none;}
.ds-nav-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:67px;padding:9px 14px;}
.ds-brand{display:flex;align-items:center;gap:8px;padding:0 2px;min-width:0;flex:none;white-space:nowrap;}
.ds-brand-mark{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;border-radius:7px;border:1px solid var(--border);background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -2px var(--shadow);overflow:hidden;}
.ds-brand-mark canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;}
.ds-brand-mark svg{width:20px;height:20px;color:var(--ink);}
.ds-brand-name{font-size:15px;font-weight:700;letter-spacing:-.04em;}
.ds-nav-actions{display:flex;align-items:center;gap:7px;flex:none;}
.ds-signin{display:flex;align-items:center;justify-content:center;height:42px;padding:0 8px;font-size:13px;color:var(--muted);white-space:nowrap;letter-spacing:-.025em;}
.ds-cta{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:43px;min-width:113px;padding:0 12px;border:1px solid var(--primary-rim);border-top-color:var(--primary-edge);border-radius:8px;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);box-shadow:0 1px 0 var(--primary-rim),0 4px 9px var(--shadow),inset 0 1px 0 var(--primary-inset);font-size:13px;font-weight:700;letter-spacing:-.035em;white-space:nowrap;overflow:hidden;transition:transform .24s var(--ease),box-shadow .24s}
.ds-cta canvas{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:7px;pointer-events:none;z-index:-1;}
.ds-arrow{position:relative;width:13px;height:13px;flex:none;transition:transform .24s var(--ease);}
.ds-arrow::before{content:"";position:absolute;left:1px;right:2px;top:6px;height:1.4px;background:currentColor;border-radius:1px;}
.ds-arrow::after{content:"";position:absolute;right:1px;top:3px;width:6px;height:6px;border:solid currentColor;border-width:1.4px 1.4px 0 0;transform:rotate(45deg);}
.ds-cta:active{transform:scale(.97);box-shadow:0 1px 2px var(--shadow),inset 0 2px 3px #00000025}
@media(hover:hover) and (pointer:fine){.ds-link:hover,.ds-signin:hover{color:var(--ink)}.ds-cta:hover .ds-arrow{transform:translateX(2px)}}
.ds-menu-button{position:relative;isolation:isolate;display:none;width:42px;height:44px;flex:none;background:none;border:0;color:var(--ink);border-radius:7px;}
.ds-menu-button::before{content:"";position:absolute;inset:4px 3px;border:1px solid var(--border);border-radius:7px;background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow);z-index:-1;transition:transform .22s var(--ease);}
.ds-menu-button:active::before{transform:scale(.94);}
.ds-menu-lines{width:15px;height:14px;position:relative;display:block}
.ds-menu-lines::before,.ds-menu-lines::after{content:"";position:absolute;width:15px;height:1.4px;left:0;background:currentColor;border-radius:1px;transition:transform .24s var(--ease),top .24s;}
.ds-menu-lines::before{top:4px}.ds-menu-lines::after{top:10px}
.ds-menu-button[aria-expanded=true] .ds-menu-lines::before{top:7px;transform:rotate(45deg)}
.ds-menu-button[aria-expanded=true] .ds-menu-lines::after{top:7px;transform:rotate(-45deg)}
.ds-mobile-menu{position:absolute;top:calc(100% + 8px);right:0;left:0;z-index:30;border:1px solid var(--control);border-radius:10px;background:linear-gradient(158deg,var(--top),var(--surface));box-shadow:0 12px 28px var(--shadow),inset 0 1px 0 var(--edge);padding:7px;max-height:min(60svh,340px);overflow:auto;animation:menu-in .22s var(--ease);}
@keyframes menu-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.ds-mobile-link{display:flex;align-items:center;justify-content:space-between;min-height:44px;border:1px solid transparent;border-radius:6px;padding:0 11px;font-size:13px;color:var(--muted);letter-spacing:-.02em}
.ds-mobile-signin{border-top:1px solid var(--border);margin-top:5px;padding-top:4px;}
.ds-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
@media(prefers-reduced-motion:reduce){.ds-sticky *,.ds-sticky *::before,.ds-sticky *::after{animation:none!important;transition:none!important}.ds-cta:active{transform:none}.ds-menu-button:active::before{transform:none}}
.ds-sticky{position:relative;width:min(100%,970px)}
.ds-nav-row{min-height:68px;gap:15px;padding:10px 15px}
.ds-brand-wrap{display:flex;align-items:center;gap:9px;flex:none}
.ds-version{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:-.04em;color:var(--muted);padding:4px 6px;border:1px solid var(--border);border-radius:5px;background:var(--well);box-shadow:inset 0 1px 2px var(--shadow);white-space:nowrap}
.ds-search{display:flex;position:relative;align-items:center;gap:10px;min-width:0;flex:1;max-width:365px;height:44px;padding:0 10px 0 13px;border:1px solid var(--border);border-radius:8px;background:var(--well);color:var(--muted);box-shadow:inset 0 2px 5px var(--shadow),0 1px 0 var(--edge);text-align:left;transition:border-color .24s,box-shadow .24s,color .24s}
.ds-search svg,.ds-query svg{width:17px;height:17px;flex:none;stroke-width:1.6}
.ds-search-label{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;font-weight:500;letter-spacing:-.025em}
.ds-key{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 6px;font-family:'DM Mono',monospace;white-space:nowrap;font-size:10px;line-height:1.4;border:1px solid var(--border);border-radius:4px;background:var(--surface);box-shadow:inset 0 1px 0 var(--edge),0 1px 1px var(--shadow);color:var(--muted)}
.ds-search[aria-expanded=true]{border-color:var(--control);color:var(--ink);box-shadow:inset 0 2px 5px var(--shadow),0 0 0 2px var(--edge)}
.ds-doc-panel{position:absolute;z-index:40;top:calc(100% + 9px);left:50%;transform:translateX(-50%);width:min(430px,100%);padding:7px;border:1px solid var(--control);border-radius:11px;background:linear-gradient(160deg,var(--top),var(--surface) 60%);box-shadow:0 18px 40px -12px var(--shadow),inset 0 1px 0 var(--edge);animation:docs-enter .19s var(--ease) both}
@keyframes docs-enter{from{opacity:0;transform:translate(-50%,-5px)}to{opacity:1;transform:translate(-50%,0)}}
.ds-query{height:49px;display:flex;align-items:center;gap:11px;background:var(--well);border:1px solid var(--border);border-radius:7px;padding:0 12px;box-shadow:inset 0 2px 4px var(--shadow);color:var(--muted)}
.ds-query:focus-within{border-color:var(--control)}
.ds-query input{min-width:0;flex:1;font:500 15px 'Space Grotesk',sans-serif;background:none;border:0;outline:0;color:var(--ink);letter-spacing:-.025em}
.ds-query input::placeholder{color:var(--muted)}
.ds-query input::-webkit-search-cancel-button{appearance:none}
.ds-close{display:grid;place-items:center;width:32px;height:36px;background:none;border:0;color:var(--muted);border-radius:5px}
.ds-results{padding:5px 0;max-height:clamp(100px,calc(50svh - 135px),310px);overflow:auto;scrollbar-width:thin}
.ds-result{position:relative;display:flex;align-items:center;gap:10px;width:100%;min-height:50px;border:1px solid transparent;border-radius:7px;padding:6px 10px;background:transparent;text-align:left;color:var(--ink);cursor:pointer}
.ds-result[aria-selected=true]{background:linear-gradient(160deg,var(--top),var(--well));border-color:var(--border);box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow)}
.ds-result-icon{display:grid;place-items:center;flex:none;width:29px;height:29px;border:1px solid var(--border);border-radius:6px;background:var(--well);color:var(--muted);box-shadow:inset 0 1px 2px var(--shadow)}
.ds-result-icon svg{width:16px;height:16px;stroke-width:1.5}
.ds-result-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600}
.ds-result-category{font-family:'DM Mono',monospace;font-size:10px;color:var(--muted);white-space:nowrap}
.ds-result .ds-arrow{opacity:0;color:var(--muted)}
.ds-result[aria-selected=true] .ds-arrow{opacity:1}
.ds-empty{font-size:13px;color:var(--muted);padding:18px 10px}
.ds-search-footer{border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:6px;padding:9px 4px 2px;color:var(--muted);font-size:11px}
.ds-search-footer span{display:flex;align-items:center;gap:4px}.ds-search-footer .ds-key{padding:2px 5px}
.ds-mobile-menu{left:auto;width:min(220px,100%)}
.ds-mobile-link{color:var(--ink)}
@media(hover:hover) and (pointer:fine){.ds-search:hover{border-color:var(--control);color:var(--ink)}.ds-close:hover{background:var(--hover)}.ds-mobile-link:hover{background:var(--hover)}}
@media(max-width:760px){.ds-nav-row{gap:10px;padding:8px 11px;min-height:64px}.ds-signin{display:none}.ds-menu-button{display:flex;align-items:center;justify-content:center}.ds-nav-actions{gap:3px}.ds-cta{min-width:100px;min-height:42px;padding:0 10px}}
@media(max-width:570px){.ds-nav-row{gap:6px;padding:8px}.ds-brand-wrap{margin-right:auto;gap:6px}.ds-search{flex:none;justify-content:center;width:44px;padding:0}.ds-search-label,.ds-search .ds-key{display:none}.ds-nav-actions{gap:2px}.ds-cta{min-width:92px;padding:0 8px;gap:5px}.ds-brand{gap:6px}.ds-brand-mark{width:29px;height:29px}.ds-brand-mark svg{width:18px;height:18px}.ds-brand-name{font-size:14px}.ds-version{font-size:9px;padding:3px 4px}.ds-search-footer{display:none}}
@media(max-width:400px){body{padding:9px}.ds-version{display:none}.ds-menu-button{width:40px}.ds-cta{min-width:0;padding:0 9px}.ds-cta .ds-arrow{display:none}.ds-nav-row{gap:5px}.ds-result-category{font-size:9px}}
@media(max-width:320px){.ds-brand-name{font-size:12px}.ds-brand-mark{width:25px;height:25px}.ds-nav-row{padding:7px 5px}.ds-cta{font-size:12px;padding:0 7px}}
@media(max-height:520px){body{align-items:flex-start;padding-top:24px}.ds-results{max-height:clamp(70px,calc(100svh - 200px),310px)}}
@media(prefers-reduced-motion:reduce){.ds-doc-panel{animation:none}.ds-search{transition:none}}`;

export function AppleInspiredNavbar({ className = '' }: AppleInspiredNavbarProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,header=rootEl.querySelector('[data-navbar]'),trigger=header.querySelector('#docs-trigger'),panel=header.querySelector('#docs-panel'),query=header.querySelector('#docs-query'),results=header.querySelector('#docs-results'),menu=header.querySelector('.ds-mobile-menu'),toggle=header.querySelector('.ds-menu-button'),status=header.querySelector('#navigation-status'),mobile=matchMedia('(max-width:760px)'),motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     const docs=[
     ['Getting started','Guide','getting-started','M5 4h11l3 3v13H5z M15 4v5h4 M8 12h8 M8 16h5'],
     ['Installation','Guide','installation','M4 5h16v14H4z M7 10l3 3-3 3 M12 16h5'],
     ['Components','Reference','components','M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z'],
     ['API reference','Reference','api-reference','M9 6l-6 6 6 6 M15 6l6 6-6 6'],
     ['Theming','Guide','theming','M12 3a9 9 0 1 0 0 18z M12 3a9 9 0 0 1 0 18'],
     ['Changelog','Updates','changelog','M5 5h14v14H5z M8 9h8 M8 12h8 M8 15h5']
     ];
     let visible=[],index=-1;
     header.querySelector('#shortcut').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
     function select(i,scroll=false){index=visible.length?Math.max(0,Math.min(visible.length-1,i)):-1;[...results.querySelectorAll('[role=option]')].forEach((b,n)=>b.setAttribute('aria-selected',String(n===index)));if(index>=0){const item=results.children[index];query.setAttribute('aria-activedescendant',item.id);if(scroll)item.scrollIntoView({block:'nearest'});}else query.removeAttribute('aria-activedescendant');}
     function filter(){const term=query.value.toLowerCase().trim();visible=docs.filter(d=>d.slice(0,3).join(' ').toLowerCase().includes(term));results.replaceChildren();visible.forEach((d,i)=>{const row=document.createElement('div');row.id='doc-option-'+i;row.className='ds-result';row.setAttribute('role','option');row.setAttribute('aria-selected','false');row.innerHTML='<span class="ds-result-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d[3]+'"/></svg></span><span class="ds-result-name">'+d[0]+'</span><span class="ds-result-category">'+d[1]+'</span><i class="ds-arrow" aria-hidden="true"></i>';row.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')select(i)});row.addEventListener('mousedown',e=>e.preventDefault());row.addEventListener('click',()=>choose(i));results.append(row);});if(!visible.length){const empty=document.createElement('div');empty.className='ds-empty';empty.textContent='No documentation found.';results.append(empty);}select(0);status.textContent=visible.length+' results';}
     function setMenu(open,restore=false){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');if(open){closeSearch(false);menu.querySelector('a').focus();}else if(restore&&mobile.matches)toggle.focus();}
     function openSearch(){setMenu(false);panel.hidden=false;trigger.setAttribute('aria-expanded','true');query.setAttribute('aria-expanded','true');query.value='';filter();query.focus();}
     function closeSearch(restore=true){if(panel.hidden)return;panel.hidden=true;trigger.setAttribute('aria-expanded','false');query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant');if(restore)trigger.focus();}
     function navigate(route,title){status.textContent=title+' selected';header.dispatchEvent(new CustomEvent('documentationnavigate',{detail:{route},bubbles:true,cancelable:true}));}
     function choose(i){if(!visible[i])return;const d=visible[i];closeSearch();navigate(d[2],d[0]);}
     trigger.addEventListener('click',()=>panel.hidden?openSearch():closeSearch());
     header.querySelector('.ds-close').addEventListener('click',()=>closeSearch());
     query.addEventListener('input',filter);
     query.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(index+(e.key==='ArrowDown'?1:-1),true);}if(e.key==='Enter'){e.preventDefault();choose(index);}});
     toggle.addEventListener('click',()=>setMenu(menu.hidden,!menu.hidden));
     document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}else if(e.key==='Escape'){if(!panel.hidden){e.preventDefault();closeSearch();}else if(!menu.hidden){e.preventDefault();setMenu(false,true);}}});
     document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))closeSearch(false);if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))setMenu(false);});
     header.querySelectorAll('[data-route]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(!menu.hidden)setMenu(false,true);closeSearch(false);if(a.dataset.route==='start')pulse(a.querySelector('canvas'));navigate(a.dataset.route,a.textContent.trim());}));
     mobile.addEventListener?.('change',()=>{setMenu(false);redraw();});
     // Textural character print, same carbon palette as our primary controls.
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const canvases=[...header.querySelectorAll('canvas')],cache=new WeakMap(),active=new Map();let raf=0;
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),parent=canvas.parentElement,base=canvas.classList.contains('ds-nav-surface'),primary=parent.classList.contains('ds-cta'),pitch=base?6.8:5.9;let rec=cache.get(canvas);
      if(!rec||rec.w!==w||rec.h!==h||rec.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      const tone=primary?(dark()?48:230):(dark()?230:55),front=-.18+p*1.6,travel=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(base?'5.8px':'5.5px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of rec.cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.08*Math.sin(u*9)))/.27,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*travel;const mask=base?Math.pow(u,2.1):.18+.82*Math.pow(Math.abs(v-.5)*2,1.2);const a=(.02+(base?.16:primary?.43:.32)*curve+.42*wave)*mask*(.4+.6*q.n);if(q.n>.65&&a>.17){ctx.fillStyle=rgba(tone,a*.17);ctx.fillRect(q.x-2,q.y-2,4,4);}ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);}
     }
     function redraw(){for(const c of canvases)draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!header.isConnected){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/480);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
    
     function resize(){redraw();}
     if('ResizeObserver'in window){const ob=new ResizeObserver(resize);ob.observe(header);}else window.addEventListener('resize',resize);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
     system.addEventListener?.('change',redraw);
     motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}});
     document.addEventListener('visibilitychange',()=>{if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();});resize();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <header className="ds-sticky" data-navbar="documentation">
 <canvas className="ds-nav-surface" aria-hidden="true"></canvas>
 <nav className="ds-nav-row" aria-label="Documentation">
  <div className="ds-brand-wrap">  <a href="#home" className="ds-brand" data-route="home" aria-label="Flowbase home"><span className="ds-brand-mark"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4 5h15l-4 4H4zM4 11h10l-4 4H4zM4 17h5l-4 4H4z" /></svg></span><span className="ds-brand-name">Flowbase</span></a><span className="ds-version">v3.0</span></div>
  <button type="button" className="ds-search" id="docs-trigger" aria-label="Search documentation" aria-expanded="false" aria-controls="docs-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4 4" /></svg><span className="ds-search-label">Search docs...</span><kbd className="ds-key" id="shortcut">Ctrl K</kbd></button>
  <div className="ds-nav-actions flex items-center">
   <a className="ds-signin" href="#signin" data-route="signin">Sign in</a>
   <a className="ds-cta" href="#start" data-route="start"><canvas aria-hidden="true"></canvas><span>Start free</span><i className="ds-arrow" aria-hidden="true"></i></a>
   <button type="button" className="ds-menu-button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-navigation"><span className="ds-menu-lines" aria-hidden="true"></span></button>
  </div>
 </nav>
 <div className="ds-doc-panel" id="docs-panel" hidden>
  <div className="ds-query"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4 4" /></svg><input id="docs-query" type="search" role="combobox" aria-label="Search documentation" aria-autocomplete="list" aria-controls="docs-results" aria-expanded="false" placeholder="Search documentation..." autoComplete="off" spellCheck="false" /><button type="button" className="ds-close" aria-label="Close search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></div>
  <div id="docs-results" className="ds-results" role="listbox" aria-label="Documentation results"></div>
  <div className="ds-search-footer" aria-hidden="true"><span><kbd className="ds-key">↑</kbd><kbd className="ds-key">↓</kbd> Navigate</span><span><kbd className="ds-key">↵</kbd> Open</span><span><kbd className="ds-key">Esc</kbd> Close</span></div>
 </div>
 <nav className="ds-mobile-menu" id="mobile-navigation" aria-label="More options" hidden>
  <a href="#signin" data-route="signin" className="ds-mobile-link">Sign in <i className="ds-arrow" aria-hidden="true"></i></a>
 </nav>
 <span id="navigation-status" className="ds-sr" role="status" aria-live="polite"></span>
</header>
    </div>
  );
}

export default AppleInspiredNavbar;
