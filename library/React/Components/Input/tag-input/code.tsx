/**
 * TagInput — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material tag input with beveled removable chips, duplicate/limit validation, DM Mono counter, and keyboard-friendly add/remove announcements.
 */
import { useEffect, useRef } from 'react';

export interface TagInputProps {
  className?: string;
}

const COMPONENT_CSS = `:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--primary-inset:#ffffff90;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:var(--page);color:var(--ink);padding:20px;font-family:"Space Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,input{font:inherit}button{cursor:pointer}button:focus-visible{outline:2px solid var(--focus);outline-offset:3px}[hidden]{display:none!important}
:root{--error:#e99da7;--field-rim:#606060;--field-hi:#333;--field-lo:#202020}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){--error:#a52736;--field-rim:#8c8c8c;--field-hi:#fff;--field-lo:#eee}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){--error:#a52736;--field-rim:#8c8c8c;--field-hi:#fff;--field-lo:#eee}}
.ds-tags{width:min(100%,440px)}
.ds-label-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 2px 10px}
.ds-label{font-size:15px;font-weight:700;letter-spacing:-.025em}
.ds-capacity{display:flex;align-items:center;gap:8px;color:var(--muted);font:400 11px/1 var(--mono);white-space:nowrap}
.ds-slots{display:flex;gap:3px;align-items:center}
.ds-slots i{display:block;width:7px;height:7px;background:var(--well);border:1px solid var(--control);border-radius:2px;box-shadow:inset 0 1px 2px var(--shadow);transition:background-color .24s,border-color .24s,transform .24s var(--ease)}
.ds-slots i[data-on=true]{background:var(--ink);border-color:var(--ink);box-shadow:inset 0 1px 0 var(--edge);transform:scale(1.06)}
.ds-form{display:flex;align-items:stretch;gap:8px}
.ds-field{position:relative;display:flex;align-items:center;gap:11px;isolation:isolate;flex:1;min-width:0;height:57px;padding:0 13px;border:1px solid var(--field-rim);border-radius:10px;background:linear-gradient(165deg,var(--field-hi),var(--field-lo) 74%);box-shadow:inset 0 1px 1px var(--edge),inset 0 -2px 4px var(--shadow),0 2px 3px var(--shadow);transition:border-color .24s,box-shadow .24s;overflow:hidden}
.ds-field::after{content:"";position:absolute;inset:3px;border:1px solid var(--edge);border-radius:7px;z-index:-1;pointer-events:none}
.ds-field:focus-within{border-color:var(--focus);box-shadow:inset 0 1px 1px var(--edge),inset 0 -2px 4px var(--shadow),0 0 0 2px var(--edge),0 3px 12px -7px var(--shadow)}
.ds-field[data-error=true]{border-color:var(--error)}
.ds-glyph{display:flex;align-items:center;justify-content:center;flex:none;width:20px;color:var(--muted);transition:color .24s}
.ds-glyph svg{width:20px;height:20px;stroke-width:1.5}
.ds-field:focus-within .ds-glyph{color:var(--ink)}
.ds-divider{width:1px;height:22px;background:var(--border);box-shadow:1px 0 var(--edge);flex:none}
.ds-field input{background:none;border:0;outline:0;min-width:0;width:100%;padding:14px 0;color:var(--ink);font:500 17px/1.35 "Space Grotesk",system-ui,sans-serif;letter-spacing:-.025em;caret-color:var(--focus)}
.ds-field input::placeholder{color:var(--muted);opacity:.85}
.ds-field input:read-only{color:var(--muted);cursor:default}
.ds-material{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);z-index:-1;border-radius:inherit;pointer-events:none}
.ds-add{position:relative;isolation:isolate;display:flex;justify-content:center;align-items:center;flex:none;min-width:91px;padding:0 13px;gap:7px;border:1px solid var(--primary-rim);border-top-color:var(--primary-edge);border-radius:9px;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);box-shadow:0 1px 0 var(--primary-rim),0 4px 9px var(--shadow),inset 0 1px 0 var(--primary-inset);font-size:15px;font-weight:700;letter-spacing:-.035em;overflow:hidden;transition:transform .24s var(--ease),box-shadow .24s,opacity .24s}
.ds-add:active:not(:disabled){transform:scale(.97);box-shadow:0 1px 2px var(--shadow),inset 0 2px 3px #00000025}
.ds-add svg{flex:none;width:17px;height:17px;stroke-width:1.8;transition:transform .24s var(--ease)}
.ds-add:disabled{opacity:.44;cursor:not-allowed;box-shadow:none}
.ds-hint{margin:9px 2px 0;font-size:12px;line-height:19px;color:var(--muted);min-height:19px;letter-spacing:-.02em}
.ds-hint[data-error=true]{color:var(--error)}
.ds-key{font-family:var(--mono);font-size:10px;border:1px solid var(--border);border-radius:4px;padding:1px 4px;background:var(--well);box-shadow:inset 0 1px 0 var(--edge)}
.ds-list{list-style:none;padding:0;margin:14px 0 0;display:flex;align-items:center;flex-wrap:wrap;gap:7px;min-width:0}
.ds-list:empty{margin:0}
.ds-tag{position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:0;max-width:100%;height:42px;border:1px solid var(--border);border-top-color:var(--control);border-radius:7px;background:linear-gradient(153deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 2px 3px -1px var(--shadow);padding-left:10px;overflow:hidden;transition:border-color .24s,box-shadow .24s}
.ds-tag::after{content:"";position:absolute;inset:2px;border:1px solid var(--edge);border-radius:5px;pointer-events:none;z-index:-1}
.ds-tag-mark{font-family:var(--mono);font-size:12px;line-height:1;color:var(--muted);margin-right:5px;opacity:.8;flex:none}
.ds-tag-name{min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink);font-size:13px;line-height:1.35;font-weight:600;letter-spacing:-.025em}
.ds-remove{position:relative;display:grid;place-items:center;width:37px;height:40px;flex:none;margin-left:3px;padding:0;border:0;background:none;color:var(--muted);border-radius:5px;transition:color .18s,background-color .18s}
.ds-remove::before{content:"";position:absolute;left:0;height:15px;width:1px;background:var(--border);opacity:.8}
.ds-remove svg{width:13px;height:13px;stroke-width:1.7;transition:transform .18s}
.ds-remove:active svg{transform:scale(.8)}
.ds-remove:focus-visible{outline-offset:-4px;outline-width:1px}
.ds-tag:focus-within{border-color:var(--focus)}
.ds-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;clip:rect(0,0,0,0);overflow:hidden;white-space:nowrap}
@media(hover:hover) and (pointer:fine){.ds-field:hover{border-color:var(--control)}.ds-field:focus-within:hover{border-color:var(--focus)}.ds-field[data-error=true]:hover{border-color:var(--error)}.ds-add:not(:disabled):hover svg{transform:rotate(90deg)}.ds-tag:hover{border-color:var(--control)}.ds-remove:hover{color:var(--ink);background:var(--edge)}}
@media(max-width:400px){body{padding:16px}.ds-field{gap:8px;padding:0 10px;height:54px}.ds-field input{font-size:16px}.ds-glyph{width:18px}.ds-glyph svg{width:18px;height:18px}.ds-add{min-width:77px;padding:0 10px;gap:5px}.ds-tag{height:46px}.ds-remove{width:44px;height:44px}.ds-list{gap:6px}}
@media(pointer:coarse){.ds-tag{height:46px}.ds-remove{width:44px;height:44px}}
@media(max-width:320px){.ds-form{gap:6px}.ds-add{min-width:68px;font-size:14px}.ds-field .ds-divider{display:none}.ds-capacity{gap:5px}}
@media(prefers-reduced-motion:reduce){.ds-tags *,.ds-tags *::before,.ds-tags *::after{animation:none!important;transition:none!important}.ds-add:active:not(:disabled),.ds-add:not(:disabled):hover svg,.ds-remove:active svg{transform:none}}`;

