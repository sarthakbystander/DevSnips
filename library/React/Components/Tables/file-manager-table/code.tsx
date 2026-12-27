/**
 * FileManagerTable — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material file manager table with procedural ASCII file-type icon canvases, sortable metadata, contextual action menu, and DM Mono tabular sizing.
 */
import { useEffect, useRef } from 'react';

export interface FileManagerTableProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#2e2e2e;--border:#3c3c3c;--control:#6b6b6b;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--quiet:#a2a2a2;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--danger:#f0a0a8;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#f2f2f2;--border:#d5d5d5;--control:#858585;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--quiet:#6c6c6c;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--danger:#a52736}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#f2f2f2;--border:#d5d5d5;--control:#858585;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--quiet:#6c6c6c;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--danger:#a52736}}body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--page);color:var(--ink);-webkit-font-smoothing:antialiased}
button,input{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible,.ds-scroll:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}[hidden]{display:none!important}
.ds-shell{width:min(100%,890px);border:1px solid var(--border);border-radius:12px;background:var(--surface);box-shadow:0 18px 34px -25px var(--shadow),0 2px 6px var(--shadow),inset 0 1px 0 var(--edge);overflow:hidden}
.ds-header{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 18px;min-height:66px;background:linear-gradient(158deg,var(--top),var(--bottom));border-bottom:1px solid var(--border)}
.ds-header canvas{position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none}
.ds-heading{display:flex;align-items:baseline;gap:9px;white-space:nowrap}.ds-heading h1{font-size:19px;letter-spacing:-.05em;line-height:1.2;margin:0;font-weight:700}.ds-heading span{font:11px/1.2 var(--mono);color:var(--muted)}
.ds-search{position:relative;display:flex;align-items:center;gap:9px;height:36px;width:min(51%,244px);background:var(--well);box-shadow:inset 0 1px 3px var(--shadow),0 1px 0 var(--edge);border:1px solid var(--control);border-radius:7px;padding:0 10px;min-width:100px;}
.ds-search:focus-within{border-color:var(--focus);box-shadow:0 0 0 1px var(--focus),inset 0 1px 3px var(--shadow)}
.ds-search i{width:11px;height:11px;border:1.4px solid var(--muted);border-radius:50%;position:relative;flex:none;margin-right:3px}
.ds-search i::after{content:"";width:5px;height:1.4px;background:var(--muted);position:absolute;right:-4px;bottom:-2px;transform:rotate(45deg)}
.ds-search input{border:0;background:transparent;width:100%;min-width:0;font-size:12px;outline:none!important;letter-spacing:-.02em;}
.ds-search input::placeholder{color:var(--quiet)}
.ds-scroll{max-width:100%;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--border) transparent}
.ds-table{width:100%;min-width:690px;table-layout:auto;border-collapse:collapse;text-align:left;}
.ds-table thead{background:var(--well)}
.ds-table th{padding:0;border-bottom:1px solid var(--border);text-align:left;font:11px/1.4 var(--mono);font-weight:400;color:var(--muted);letter-spacing:-.035em;}
.ds-sort{display:flex;align-items:center;gap:6px;width:100%;text-align:left;white-space:nowrap;padding:11px 13px;background:none;border:0;font:inherit;color:inherit;}
.ds-table th:first-child .ds-sort{padding-left:18px}.ds-table th:last-child{padding:11px 18px;text-align:right;}
.ds-sort i{position:relative;width:8px;height:11px;opacity:.45;color:inherit;transition:opacity .2s;}
.ds-sort i::before,.ds-sort i::after{content:"";position:absolute;width:4px;height:4px;left:2px;border:solid currentColor;border-width:1px 1px 0 0;transform:rotate(-45deg);top:1px}
.ds-sort i::after{transform:rotate(135deg);top:6px}
.ds-table th[aria-sort] .ds-sort{color:var(--ink)}.ds-table th[aria-sort] .ds-sort i{opacity:1}.ds-table th[aria-sort=ascending] .ds-sort i::after,.ds-table th[aria-sort=descending] .ds-sort i::before{opacity:.2}
.ds-table td{padding:10px 13px;border-bottom:1px solid var(--border);font-size:12px;color:var(--muted);white-space:nowrap;letter-spacing:-.015em;transition:background-color .22s;}
.ds-table td:first-child{padding-left:18px}.ds-table td:last-child{padding-right:18px}.ds-row:last-child td{border-bottom:0}
.ds-row:hover td,.ds-row.menu-open td{background:var(--hover)}
.ds-table td.ds-numeric{font:11px/1.4 var(--mono);letter-spacing:-.035em;}
.ds-file{display:flex;align-items:center;gap:11px;border:0;padding:0;text-align:left;background:none;min-width:240px;max-width:100%;color:var(--ink);cursor:pointer}
.ds-file-text{display:flex;flex-direction:column;gap:4px;min-width:0;}
.ds-file-text [data-name]{font-size:13px;font-weight:700;letter-spacing:-.025em;white-space:normal;overflow-wrap:anywhere;line-height:1.3}
.ds-file-text .ds-description{font-size:11px;letter-spacing:-.01em;color:var(--quiet);white-space:normal}
.ds-file-art{width:42px;height:42px;flex:none;position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(158deg,var(--top),var(--well));border:1px solid var(--border);border-radius:7px;box-shadow:inset 0 1px 0 var(--edge),0 2px 4px -3px var(--shadow);display:flex;align-items:flex-end;justify-content:center;}
.ds-file-art canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;}
.ds-extension{font:8px/1 var(--mono);letter-spacing:-.04em;position:relative;color:var(--ink);margin-bottom:5px;padding:2px 3px;background:var(--well);border:1px solid var(--border);border-radius:3px;}
.ds-action-cell{text-align:right;}
.ds-more{width:33px;height:31px;border:1px solid var(--border);border-radius:6px;background:linear-gradient(158deg,var(--top),var(--bottom));box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow);display:inline-flex;align-items:center;justify-content:center;font:700 17px/1 var(--mono);letter-spacing:1px;color:var(--muted);transition:transform .24s var(--ease),color .22s,border-color .22s;}
.ds-more span{margin-top:-3px}
.ds-more:active,.ds-button:active{transform:scale(.96)}
.ds-more[aria-expanded=true]{border-color:var(--control);color:var(--ink)}
@media(hover:hover) and (pointer:fine){.ds-more:hover,.ds-sort:hover{color:var(--ink)}}
.ds-empty{padding:30px 15px;text-align:center;color:var(--muted);font-size:13px;margin:0;border-top:1px solid var(--border);}
.ds-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 18px;min-height:40px;border-top:1px solid var(--border);font:11px/1.3 var(--mono);color:var(--muted);}
.ds-footer button{border:0;background:none;text-decoration:underline;text-underline-offset:3px;color:var(--ink);}
.ds-menu{position:fixed;z-index:20;width:188px;padding:5px;border:1px solid var(--control);border-radius:9px;background:linear-gradient(158deg,var(--top),var(--surface));box-shadow:0 12px 30px var(--shadow),inset 0 1px 0 var(--edge);overflow:hidden;isolation:isolate;transform-origin:top right;animation:menu-in .19s var(--ease)}
.ds-menu canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.ds-menu button{position:relative;display:flex;align-items:center;gap:9px;width:100%;text-align:left;min-height:36px;padding:0 9px;border:1px solid transparent;border-radius:5px;background:transparent;font-size:12px;letter-spacing:-.015em;color:var(--ink);}
.ds-menu button:hover,.ds-menu button:focus-visible{outline:none;background:var(--hover);border-color:var(--border)}
.ds-menu button[data-action=delete]{color:var(--danger);}
.ds-menu-line{height:1px;background:var(--border);margin:3px 3px}
@keyframes menu-in{from{opacity:0;transform:translateY(-3px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
.ds-dialog{width:min(calc(100% - 32px),370px);max-height:90svh;background:var(--surface);color:var(--ink);border:1px solid var(--control);border-radius:12px;padding:18px;box-shadow:0 18px 40px var(--shadow);margin:auto;}
.ds-dialog::backdrop{background:#0007;}
.ds-dialog h2{font-size:17px;letter-spacing:-.035em;line-height:1.3;font-weight:700;margin:0 0 14px;overflow-wrap:anywhere;}
.ds-dialog dl{display:flex;flex-direction:column;gap:11px;margin:0;font-size:12px;}
.ds-dialog dl div{display:flex;justify-content:space-between;gap:12px;text-align:right}.ds-dialog dt{color:var(--muted);text-align:left}.ds-dialog dd{margin:0;overflow-wrap:anywhere;}
.ds-dialog label{font-size:12px;color:var(--muted);display:block;margin-bottom:6px}
.ds-dialog input{width:100%;min-height:42px;border:1px solid var(--control);background:var(--well);border-radius:7px;padding:0 10px;font-size:13px;}
.ds-dialog-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px;}
.ds-button{border:1px solid var(--control);border-radius:7px;padding:0 11px;min-height:34px;background:linear-gradient(158deg,var(--top),var(--bottom));font-size:12px;font-weight:700;color:var(--ink);transition:transform .22s var(--ease);}
.ds-button.primary{background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 3px 6px var(--shadow);}
@media(max-width:480px){body{padding:10px}.ds-header{padding:10px 12px;gap:8px;min-height:57px}.ds-heading{gap:5px}.ds-heading h1{font-size:17px}.ds-heading span{font-size:10px}.ds-search{height:34px}.ds-table td:first-child,.ds-table th:first-child .ds-sort{padding-left:12px}.ds-footer{padding:9px 12px}}
@media(prefers-reduced-motion:reduce){.ds-shell *,.ds-menu,.ds-dialog *{transition:none!important;animation:none!important}.ds-more:active,.ds-button:active{transform:none}}

/* Compact overflow controls. The button remains a 44px hit target;
   only its material face is drawn, making the action column much tighter. */
.ds-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
.ds-table th.ds-action-heading,.ds-table td.ds-action-cell{width:48px;padding:0 7px 0 2px;}
.ds-action-cell{text-align:right;}
.ds-more{position:relative;isolation:isolate;width:44px;height:44px;padding:0;min-width:0;border:0;border-radius:5px;background:transparent;box-shadow:none;transform:none;transition:color .18s;}
.ds-more::before{content:"";position:absolute;z-index:-1;width:27px;height:25px;left:50%;top:50%;transform:translate(-50%,-50%);border:1px solid var(--border);border-radius:5px;background:linear-gradient(158deg,var(--top),var(--bottom));box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow);transition:border-color .20s,transform .2s var(--ease);}
.ds-more .ds-dots{position:relative;display:block;width:2.5px;height:2.5px;margin:0;border-radius:50%;background:currentColor;box-shadow:-5px 0 0 currentColor,5px 0 0 currentColor;}
.ds-more:active{transform:none}
.ds-more:active::before{transform:translate(-50%,-50%) scale(.94)}
.ds-more[aria-expanded=true]::before{border-color:var(--control);}
.ds-more:focus-visible{outline:none}
.ds-more:focus-visible::before{outline:2px solid var(--focus);outline-offset:2px;}
.ds-table td{padding-top:8px;padding-bottom:8px}
.ds-file-art{width:39px;height:39px;}
@media(prefers-reduced-motion:reduce){.ds-more::before{transition:none!important}.ds-more:active::before{transform:translate(-50%,-50%)}}`;

export function FileManagerTable({ className = '' }: FileManagerTableProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const data=[{"id":"folder","name":"Project Documents","description":"12 files","modified":"Mar 10, 2026","date":"2026-03-10","size":"\u2014","bytes":-1,"type":"Folder","ext":"DIR"},{"id":"pdf","name":"Q4_Report.pdf","description":"Annual financial report","modified":"Mar 8, 2026","date":"2026-03-08","size":"2.4 MB","bytes":2400000,"type":"PDF Document","ext":"PDF"},{"id":"xlsx","name":"Marketing_Strategy.xlsx","description":"Q2 campaign planning","modified":"Mar 5, 2026","date":"2026-03-05","size":"156 KB","bytes":156000,"type":"Spreadsheet","ext":"XLS"},{"id":"mp4","name":"Product_Demo.mp4","description":"Demo walkthrough","modified":"Mar 3, 2026","date":"2026-03-03","size":"124.5 MB","bytes":124500000,"type":"Video","ext":"MP4"},{"id":"jpg","name":"Team_Photo.jpg","description":"Company retreat 2026","modified":"Feb 28, 2026","date":"2026-02-28","size":"4.2 MB","bytes":4200000,"type":"Image","ext":"JPG"}];
     const root=document.documentElement,shell=rootEl.querySelector('.ds-shell'),body=rootEl.querySelector('#files-body'),search=rootEl.querySelector('#file-search'),count=rootEl.querySelector('#file-count'),message=rootEl.querySelector('#file-message'),empty=rootEl.querySelector('.ds-empty'),undo=rootEl.querySelector('#undo-file'),menu=rootEl.querySelector('#file-menu'),dialog=rootEl.querySelector('#file-dialog'),title=rootEl.querySelector('#dialog-title'),content=rootEl.querySelector('#dialog-content'),save=rootEl.querySelector('#save-name'),close=rootEl.querySelector('#cancel-dialog');
     const rows=[...body.querySelectorAll('tr')],sorts=[...shell.querySelectorAll('[data-sort]')],items=[...menu.querySelectorAll('[role=menuitem]')],records=new Map(data.map((f,i)=>[f.id,{...f,row:rows[i],deleted:false}]));
     const system=matchMedia('(prefers-color-scheme: dark)'),motion=matchMedia('(prefers-reduced-motion: reduce)'),collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
     let sortKey=null,dir=1,active=null,anchor=null,lastDeleted=null,dialogFile=null,dialogAnchor=null,renameInput=null,status='';
     function render(){
      const q=search.value.trim().toLowerCase();let order=[...records.values()].filter(f=>!f.deleted);
      if(sortKey)order.sort((a,b)=>(sortKey==='bytes'?a.bytes-b.bytes:collator.compare(String(a[sortKey]),String(b[sortKey])))*dir);
      let visible=0;for(const f of order){const match=!q||[f.name,f.description,f.type,f.modified,f.size].join(' ').toLowerCase().includes(q);f.row.hidden=!match;if(match)visible++;body.append(f.row);}
      count.textContent=visible+(visible===1?' item':' items');
      empty.hidden=visible!==0;empty.textContent=q?'No matching files.':'No files remaining.';
      message.textContent=status;message.parentElement.hidden=!status&&!lastDeleted;undo.hidden=!lastDeleted;
      redraw();
     }
     function closeMenu(restore=false){
      if(anchor){anchor.setAttribute('aria-expanded','false');active?.row.classList.remove('menu-open');}
      const previous=anchor;menu.hidden=true;active=null;anchor=null;if(restore&&previous?.isConnected)previous.focus();
     }
     function openMenu(f,button){
      if(anchor===button&&!menu.hidden){closeMenu(true);return;}
      closeMenu(false);active=f;anchor=button;button.setAttribute('aria-expanded','true');f.row.classList.add('menu-open');
      menu.hidden=false;const r=button.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight;
      menu.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';menu.style.top=Math.max(8,r.bottom+6+h>innerHeight?r.top-h-6:r.bottom+6)+'px';items[0].focus();redraw();
     }
     function openDialog(f,mode,trigger){
      dialogFile=f;dialogAnchor=trigger;content.replaceChildren();renameInput=null;save.hidden=mode!=='rename';close.textContent=mode==='rename'?'Cancel':'Close';
      title.textContent=mode==='rename'?'Rename file':'File details';
      if(mode==='rename'){
       const label=document.createElement('label');label.htmlFor='rename-input';label.textContent='Name';renameInput=document.createElement('input');renameInput.id='rename-input';renameInput.value=f.name;renameInput.maxLength=160;renameInput.required=true;content.append(label,renameInput);
      }else{
       const dl=document.createElement('dl');
       for(const [key,value] of [['Name',f.name],['Description',f.description],['Modified',f.modified],['Size',f.size],['Type',f.type]]){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;div.append(dt,dd);dl.append(div);}content.append(dl);
      }
      dialog.showModal();if(renameInput){renameInput.focus();renameInput.select();}
     }
     function commitRename(){
      if(!renameInput||!dialogFile)return;const value=renameInput.value.trim();if(!value){renameInput.setCustomValidity('Enter a name.');renameInput.reportValidity();return;}
      dialogFile.name=value;dialogFile.row.querySelector('[data-name]').textContent=value;dialogFile.row.querySelector('.ds-file').setAttribute('aria-label','View details for '+value);dialogFile.row.querySelector('.ds-more').setAttribute('aria-label','Actions for '+value);status='Name updated';dialog.close();render();
     }
     function deleteFile(f){f.deleted=true;f.row.remove();lastDeleted=f;status='Deleted '+f.name;render();undo.focus();}
     async function action(key){
      if(!active)return;const file=active,trigger=anchor;closeMenu(false);
      if(key==='details'||key==='rename')openDialog(file,key,trigger);
      else if(key==='delete')deleteFile(file);
      else if(key==='copy'){
       try{await navigator.clipboard.writeText(file.name);status='Name copied';}catch{status='Clipboard unavailable';}render();trigger.focus();
      }
     }
     records.forEach(f=>{f.row.querySelector('.ds-more').addEventListener('click',e=>openMenu(f,e.currentTarget));f.row.querySelector('.ds-file').addEventListener('click',e=>openDialog(f,'details',e.currentTarget));});
     sorts.forEach(b=>b.addEventListener('click',()=>{closeMenu();const k=b.dataset.sort;if(sortKey===k)dir*=-1;else{sortKey=k;dir=k==='date'||k==='bytes'?-1:1;}sorts.forEach(btn=>{const th=btn.closest('th');if(btn===b)th.setAttribute('aria-sort',dir===1?'ascending':'descending');else th.removeAttribute('aria-sort')});status='';render();}));
     search.addEventListener('input',()=>{status='';closeMenu();render();});search.addEventListener('keydown',e=>{if(e.key==='Escape'&&search.value){search.value='';render();}});
     items.forEach(b=>b.addEventListener('click',()=>action(b.dataset.action)));
     menu.addEventListener('keydown',e=>{const i=items.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();closeMenu(true);}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();}else if(e.key==='Home'||e.key==='End'){e.preventDefault();items[e.key==='Home'?0:items.length-1].focus();}else if(e.key==='Tab')closeMenu();});
     document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!anchor?.contains(e.target))closeMenu();});
     shell.querySelector('.ds-scroll').addEventListener('scroll',()=>closeMenu());window.addEventListener('resize',()=>{closeMenu();redraw();});
     close.addEventListener('click',()=>dialog.close());save.addEventListener('click',commitRename);
     dialog.addEventListener('keydown',e=>{if(renameInput&&e.key==='Enter'){e.preventDefault();commitRename();}else if(renameInput&&e.target===renameInput)renameInput.setCustomValidity('');});
     dialog.addEventListener('close',()=>{if(dialogAnchor?.isConnected)dialogAnchor.focus();dialogFile=null;dialogAnchor=null;renameInput=null;});
     undo.addEventListener('click',()=>{if(!lastDeleted)return;lastDeleted.deleted=false;lastDeleted=null;status='File restored';render();search.focus();});
     // Organic ASCII embossing of each file-type silhouette. The artwork is decorative, never a file preview.
     const glyphs='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const theme=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const rgba=(n,a)=>'rgba('+n+','+n+','+n+','+Math.max(0,Math.min(1,a))+')';
     const canvases=[...rootEl.querySelectorAll('.ds-file-art canvas,.ds-header canvas,.ds-menu canvas')],cache=new WeakMap();
     function shape(kind,u,v){
      // Rasterized native file outline, with a different texture bias for each type.
      if(kind==='folder')return ((u>.13&&u<.87&&v>.30&&v<.73)||(u>.16&&u<.49&&v>.19&&v<.33))?1:0;
      if(u<.23||u>.79||v<.10||v>.77||u+(.34-v)>.99&&v<.34)return 0;
      if(kind==='pdf')return (v>.48&&v<.60)?.38:1;
      if(kind==='xlsx')return (Math.floor(v*16)%2===0||Math.floor(u*12)%2===0)?.55:1;
      if(kind==='mp4')return (u>.38&&u<.67&&Math.abs(v-.43)<(u-.38)*.42)?0.1:1;
      if(kind==='jpg')return v>.44+.13*Math.sin(u*19)?.48:1;
      return 1;
     }
     function draw(canvas){
      const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),kind=canvas.dataset.kind,old=cache.get(canvas),pitch=kind?4.6:6.3;
      let rec=old;if(!old||old.w!==w||old.h!==h||old.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:glyphs[Math.floor(n*glyphs.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(kind?'4.5px':'5.7px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';const tone=theme()?231:52;
      for(const c of rec.cells){const u=c.x/w,v=c.y/h;let a;
       if(kind){const mask=shape(kind,u,v);a=mask*(.27+.43*c.n);if(mask&&c.n>.48){ctx.fillStyle=rgba(tone,a*.28);ctx.fillRect(c.x-1.8,c.y-1.8,3.6,3.6);}}
       else{const curve=Math.exp(-Math.pow((v-(.88-.65*u+.08*Math.sin(u*11)))/.25,2));a=(.025+.30*curve)*Math.pow(u,1.8)*(.38+.62*c.n);}
       if(a>.015){ctx.fillStyle=rgba(tone,a);ctx.fillText(c.c,c.x,c.y);}
      }
     }
     function redraw(){for(const c of canvases)if(c.isConnected)draw(c);}
     if('ResizeObserver'in window)new ResizeObserver(redraw).observe(shell);if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['data-theme','class']});system.addEventListener?.('change',redraw);motion.addEventListener?.('change',redraw);
     render();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-shell w-full" aria-labelledby="files-title">
 <header className="ds-header"><canvas className="ds-header-ink" aria-hidden="true"></canvas><div className="ds-heading"><h1 id="files-title">Files</h1><span id="file-count">5 items</span></div>
 <label className="ds-search"><i aria-hidden="true"></i><input id="file-search" type="search" placeholder="Search files..." aria-label="Search files" autoComplete="off" /></label></header>
 <div className="ds-scroll" tabIndex="0" role="region" aria-label="File list, scroll horizontally on smaller screens">
 <table className="ds-table w-full" aria-label="File manager">
 <thead><tr>
 <th scope="col"><button type="button" className="ds-sort" data-sort="name">Name<i aria-hidden="true"></i></button></th>
 <th scope="col"><button type="button" className="ds-sort" data-sort="date">Modified<i aria-hidden="true"></i></button></th>
 <th scope="col"><button type="button" className="ds-sort" data-sort="bytes">Size<i aria-hidden="true"></i></button></th>
 <th scope="col"><button type="button" className="ds-sort" data-sort="type">Type<i aria-hidden="true"></i></button></th>
 <th scope="col" className="ds-action-heading"><span className="ds-sr">Actions</span></th></tr></thead><tbody id="files-body"><tr className="ds-row" data-id="folder">
 <td><button type="button" className="ds-file" aria-label="View details for Project Documents"><span className="ds-file-art" aria-hidden="true"><canvas data-kind="folder"></canvas><span className="ds-extension">DIR</span></span><span className="ds-file-text"><span data-name>Project Documents</span><span className="ds-description">12 files</span></span></button></td>
 <td className="ds-numeric"><time dateTime="2026-03-10">Mar 10, 2026</time></td><td className="ds-numeric">—</td><td>Folder</td>
 <td className="ds-action-cell"><button type="button" className="ds-more" aria-label="Actions for Project Documents" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true" className="ds-dots"></span></button></td>
</tr><tr className="ds-row" data-id="pdf">
 <td><button type="button" className="ds-file" aria-label="View details for Q4_Report.pdf"><span className="ds-file-art" aria-hidden="true"><canvas data-kind="pdf"></canvas><span className="ds-extension">PDF</span></span><span className="ds-file-text"><span data-name>Q4_Report.pdf</span><span className="ds-description">Annual financial report</span></span></button></td>
 <td className="ds-numeric"><time dateTime="2026-03-08">Mar 8, 2026</time></td><td className="ds-numeric">2.4 MB</td><td>PDF Document</td>
 <td className="ds-action-cell"><button type="button" className="ds-more" aria-label="Actions for Q4_Report.pdf" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true" className="ds-dots"></span></button></td>
</tr><tr className="ds-row" data-id="xlsx">
 <td><button type="button" className="ds-file" aria-label="View details for Marketing_Strategy.xlsx"><span className="ds-file-art" aria-hidden="true"><canvas data-kind="xlsx"></canvas><span className="ds-extension">XLS</span></span><span className="ds-file-text"><span data-name>Marketing_Strategy.xlsx</span><span className="ds-description">Q2 campaign planning</span></span></button></td>
 <td className="ds-numeric"><time dateTime="2026-03-05">Mar 5, 2026</time></td><td className="ds-numeric">156 KB</td><td>Spreadsheet</td>
 <td className="ds-action-cell"><button type="button" className="ds-more" aria-label="Actions for Marketing_Strategy.xlsx" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true" className="ds-dots"></span></button></td>
</tr><tr className="ds-row" data-id="mp4">
 <td><button type="button" className="ds-file" aria-label="View details for Product_Demo.mp4"><span className="ds-file-art" aria-hidden="true"><canvas data-kind="mp4"></canvas><span className="ds-extension">MP4</span></span><span className="ds-file-text"><span data-name>Product_Demo.mp4</span><span className="ds-description">Demo walkthrough</span></span></button></td>
 <td className="ds-numeric"><time dateTime="2026-03-03">Mar 3, 2026</time></td><td className="ds-numeric">124.5 MB</td><td>Video</td>
 <td className="ds-action-cell"><button type="button" className="ds-more" aria-label="Actions for Product_Demo.mp4" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true" className="ds-dots"></span></button></td>
</tr><tr className="ds-row" data-id="jpg">
 <td><button type="button" className="ds-file" aria-label="View details for Team_Photo.jpg"><span className="ds-file-art" aria-hidden="true"><canvas data-kind="jpg"></canvas><span className="ds-extension">JPG</span></span><span className="ds-file-text"><span data-name>Team_Photo.jpg</span><span className="ds-description">Company retreat 2026</span></span></button></td>
 <td className="ds-numeric"><time dateTime="2026-02-28">Feb 28, 2026</time></td><td className="ds-numeric">4.2 MB</td><td>Image</td>
 <td className="ds-action-cell"><button type="button" className="ds-more" aria-label="Actions for Team_Photo.jpg" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true" className="ds-dots"></span></button></td>
</tr></tbody></table></div>
 <p className="ds-empty" hidden>No matching files.</p>
 <footer className="ds-footer" hidden><span id="file-message" role="status" aria-live="polite"></span><button id="undo-file" type="button" hidden>Undo</button></footer>
</section>
<div id="file-menu" className="ds-menu" role="menu" aria-label="File actions" hidden><canvas aria-hidden="true"></canvas>
 <button type="button" role="menuitem" data-action="details">Details</button><button type="button" role="menuitem" data-action="rename">Rename</button><button type="button" role="menuitem" data-action="copy">Copy name</button><span className="ds-menu-line" aria-hidden="true"></span><button type="button" role="menuitem" data-action="delete">Delete</button>
</div>
<dialog className="ds-dialog" id="file-dialog" aria-labelledby="dialog-title">
 <h2 id="dialog-title">File details</h2><div id="dialog-content"></div>
 <div className="ds-dialog-actions"><button type="button" className="ds-button" id="cancel-dialog">Close</button><button type="button" className="ds-button primary" id="save-name" hidden>Save</button></div>
</dialog>
    </div>
  );
}

export default FileManagerTable;
