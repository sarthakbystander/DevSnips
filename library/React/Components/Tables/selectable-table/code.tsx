/**
 * SelectableTable — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material selectable data table with live indeterminate select-all, bulk action bar, tactile checkboxes, DM Mono tabular numbers, and semantic status indicators.
 */
import { useEffect, useRef } from 'react';

export interface SelectableTableProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{
 color-scheme:dark;
 --page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#242424;--well:#1d1d1d;--hover:#2b2b2b;--selected:#303030;--border:#3c3c3c;--edge:#ffffff10;--shadow:#00000055;--ink:#ededed;--muted:#b0b0b0;--quiet:#a1a1a1;--focus:#e5e5e5;
 --off-rim:#777;--off-top:#181818;--off-bottom:#252525;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-edge:#fff;--primary-rim:#d1d1d1;--primary-ink:#191919;
 --meter:#555;--meter-start:#e5e5e5;--meter-end:#aaa;--green:#b9d894;--amber:#e6bb82;--danger-top:#bd4250;--danger-bottom:#8e1f30;--danger-rim:#c95a66;--danger-edge:#dd7b83;
 --mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif;
}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){
 color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fafafa;--bottom:#f0f0f0;--well:#f3f3f3;--hover:#f8f8f8;--selected:#ededed;--border:#d5d5d5;--edge:#ffffffc0;--shadow:#0000001c;--ink:#242424;--muted:#5e5e5e;--quiet:#6a6a6a;--focus:#292929;
 --off-rim:#8b8b8b;--off-top:#e9e9e9;--off-bottom:#fdfdfd;--primary-top:#363636;--primary-bottom:#111;--primary-edge:#585858;--primary-rim:#202020;--primary-ink:#f4f4f4;
 --meter:#d4d4d4;--meter-start:#555;--meter-end:#222;--green:#577839;--amber:#92601f;--danger-top:#b63746;--danger-bottom:#861b2a;--danger-rim:#8d2431;--danger-edge:#ca5764;
}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){
 color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fafafa;--bottom:#f0f0f0;--well:#f3f3f3;--hover:#f8f8f8;--selected:#ededed;--border:#d5d5d5;--edge:#ffffffc0;--shadow:#0000001c;--ink:#242424;--muted:#5e5e5e;--quiet:#6a6a6a;--focus:#292929;
 --off-rim:#8b8b8b;--off-top:#e9e9e9;--off-bottom:#fdfdfd;--primary-top:#363636;--primary-bottom:#111;--primary-edge:#585858;--primary-rim:#202020;--primary-ink:#f4f4f4;
 --meter:#d4d4d4;--meter-start:#555;--meter-end:#222;--green:#577839;--amber:#92601f;--danger-top:#b63746;--danger-bottom:#861b2a;--danger-rim:#8d2431;--danger-edge:#ca5764;
}}
button,input{font:inherit}button{cursor:pointer}button:focus-visible,.ds-scroll:focus-visible{outline:2px solid var(--focus);outline-offset:-3px}
[hidden]{display:none!important}
.ds-shell{width:min(100%,940px);border:1px solid var(--border);border-radius:12px;overflow:hidden;background:var(--surface);box-shadow:0 18px 34px -24px var(--shadow),0 2px 6px var(--shadow),inset 0 1px 0 var(--edge);}
.ds-toolbar{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 15px;min-height:62px;background:linear-gradient(158deg,var(--top),var(--bottom));border-bottom:1px solid var(--border);}
.ds-toolbar-ink{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;}
.ds-toolbar-left{display:flex;align-items:center;gap:9px;min-width:0;}
.ds-toolbar-select{display:flex;align-items:center;gap:3px;white-space:nowrap;cursor:pointer;font-size:13px;font-weight:700;letter-spacing:-.025em;}
.ds-count{font:11px/1.3 var(--mono);color:var(--muted);white-space:nowrap;}
.ds-separator{width:1px;height:15px;background:var(--border);margin:0 3px;}
.ds-toolbar-actions{display:flex;align-items:center;justify-content:flex-end;min-width:126px;gap:7px;min-height:34px;}
.ds-delete,.ds-undo{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:33px;border:1px solid var(--danger-rim);border-top-color:var(--danger-edge);border-radius:7px;padding:0 11px;color:#fff;background:linear-gradient(158deg,var(--danger-top),var(--danger-bottom));box-shadow:0 1px 0 var(--danger-rim),0 3px 6px var(--shadow),inset 0 1px 0 #ffffff20;font-size:12px;font-weight:700;letter-spacing:-.025em;white-space:nowrap;transition:transform .22s var(--ease),opacity .22s;}
.ds-action-ink{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:6px;}
.ds-delete::after{content:"";position:absolute;inset:1px;border-radius:6px;z-index:-1;background:linear-gradient(120deg,#ffffff12,transparent 62%);}
.ds-delete:active,.ds-undo:active{transform:scale(.97)}
.ds-undo{color:var(--primary-ink);background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 2px 5px var(--shadow)}
.ds-scroll{overflow:auto;max-width:100%;scrollbar-width:thin;scrollbar-color:var(--border) transparent;}
.ds-table{width:100%;min-width:740px;border-collapse:collapse;table-layout:auto;text-align:left;}
.ds-table thead{background:var(--well);}
.ds-table th{font:11px/1.3 var(--mono);color:var(--muted);text-align:left;letter-spacing:-.035em;font-weight:400;white-space:nowrap;padding:12px 13px;border-bottom:1px solid var(--border);}
.ds-table td{position:relative;font-size:13px;letter-spacing:-.02em;color:var(--muted);padding:10px 13px;white-space:nowrap;border-bottom:1px solid var(--border);transition:background-color .24s ease;}
.ds-row:last-child td{border-bottom:0}
.ds-row:hover td{background:var(--hover)}
.ds-row.is-selected td{background:var(--selected)}
.ds-row .ds-select-cell{padding:9px 7px 9px 14px;width:55px;}
.ds-row .ds-select-cell::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--ink);transform:scaleY(.35);opacity:0;transition:opacity .24s,transform .24s var(--ease);}
.ds-row.is-selected .ds-select-cell::before{opacity:1;transform:scaleY(1);}
.ds-table td:last-child,.ds-table th:last-child{padding-right:18px;}
.ds-check{position:relative;display:flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;cursor:pointer;isolation:isolate;}
.ds-check input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;z-index:3}
.ds-check-face{position:relative;display:block;width:19px;height:19px;border-radius:5px;border:1px solid var(--off-rim);background:linear-gradient(158deg,var(--off-top),var(--off-bottom));box-shadow:inset 0 1px 2px var(--shadow),0 1px 0 var(--edge);overflow:hidden;isolation:isolate;transform:scale(1);transition:transform .22s var(--ease),border-color .22s;}
.ds-check-face::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));opacity:0;transition:opacity .23s;}
.ds-check-face canvas{position:absolute;width:100%;height:100%;inset:0;z-index:-1;pointer-events:none;}
.ds-check-face i{position:absolute;inset:0;color:var(--primary-ink);}
.ds-check-face i::before{content:"";position:absolute;width:6px;height:10px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:translate(-50%,-60%) rotate(45deg) scale(.55);left:50%;top:50%;opacity:0;transition:opacity .18s,transform .23s var(--ease);}
.ds-check-face i::after{content:"";position:absolute;width:9px;height:1.5px;border-radius:1px;background:currentColor;left:50%;top:50%;transform:translate(-50%,-50%) scaleX(.5);opacity:0;transition:opacity .18s,transform .23s var(--ease);}
.ds-check input:checked+.ds-check-face,.ds-check input:indeterminate+.ds-check-face{border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 2px 3px var(--shadow)}
.ds-check input:checked+.ds-check-face::before,.ds-check input:indeterminate+.ds-check-face::before{opacity:1}
.ds-check input:checked+.ds-check-face i::before{opacity:1;transform:translate(-50%,-60%) rotate(45deg) scale(1)}
.ds-check input:indeterminate+.ds-check-face i::after{opacity:1;transform:translate(-50%,-50%) scaleX(1)}
.ds-check input:indeterminate+.ds-check-face i::before{opacity:0}
.ds-check input:focus-visible+.ds-check-face{outline:2px solid var(--focus);outline-offset:3px}
.ds-check input:active+.ds-check-face{transform:scale(.88)}
.ds-check input:disabled+.ds-check-face{opacity:.5;cursor:not-allowed}
.ds-person-cell{isolation:isolate;}
.ds-row-ink{position:absolute;top:0;left:0;bottom:0;height:100%;width:126px;max-width:100%;pointer-events:none;opacity:0;transition:opacity .24s;z-index:-1;}
.ds-row.is-selected .ds-row-ink{opacity:1}
.ds-person{display:flex;align-items:center;gap:10px;position:relative;}
.ds-avatar{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex:none;border:1px solid var(--border);border-radius:7px;background:linear-gradient(158deg,var(--top),var(--well));color:var(--ink);font:11px/1 var(--mono);box-shadow:inset 0 1px 0 var(--edge);}
.ds-avatar img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0;filter:grayscale(1) contrast(.94);transition:filter .25s;}
.ds-row.is-selected .ds-avatar img{filter:grayscale(1) contrast(1.08);}
.ds-name-block{display:flex;flex-direction:column;gap:3px}
.ds-name{font-size:13px;color:var(--ink);font-weight:700;line-height:1.2;letter-spacing:-.025em;}
.ds-email{font:11px/1.3 var(--mono);color:var(--quiet);letter-spacing:-.045em;}
.ds-role{color:var(--ink);font-size:12px;}
.ds-performance{display:flex;align-items:center;gap:8px;}
.ds-meter{width:53px;height:4px;border-radius:3px;background:var(--meter);overflow:hidden;}
.ds-meter i{display:block;width:var(--value);height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--meter-end),var(--meter-start));}
.ds-score{font:12px/1.2 var(--mono);color:var(--ink);letter-spacing:-.035em;min-width:30px;}
.ds-status{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-size:12px;}
.ds-status i{width:6px;height:6px;background:var(--green);border-radius:50%;box-shadow:0 0 0 2px color-mix(in srgb,var(--green),transparent 83%);}
.ds-status.away i{background:var(--amber);box-shadow:0 0 0 2px color-mix(in srgb,var(--amber),transparent 83%);}
.ds-empty{margin:0;text-align:center;padding:34px 14px;font-size:13px;color:var(--muted);border-top:1px solid var(--border)}
@media(max-width:480px){body{padding:10px}.ds-toolbar{padding:9px 9px;gap:5px}.ds-toolbar-left{gap:4px}.ds-toolbar-select{font-size:12px}.ds-count{font-size:10px}.ds-toolbar-actions{min-width:100px}.ds-delete,.ds-undo{padding:0 8px;font-size:11px}.ds-separator{margin:0 1px}}
@media(prefers-reduced-motion:reduce){.ds-shell *,.ds-shell *::before,.ds-shell *::after{transition:none!important;animation:none!important}.ds-check input:active+.ds-check-face,.ds-delete:active,.ds-undo:active{transform:none}}`;

export function SelectableTable({ className = '' }: SelectableTableProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,table=rootEl.querySelector('[data-selectable-table]'),body=table.querySelector('#employeeBody'),all=table.querySelector('#selectAll'),counter=table.querySelector('#selection-count'),remove=table.querySelector('#bulkActions'),undo=table.querySelector('#undoAction'),empty=table.querySelector('.ds-empty');
     const motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     const rows=[...body.querySelectorAll('.ds-row')];let last=null,deleted=[],notice='';
     const connected=()=>rows.filter(r=>r.parentElement===body),selected=()=>connected().filter(r=>r.querySelector('.ds-row-check').checked);
     function sync(animate=true){
      const available=connected(),chosen=selected();const n=chosen.length,total=available.length;
      for(const r of available){const state=r.querySelector('.ds-row-check').checked,was=r.classList.contains('is-selected');r.classList.toggle('is-selected',state);if(state&&!was&&animate)pulse(r);}
      all.checked=total>0&&n===total;all.indeterminate=n>0&&n<total;all.disabled=total===0;
      counter.textContent=notice||n+' selected';remove.hidden=n===0;undo.hidden=!(deleted.length&&n===0);empty.hidden=total!==0;
      draw(all.querySelector?.('canvas')||all.parentElement.querySelector('canvas'));
      drawAll();
     }
     rows.forEach(row=>{
      const check=row.querySelector('.ds-row-check');
      check.addEventListener('click',e=>{
       notice='';
       const active=connected();
       if(e.shiftKey&&last&&active.includes(last)){
        const a=active.indexOf(last),b=active.indexOf(row),state=check.checked;
        active.slice(Math.min(a,b),Math.max(a,b)+1).forEach(r=>r.querySelector('.ds-row-check').checked=state);
       }
       last=row;sync();
      });
      // Supports programmatic dispatch of change as well as native keyboard toggling.
      check.addEventListener('change',()=>{notice='';sync();});
      const img=row.querySelector('img');img.addEventListener('error',()=>{img.hidden=true;});if(img.complete&&!img.naturalWidth)img.hidden=true;
     });
     all.addEventListener('change',()=>{notice='';for(const row of connected())row.querySelector('.ds-row-check').checked=all.checked;last=null;sync();});
     remove.addEventListener('click',()=>{
      const chosen=selected();if(!chosen.length)return;
      deleted=chosen.slice();for(const r of chosen){r.querySelector('.ds-row-check').checked=false;r.classList.remove('is-selected');r.remove();}
      last=null;notice=chosen.length+' deleted';sync(false);undo.focus();
     });
     undo.addEventListener('click',()=>{
      for(const r of deleted){r.querySelector('.ds-row-check').checked=false;body.append(r);}
      const ordered=connected().sort((a,b)=>Number(a.dataset.index)-Number(b.dataset.index));for(const r of ordered)body.append(r);
      deleted=[];notice='';sync(false);all.focus();
     });
     // Original button vocabulary and local print texture, with a short sweep only for newly selected rows.
     const glyphs='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const clamp=x=>Math.max(0,Math.min(1,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const surfaces=[...table.querySelectorAll('canvas')],records=new WeakMap(),animating=new Map();let raf=0;
     function getRecord(canvas){
      if(!canvas||!canvas.isConnected)return null;
      const w=canvas.clientWidth,h=canvas.clientHeight,ctx=canvas.getContext('2d');if(!w||!h||!ctx)return null;
      const dpr=Math.min(window.devicePixelRatio||1,2),old=records.get(canvas);
      if(old&&old.w===w&&old.h===h&&old.dpr===dpr)return old;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      const row=canvas.classList.contains('ds-row-ink'),head=canvas.classList.contains('ds-toolbar-ink'),action=canvas.classList.contains('ds-action-ink'),pitch=row?6.5:head?6.8:action?5.6:4.9,cells=[];
      for(let j=0;j<Math.ceil(h/pitch);j++)for(let i=0;i<Math.ceil(w/pitch);i++){
       const n=noise(i,j);cells.push({x:(i+.5)*pitch,y:(j+.5)*pitch,n,c:glyphs[Math.floor(n*glyphs.length)]});
      }
      const rec={ctx,w,h,dpr,row,head,action,cells};records.set(canvas,rec);return rec;
     }
     function draw(canvas,p=1){
      const r=getRecord(canvas);if(!r)return;const {ctx,w,h,dpr,row,head,action,cells}=r;
      const control=canvas.parentElement.previousElementSibling;const on=!row&&!head&&!action&&control&&(control.checked||control.indeterminate),tone=action?(canvas.parentElement.id==='bulkActions'?245:dark()?47:225):on?(dark()?47:225):(dark()?220:55);
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(row?'6px':head?'6px':action?'5.1px':'4.6px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      const front=-.18+p*1.6,active=Math.sin(p*Math.PI);
      for(const q of cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.87-.62*u+.10*Math.sin(10*u)))/.26,2));const wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.14,2))*active;
       const mask=row?Math.pow(1-u,1.3):head?Math.pow(u,2.2):action?.72:.78;
       let light=(.035+(row?.46:head?.30:.27)*curve+(row?.35:.20)*wave)*mask;
       if(q.n>.65&&light>.18){ctx.fillStyle=rgba(tone,light*.16);ctx.fillRect(q.x-2.2,q.y-2.2,4.4,4.4);}
       ctx.fillStyle=rgba(tone,light*(.36+.64*q.n));ctx.fillText(q.c,q.x,q.y);
      }
     }
     function drawAll(){for(const c of surfaces)draw(c,animating.has(c)?animating.get(c).p:1);}
     function pulse(row){if(motion.matches||document.hidden)return;const canvas=row.querySelector('.ds-row-ink'),check=row.querySelector('.ds-check-face canvas');for(const c of [canvas,check])animating.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(t){if(document.hidden||motion.matches||!table.isConnected){raf=0;animating.clear();drawAll();return;}for(const [c,a] of animating){if(!c.isConnected){animating.delete(c);continue;}if(a.start===null)a.start=t;a.p=Math.min(1,(t-a.start)/430);draw(c,a.p);if(a.p>=1)animating.delete(c);}raf=animating.size?requestAnimationFrame(tick):0;}
     if('ResizeObserver'in window)new ResizeObserver(drawAll).observe(table);else window.addEventListener('resize',drawAll);
     if('MutationObserver'in window)new MutationObserver(drawAll).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
     system.addEventListener?.('change',drawAll);
     motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;animating.clear();drawAll();}});
     document.addEventListener('visibilitychange',()=>{if(raf)cancelAnimationFrame(raf);raf=0;animating.clear();drawAll();});
     sync(false);
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-shell w-full" data-selectable-table aria-label="Selectable employee table">
 <header className="ds-toolbar flex items-center justify-between">
  <canvas className="ds-toolbar-ink" aria-hidden="true"></canvas>
  <div className="ds-toolbar-left">
   <label className="ds-toolbar-select" htmlFor="selectAll"><span className="ds-check"><input type="checkbox" id="selectAll" aria-label="Select all employees" /><span className="ds-check-face" aria-hidden="true"><canvas></canvas><i></i></span></span>Select all</label>
   <span className="ds-separator" aria-hidden="true"></span>
   <span className="ds-count" id="selection-count" role="status" aria-live="polite">0 selected</span>
  </div>
  <div className="ds-toolbar-actions">
   <button type="button" className="ds-delete" id="bulkActions" hidden><canvas className="ds-action-ink" aria-hidden="true"></canvas><span>Delete selected</span></button>
   <button type="button" className="ds-undo" id="undoAction" hidden><canvas className="ds-action-ink" aria-hidden="true"></canvas><span>Undo</span></button>
  </div>
 </header>
 <div className="ds-scroll" tabIndex="0" role="region" aria-label="Employee data, scroll horizontally on smaller screens">
 <table className="ds-table w-full" aria-label="Employees">
  <thead><tr><th scope="col" aria-label="Selection"></th><th scope="col">Employee</th><th scope="col">Department</th><th scope="col">Role</th><th scope="col">Performance</th><th scope="col">Status</th></tr></thead>
  <tbody id="employeeBody"><tr className="ds-row" data-index="0">
 <td className="ds-select-cell"><label className="ds-check"><input type="checkbox" className="ds-row-check" aria-label="Select Sarah Mitchell" /><span className="ds-check-face" aria-hidden="true"><canvas></canvas><i></i></span></label></td>
 <td className="ds-person-cell"><canvas className="ds-row-ink" aria-hidden="true"></canvas><div className="ds-person"><span className="ds-avatar"><span aria-hidden="true">SM</span><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop" alt="" width="34" height="34" loading="lazy" /></span><span className="ds-name-block"><span className="ds-name">Sarah Mitchell</span><span className="ds-email">sarah.m@company.com</span></span></div></td>
 <td>Engineering</td><td><span className="ds-role">Lead</span></td>
 <td><div className="ds-performance"><span className="ds-meter" aria-hidden="true"><i style={{ "--value": "92%" }}></i></span><span className="ds-score">92%</span></div></td>
 <td><span className="ds-status active"><i aria-hidden="true"></i>Active</span></td>
</tr><tr className="ds-row" data-index="1">
 <td className="ds-select-cell"><label className="ds-check"><input type="checkbox" className="ds-row-check" aria-label="Select James Chen" /><span className="ds-check-face" aria-hidden="true"><canvas></canvas><i></i></span></label></td>
 <td className="ds-person-cell"><canvas className="ds-row-ink" aria-hidden="true"></canvas><div className="ds-person"><span className="ds-avatar"><span aria-hidden="true">JC</span><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop" alt="" width="34" height="34" loading="lazy" /></span><span className="ds-name-block"><span className="ds-name">James Chen</span><span className="ds-email">james.c@company.com</span></span></div></td>
 <td>Product</td><td><span className="ds-role">Senior</span></td>
 <td><div className="ds-performance"><span className="ds-meter" aria-hidden="true"><i style={{ "--value": "88%" }}></i></span><span className="ds-score">88%</span></div></td>
 <td><span className="ds-status active"><i aria-hidden="true"></i>Active</span></td>
</tr><tr className="ds-row" data-index="2">
 <td className="ds-select-cell"><label className="ds-check"><input type="checkbox" className="ds-row-check" aria-label="Select Michael Park" /><span className="ds-check-face" aria-hidden="true"><canvas></canvas><i></i></span></label></td>
 <td className="ds-person-cell"><canvas className="ds-row-ink" aria-hidden="true"></canvas><div className="ds-person"><span className="ds-avatar"><span aria-hidden="true">MP</span><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop" alt="" width="34" height="34" loading="lazy" /></span><span className="ds-name-block"><span className="ds-name">Michael Park</span><span className="ds-email">michael.p@company.com</span></span></div></td>
 <td>Design</td><td><span className="ds-role">Senior</span></td>
 <td><div className="ds-performance"><span className="ds-meter" aria-hidden="true"><i style={{ "--value": "76%" }}></i></span><span className="ds-score">76%</span></div></td>
 <td><span className="ds-status active"><i aria-hidden="true"></i>Active</span></td>
</tr><tr className="ds-row" data-index="3">
 <td className="ds-select-cell"><label className="ds-check"><input type="checkbox" className="ds-row-check" aria-label="Select Emma Thompson" /><span className="ds-check-face" aria-hidden="true"><canvas></canvas><i></i></span></label></td>
 <td className="ds-person-cell"><canvas className="ds-row-ink" aria-hidden="true"></canvas><div className="ds-person"><span className="ds-avatar"><span aria-hidden="true">ET</span><img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop" alt="" width="34" height="34" loading="lazy" /></span><span className="ds-name-block"><span className="ds-name">Emma Thompson</span><span className="ds-email">emma.t@company.com</span></span></div></td>
 <td>Marketing</td><td><span className="ds-role">Junior</span></td>
 <td><div className="ds-performance"><span className="ds-meter" aria-hidden="true"><i style={{ "--value": "84%" }}></i></span><span className="ds-score">84%</span></div></td>
 <td><span className="ds-status away"><i aria-hidden="true"></i>Away</span></td>
</tr><tr className="ds-row" data-index="4">
 <td className="ds-select-cell"><label className="ds-check"><input type="checkbox" className="ds-row-check" aria-label="Select David Lee" /><span className="ds-check-face" aria-hidden="true"><canvas></canvas><i></i></span></label></td>
 <td className="ds-person-cell"><canvas className="ds-row-ink" aria-hidden="true"></canvas><div className="ds-person"><span className="ds-avatar"><span aria-hidden="true">DL</span><img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop" alt="" width="34" height="34" loading="lazy" /></span><span className="ds-name-block"><span className="ds-name">David Lee</span><span className="ds-email">david.l@company.com</span></span></div></td>
 <td>Engineering</td><td><span className="ds-role">Senior</span></td>
 <td><div className="ds-performance"><span className="ds-meter" aria-hidden="true"><i style={{ "--value": "90%" }}></i></span><span className="ds-score">90%</span></div></td>
 <td><span className="ds-status active"><i aria-hidden="true"></i>Active</span></td>
</tr></tbody>
 </table>
 </div>
 <p className="ds-empty" hidden>No employees remaining.</p>
</section>
    </div>
  );
}

export default SelectableTable;
