/**
 * FileCard — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material file card with ASCII preview plate, DM Mono size/date metadata, action controls, and subtle directional bevels.
 */
import { useEffect, useRef } from 'react';

export interface FileCardProps {
  className?: string;
}

const COMPONENT_CSS = `:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--primary-inset:#ffffff90;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:18px;background:var(--page);color:var(--ink);font-family:"Space Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,a{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid var(--focus);outline-offset:3px}[hidden]{display:none!important}
.ds-card{position:relative;isolation:isolate;width:min(100%,540px);border:1px solid var(--border);border-radius:12px;background:linear-gradient(155deg,var(--top),var(--surface) 52%,var(--bottom));box-shadow:inset 0 1px 0 var(--edge),0 14px 28px -19px var(--shadow),0 2px 5px var(--shadow);transition:border-color .24s,box-shadow .24s}
.ds-card:focus-within{border-color:var(--control)}
.ds-card-bg{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:11px;z-index:-1;pointer-events:none}
.ds-content{display:grid;grid-template-columns:58px minmax(0,1fr) auto;grid-template-areas:"icon info actions" "footer footer footer";align-items:center;column-gap:13px;padding:15px 15px 0}
.ds-file-icon{grid-area:icon;display:grid;place-items:center;position:relative;isolation:isolate;width:58px;height:64px;border:1px solid var(--border);border-radius:9px;overflow:hidden;background:linear-gradient(155deg,var(--top),var(--well) 76%);box-shadow:inset 0 1px 0 var(--edge),0 3px 4px -2px var(--shadow),inset 0 -1px 3px var(--shadow)}
.ds-file-icon .ds-paper{position:absolute;width:36px;height:46px;top:9px;left:10px;filter:drop-shadow(0 2px 2px var(--shadow));transition:transform .24s var(--ease)}
.ds-document-label{position:absolute;z-index:2;bottom:12px;left:14px;font:400 8px/1 var(--mono);letter-spacing:.01em;color:var(--ink)}
.ds-paper-material{position:absolute;top:11px;left:12px;width:32px;height:42px;z-index:1;pointer-events:none;clip-path:polygon(0 0,66% 0,100% 24%,100% 100%,0 100%);transition:transform .24s var(--ease)}
.ds-info{grid-area:info;min-width:0}
.ds-file-name{margin:0;color:var(--ink);font-size:16px;font-weight:700;letter-spacing:-.04em;line-height:1.28;overflow-wrap:anywhere}
.ds-file-name span{color:var(--muted);font-weight:400}
.ds-meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px 8px;margin:7px 0 0;font:400 11px/1.3 var(--mono);letter-spacing:-.035em;color:var(--muted)}
.ds-meta>span{white-space:nowrap}.ds-meta>span+span::before{content:"";display:inline-block;width:3px;height:3px;border-radius:50%;background:var(--muted);margin:0 8px 2px 0;opacity:.6}
.ds-actions{grid-area:actions;display:flex;align-items:center;gap:7px}
.ds-action{position:relative;isolation:isolate;display:grid;place-items:center;width:44px;height:44px;flex:none;border:1px solid var(--border);border-radius:8px;background:linear-gradient(155deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 4px -1px var(--shadow);color:var(--ink);transition:transform .24s var(--ease),border-color .24s,box-shadow .24s;overflow:hidden}
.ds-action svg{width:19px;height:19px;position:relative;stroke-width:1.65;transition:transform .24s var(--ease)}
.ds-action:active{transform:scale(.95)}
.ds-download{background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 3px 7px var(--shadow),inset 0 1px 0 var(--primary-inset)}
.ds-button-grain{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);pointer-events:none;z-index:-1;border-radius:7px}
.ds-download .ds-confirm{display:none}
.ds-download[data-done=true] .ds-confirm{display:block;animation:ds-check .24s var(--ease) both}
.ds-download[data-done=true] .ds-download-svg{display:none}
@keyframes ds-check{from{opacity:0;transform:scale(.65)}to{opacity:1;transform:scale(1)}}
.ds-more[aria-expanded=true]{border-color:var(--control);box-shadow:inset 0 2px 4px var(--shadow)}
.ds-footer{grid-area:footer;display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--border);min-height:55px;margin-top:14px;padding:10px 0}
.ds-owner{display:flex;align-items:center;gap:8px;min-width:0;font-size:12px;letter-spacing:-.015em;color:var(--muted)}
.ds-owner-text{min-width:0;white-space:normal;line-height:1.35}
.ds-owner strong{font-weight:600;color:var(--ink)}
.ds-avatar{display:grid;place-items:center;position:relative;isolation:isolate;width:27px;height:27px;flex:none;border-radius:50%;border:1px solid var(--border);background:linear-gradient(145deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge);font:400 10px/1 var(--mono);color:var(--ink);}
.ds-avatar svg{width:15px;height:15px;stroke-width:1.35}
.ds-shared{display:flex;align-items:center;flex:none;padding-left:5px}
.ds-shared .ds-avatar{margin-left:-5px;border:2px solid var(--surface);box-shadow:0 0 0 1px var(--border);width:27px;height:27px;font-size:10px}
.ds-shared .ds-avatar:last-child{background:var(--well);margin-left:-3px}
.ds-menu{position:absolute;z-index:10;right:15px;top:70px;width:173px;max-width:calc(100% - 24px);padding:5px;border:1px solid var(--control);border-radius:9px;background:linear-gradient(160deg,var(--top),var(--surface));box-shadow:0 10px 24px -7px var(--shadow),inset 0 1px 0 var(--edge);animation:ds-menu-in .2s var(--ease) both}
@keyframes ds-menu-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.ds-menu button{width:100%;display:flex;align-items:center;gap:9px;padding:0 9px;min-height:43px;color:var(--ink);border:1px solid transparent;background:transparent;border-radius:6px;text-align:left;font-size:13px;font-weight:500;letter-spacing:-.02em}
.ds-menu button svg{width:17px;height:17px;flex:none;stroke-width:1.5;color:var(--muted)}
.ds-menu button:focus-visible{outline:0;border-color:var(--control);background:var(--well)}
.ds-toast{position:absolute;z-index:12;right:12px;bottom:calc(100% + 9px);display:flex;align-items:center;gap:6px;border:1px solid var(--border);border-radius:7px;background:var(--surface);box-shadow:0 4px 12px var(--shadow);padding:8px 10px;color:var(--ink);font-size:12px;animation:ds-menu-in .18s var(--ease) both;max-width:calc(100% - 24px)}
.ds-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;clip:rect(0,0,0,0);overflow:hidden;white-space:nowrap}
@media(hover:hover) and (pointer:fine){.ds-card:hover{border-color:var(--control);box-shadow:inset 0 1px 0 var(--edge),0 14px 28px -17px var(--shadow),0 2px 7px var(--shadow)}.ds-card:hover .ds-paper,.ds-card:hover .ds-paper-material{transform:translateY(-1px)}.ds-more:hover{border-color:var(--control)}.ds-download:hover .ds-download-svg{transform:translateY(1px)}.ds-menu button:hover{background:var(--well);border-color:var(--border)}}
@media(max-width:430px){body{padding:12px}.ds-content{grid-template-columns:48px minmax(0,1fr) auto;grid-template-areas:"icon info info" "footer footer actions";padding:12px 12px 10px;column-gap:10px;row-gap:12px}.ds-file-icon{width:48px;height:57px}.ds-file-icon .ds-paper{top:6px;left:7px;width:32px;height:43px}.ds-paper-material{top:9px;left:9px;width:28px;height:38px}.ds-document-label{left:10px;bottom:11px;font-size:7px}.ds-file-name{font-size:15px}.ds-meta{font-size:10px;gap:4px 6px}.ds-meta>span+span::before{margin-right:6px}.ds-footer{margin:0;padding:3px 0;border:0;min-height:44px;justify-content:flex-start;gap:8px;flex-wrap:wrap}.ds-content::after{content:"";grid-column:1/-1;grid-row:2;align-self:start;height:1px;margin-top:-6px;background:var(--border);pointer-events:none}.ds-owner{gap:6px;font-size:11px}.ds-owner-text>span{display:none}.ds-avatar{width:24px;height:24px}.ds-shared .ds-avatar{width:23px;height:23px;font-size:9px}.ds-actions{gap:5px}.ds-menu{top:auto;right:12px;bottom:calc(100% + 7px)}}
@media(max-width:350px){.ds-content{padding:10px;column-gap:8px}.ds-owner{font-size:10px}.ds-shared{padding-left:4px}.ds-shared .ds-avatar{width:20px;height:20px}.ds-shared .ds-avatar svg{width:12px;height:12px}.ds-actions{gap:4px}.ds-file-name{font-size:14px}}
@media(prefers-reduced-motion:reduce){.ds-card *,.ds-card *::before,.ds-card *::after{animation:none!important;transition:none!important}.ds-action:active,.ds-card:hover .ds-paper,.ds-card:hover .ds-paper-material,.ds-download:hover .ds-download-svg{transform:none}}`;