export function TagInput({ className = '' }: TagInputProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const component=rootEl.querySelector('[data-tag-input]'),form=component.querySelector('form'),input=component.querySelector('input'),field=component.querySelector('.ds-field'),add=component.querySelector('.ds-add'),list=component.querySelector('.ds-list'),hint=component.querySelector('#tag-hint'),count=component.querySelector('.ds-count'),slots=[...component.querySelectorAll('.ds-slots i')],status=component.querySelector('[role=status]'),root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     const tags=new Map(),limit=5;
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')',cache=new WeakMap(),active=new Map();let raf=0;
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),primary=canvas.parentElement===add,chip=canvas.parentElement.classList.contains('ds-tag'),pitch=chip?5:primary?5.7:6.2;let rec=cache.get(canvas);
      if(!rec||rec.w!==w||rec.h!==h||rec.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      const tone=primary?(dark()?48:230):(dark()?230:55),front=-.18+p*1.6,travel=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(chip?'4.7px':primary?'5.5px':'5.8px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of rec.cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.08*Math.sin(u*9)))/.25,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*travel;const edge=Math.pow(Math.abs(v-.5)*2,1.4),corner=Math.exp(-Math.pow((u-.86)/.3,2)),mask=primary||chip?.25+.75*edge:.13+.87*edge;const a=(.017+(primary?.45:chip?.38:.34)*curve*(primary||chip?1:corner)+.42*wave)*mask*(.35+.65*q.n);if(q.n>.68&&a>.17){ctx.fillStyle=rgba(tone,a*.16);ctx.fillRect(q.x-2,q.y-2,4,4);}ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);}
     }
     function redraw(){for(const c of component.querySelectorAll('canvas'))draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!component.isConnected){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(!c.isConnected){active.delete(c);continue;}if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/500);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
     function resetMotion(){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}
     function update(extra=''){
      const full=tags.size>=limit;count.textContent=tags.size+' / '+limit;count.setAttribute('aria-label',tags.size+' of '+limit+' tags');slots.forEach((s,i)=>s.dataset.on=String(i<tags.size));add.disabled=full;input.readOnly=full;input.placeholder=full?'Tag limit reached':'e.g. Research';
      field.dataset.error=String(!!extra);hint.dataset.error=String(!!extra);input.setAttribute('aria-invalid',String(!!extra));
      if(extra){hint.textContent=extra;status.textContent=extra;}else if(full)hint.textContent='Remove a tag to add another.';else hint.innerHTML='Press <kbd class="ds-key">Enter</kbd> to add a tag.';
     }
     const positions=()=>new Map([...list.children].filter(e=>!e.dataset.removing).map(e=>[e,e.getBoundingClientRect()]));
     function reflow(before){if(motion.matches)return;for(const [el,old] of before){if(!el.isConnected||!el.animate)continue;const r=el.getBoundingClientRect(),dx=old.left-r.left,dy=old.top-r.top;if(dx||dy)el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:230,easing:'cubic-bezier(.22,.8,.28,1)'});}}
     function createTag(name,animate=true){
      const key=name.toLowerCase(),item=document.createElement('li'),canvas=document.createElement('canvas'),mark=document.createElement('span'),text=document.createElement('span'),remove=document.createElement('button');
      item.className='ds-tag';canvas.className='ds-material';canvas.setAttribute('aria-hidden','true');mark.className='ds-tag-mark';mark.textContent='#';mark.setAttribute('aria-hidden','true');text.className='ds-tag-name';text.textContent=name;remove.type='button';remove.className='ds-remove';remove.setAttribute('aria-label','Remove '+name);remove.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
      item.append(canvas,mark,text,remove);list.append(item);tags.set(key,{item,remove,name});
      remove.addEventListener('click',()=>removeTag(key));remove.addEventListener('keydown',e=>{if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();removeTag(key);}});
      draw(canvas);if(animate&&!motion.matches&&item.animate){item.animate([{opacity:0,transform:'translateY(5px) scale(.93)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:240,easing:'cubic-bezier(.22,.8,.28,1.06)'});pulse(canvas);}
     }
     function removeTag(key){
      const entry=tags.get(key);if(!entry)return;tags.delete(key);entry.item.dataset.removing='true';entry.remove.disabled=true;update();status.textContent='Removed '+entry.name+'.';input.focus();
      function finish(){const before=positions();entry.item.remove();reflow(before);}
      if(!motion.matches&&entry.item.animate){const anim=entry.item.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.88) translateY(-3px)'}],{duration:155,easing:'ease-in',fill:'forwards'});anim.finished.then(finish,finish);}else finish();
     }
     function submit(){
      const name=input.value.trim(),key=name.toLowerCase();if(tags.size>=limit){update();return;}if(!name){update('Enter a tag name.');input.focus();return;}if(name.length>24){update('Use 24 characters or fewer.');return;}if(tags.has(key)){update('This tag already exists.');status.textContent='This tag already exists.';input.focus();const entry=tags.get(key);pulse(entry.item.querySelector('canvas'));return;}
      createTag(name);input.value='';update();pulse(add.querySelector('canvas'));pulse(field.querySelector('canvas'));status.textContent='Added '+name+'.';input.focus();
     }
     form.addEventListener('submit',e=>{e.preventDefault();submit();});
     input.addEventListener('input',()=>{if(input.getAttribute('aria-invalid')==='true')update();});
     input.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key===','&&input.value.trim()){e.preventDefault();submit();}else if(e.key==='Backspace'&&!e.repeat&&!input.value&&tags.size){e.preventDefault();[...tags.values()].at(-1).remove.focus();}});
     input.addEventListener('focus',()=>pulse(field.querySelector('canvas')));
     ['Design','Frontend'].forEach(t=>createTag(t,false));update();
     if('ResizeObserver'in window)new ResizeObserver(redraw).observe(component);else window.addEventListener('resize',redraw);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});system.addEventListener?.('change',redraw);motion.addEventListener?.('change',resetMotion);document.addEventListener('visibilitychange',resetMotion);redraw();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-tags" data-tag-input>
 <div className="ds-label-row">
  <label className="ds-label" htmlFor="project-tag">Project tags</label>
  <div className="ds-capacity"><span className="ds-slots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span className="ds-count" aria-label="0 of 5 tags">0 / 5</span></div>
 </div>
 <form className="ds-form" noValidate>
  <div className="ds-field">
   <canvas className="ds-material" aria-hidden="true"></canvas>
   <span className="ds-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h7.5a2 2 0 0 1 1.4.6l7.5 7.5a2 2 0 0 1 0 2.8l-5.5 5.5a2 2 0 0 1-2.8 0l-7.5-7.5a2 2 0 0 1-.6-1.4z" /><circle cx="8.3" cy="8.3" r="1.25" /></svg></span>
   <span className="ds-divider" aria-hidden="true"></span>
   <input id="project-tag" name="tag" type="text" maxLength="24" autoComplete="off" placeholder="e.g. Research" aria-describedby="tag-hint" aria-invalid="false" />
  </div>
  <button className="ds-add" type="submit"><canvas className="ds-material" aria-hidden="true"></canvas><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add</button>
 </form>
 <p id="tag-hint" className="ds-hint">Press <kbd className="ds-key">Enter</kbd> to add a tag.</p>
 <ul className="ds-list" aria-label="Current tags"></ul>
 <span className="ds-sr" role="status" aria-live="polite"></span>
</section>
    </div>
  );
}

export default TagInput;