export function FileCard({ className = '' }: FileCardProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const card=rootEl.querySelector('.ds-card'),button=card.querySelector('.ds-download'),more=card.querySelector('.ds-more'),menu=card.querySelector('.ds-menu'),toast=card.querySelector('.ds-toast'),status=card.querySelector('[role=status]'),items=[...menu.querySelectorAll('button')],root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     const filename='Q4_Financial_Report.pdf',pdfBase64='JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA2MTIgNzkyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiA+PiA+PiAvQ29udGVudHMgNSAwIFIgPj4KZW5kb2JqCjQgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhID4+CmVuZG9iago1IDAgb2JqCjw8IC9MZW5ndGggMTYzID4+CnN0cmVhbQpCVCAvRjEgMjAgVGYgNTQgNzM1IFRkIChRNCBGaW5hbmNpYWwgUmVwb3J0KSBUaiAwIC0zMiBUZCAvRjEgMTIgVGYgKFNhbXBsZSBkb2N1bWVudCBmb3IgdGhlIERldlNuaXBzIEZpbGUgQ2FyZC4pIFRqIDAgLTIwIFRkIChObyBmaW5hbmNpYWwgZGF0YSBpcyBpbmNsdWRlZC4pIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjQgMDAwMDAgbiAKMDAwMDAwMDEyMSAwMDAwMCBuIAowMDAwMDAwMjQ3IDAwMDAwIG4gCjAwMDAwMDAzMTcgMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo1MzEKJSVFT0YK';
     let toastTimer,checkTimer;
     function notify(message){status.textContent=message;toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,1800);}
     function setMenu(open,restore=false){menu.hidden=!open;more.setAttribute('aria-expanded',String(open));if(open)items[0].focus();else if(restore)more.focus();}
     function download(){if(!menu.hidden)setMenu(false,true);const bytes=Uint8Array.from(atob(pdfBase64),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);pulse(button.querySelector('canvas'));button.dataset.done='true';clearTimeout(checkTimer);checkTimer=setTimeout(()=>delete button.dataset.done,1250);notify('Sample PDF download started');}
     async function copy(){if(!menu.hidden)setMenu(false,true);try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(filename);}else{const input=document.createElement('textarea');input.value=filename;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();more.focus();if(!ok)throw Error('Clipboard unavailable');}notify('Filename copied');}catch{notify('Clipboard unavailable');}}
     button.addEventListener('click',download);more.addEventListener('click',()=>setMenu(menu.hidden,!menu.hidden));items[0].addEventListener('click',download);items[1].addEventListener('click',copy);
     document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!more.contains(e.target))setMenu(false);});
     document.addEventListener('keydown',e=>{if(menu.hidden)return;if(e.key==='Escape'){e.preventDefault();setMenu(false,true);}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&menu.contains(document.activeElement)){e.preventDefault();let i=items.indexOf(document.activeElement);i=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[i].focus();}});
     card.addEventListener('focusout',e=>{if(!menu.hidden&&e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==more)setMenu(false);});
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')',canvases=[...card.querySelectorAll('canvas')],cache=new WeakMap(),active=new Map();let raf=0;
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),paper=canvas.classList.contains('ds-paper-material'),primary=canvas.parentElement===button,pitch=paper?3.1:primary?5.2:6.5;let rec=cache.get(canvas);
      if(!rec||rec.w!==w||rec.h!==h||rec.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      const tone=primary?(dark()?48:230):(dark()?230:55),front=-.18+p*1.6,travel=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(paper?'3.1px':primary?'4.8px':'5.8px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of rec.cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.08*Math.sin(u*9)))/.25,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*travel;const edge=Math.pow(Math.abs(v-.5)*2,1.4),corner=Math.pow(u,2.1),mask=paper?.2+.8*Math.abs(u-.4):primary?.22+.78*edge:.05+.95*corner;const a=(.012+(paper?.69:primary?.48:.18)*curve+.44*wave)*mask*(.35+.65*q.n);if(q.n>.68&&a>.16){ctx.fillStyle=rgba(tone,a*.15);ctx.fillRect(q.x-1.4,q.y-1.4,2.8,2.8);}ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);}
     }
     function redraw(){for(const c of canvases)draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!card.isConnected){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/500);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
     if('ResizeObserver'in window)new ResizeObserver(redraw).observe(card);else window.addEventListener('resize',redraw);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});system.addEventListener?.('change',redraw);
     function resetMotion(){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}
     motion.addEventListener?.('change',resetMotion);document.addEventListener('visibilitychange',resetMotion);redraw();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <article className="ds-card" aria-labelledby="file-title">
 <canvas className="ds-card-bg" aria-hidden="true"></canvas>
 <div className="ds-content">
  <div className="ds-file-icon" aria-hidden="true">
   <svg className="ds-paper" viewBox="0 0 36 46" fill="none"><path d="M5 1H23L35 13V42Q35 45 32 45H5Q2 45 2 42V4Q2 1 5 1Z" fill="var(--surface)" stroke="var(--muted)" strokeWidth=".8" /><path d="M23 1v10a2 2 0 0 0 2 2h10" stroke="var(--muted)" strokeLinejoin="round" fill="var(--well)" strokeWidth=".8" /><path d="M8 18h20M8 22h16M8 26h19" stroke="var(--muted)" strokeWidth=".8" opacity=".67" strokeLinecap="round" /><path d="M6 31h24" stroke="var(--border)" strokeWidth=".7" /></svg>
   <canvas className="ds-paper-material" aria-hidden="true"></canvas><span className="ds-document-label">PDF</span>
  </div>
  <div className="ds-info">
   <h2 id="file-title" className="ds-file-name">Q4_Financial_Report<span>.pdf</span></h2>
   <div className="ds-meta"><span>PDF</span><span>0.7 KB</span><span>Modified 2 days ago</span></div>
  </div>
  <div className="ds-actions">
   <button className="ds-action ds-download" type="button" aria-label="Download sample PDF" title="Download sample PDF"><canvas className="ds-button-grain" aria-hidden="true"></canvas><svg className="ds-download-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg><svg className="ds-confirm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg></button>
   <button className="ds-action ds-more" type="button" aria-label="File actions" title="File actions" aria-expanded="false" aria-controls="file-actions"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></svg></button>
  </div>
  <div className="ds-footer">
   <div className="ds-owner"><span className="ds-avatar" aria-hidden="true">SM</span><span className="ds-owner-text"><span>Shared by </span><strong>Sarah Mitchell</strong></span></div>
   <div className="ds-shared" aria-label="Shared with five collaborators" title="5 collaborators"><span className="ds-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3" /><path d="M5.5 18c.7-3.2 3-5 6.5-5s5.8 1.8 6.5 5" /></svg></span><span className="ds-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3" /><path d="M5.5 18c.7-3.2 3-5 6.5-5s5.8 1.8 6.5 5" /></svg></span><span className="ds-avatar" aria-hidden="true">+3</span></div>
  </div>
 </div>
 <div className="ds-menu" id="file-actions" hidden>
  <button type="button" data-action="download"><svg className="ds-download-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>Download PDF</button>
  <button type="button" data-action="copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>Copy filename</button>
 </div>
 <div className="ds-toast" aria-hidden="true" hidden></div><span className="ds-sr" role="status"></span>
</article>
    </div>
  );
}

export default FileCard;
