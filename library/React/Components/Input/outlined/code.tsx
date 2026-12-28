/**
 * OutlinedInput — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material outlined email input with recessed well, live validation, aria-invalid/aria-describedby states, semantic error message, and beveled submit button.
 */
import { useEffect, useRef } from 'react';

export interface OutlinedInputProps {
  className?: string;
}

const COMPONENT_CSS = `:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#222;--well:#1b1b1b;--hover:#303030;--border:#3d3d3d;--control:#686868;--edge:#ffffff12;--shadow:#00000065;--ink:#ededed;--muted:#b0b0b0;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--primary-inset:#ffffff90;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eaeaea;--border:#d5d5d5;--control:#848484;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--primary-inset:#ffffff19}}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:var(--page);color:var(--ink);padding:20px;font-family:"Space Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,input{font:inherit}button{cursor:pointer}button:focus-visible{outline:2px solid var(--focus);outline-offset:4px}[hidden]{display:none!important}
:root{--error:#e99da7;--success:#c0d69c;--field-rim:#606060;--field-hi:#373737;--field-lo:#202020}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){--error:#a52736;--success:#466229;--field-rim:#8c8c8c;--field-hi:#fff;--field-lo:#eee}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){--error:#a52736;--success:#466229;--field-rim:#8c8c8c;--field-hi:#fff;--field-lo:#eee}}
.ds-email{width:min(100%,424px)}
.ds-label{display:block;margin:0 0 10px 2px;font-size:15px;font-weight:700;letter-spacing:-.025em}
.ds-field{position:relative;isolation:isolate;display:flex;align-items:center;gap:14px;min-height:65px;padding:0 14px 0 15px;border:1px solid var(--field-rim);border-radius:10px;background:linear-gradient(165deg,var(--field-hi),var(--field-lo) 74%);box-shadow:inset 0 1px 1px var(--edge),inset 0 -2px 4px var(--shadow),0 2px 3px var(--shadow);transition:border-color .24s,box-shadow .24s;overflow:hidden}
.ds-field::after{content:"";position:absolute;inset:3px;border:1px solid var(--edge);border-radius:7px;pointer-events:none;z-index:-1}
.ds-field:focus-within{border-color:var(--focus);box-shadow:inset 0 1px 1px var(--edge),inset 0 -2px 4px var(--shadow),0 0 0 2px var(--edge),0 3px 12px -7px var(--shadow)}
.ds-field[data-state=invalid]{border-color:var(--error)}
.ds-field[data-state=valid]{border-color:var(--field-rim)}
.ds-material{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);z-index:-1;border-radius:inherit;pointer-events:none}
.ds-envelope{display:flex;align-items:center;justify-content:center;width:23px;flex:none;color:var(--muted);transition:color .24s}
.ds-envelope svg{width:23px;height:23px;stroke-width:1.35}
.ds-field:focus-within .ds-envelope{color:var(--ink)}
.ds-divider{height:25px;width:1px;flex:none;background:var(--border);box-shadow:1px 0 var(--edge)}
.ds-field input{appearance:none;outline:none;border:0;background:transparent;color:var(--ink);width:100%;min-width:0;padding:17px 0;font-family:"DM Mono",Consolas,monospace;font-size:16px;font-weight:400;letter-spacing:-.045em;line-height:1.35;caret-color:var(--focus)}
.ds-field input::placeholder{color:var(--muted);opacity:.8}
.ds-field input:autofill{box-shadow:0 0 0 1000px var(--field-lo) inset;color:var(--ink)}
.ds-indicator{display:grid;place-items:center;position:relative;flex:none;width:24px;height:24px;opacity:0;transform:scale(.87);transition:opacity .2s,transform .24s var(--ease);color:var(--success)}
.ds-indicator svg{position:absolute;inset:0;width:24px;height:24px;stroke-width:1.5}
.ds-indicator .ds-invalid-symbol{display:none}
.ds-field[data-state=invalid] .ds-indicator{color:var(--error)}
.ds-field[data-state=invalid] .ds-invalid-symbol{display:block}
.ds-field[data-state=invalid] .ds-valid-symbol{display:none}
.ds-field[data-state=valid] .ds-indicator,.ds-field[data-state=invalid] .ds-indicator{opacity:1;transform:scale(1)}
.ds-hint{display:flex;align-items:flex-start;gap:6px;margin:10px 2px 0;min-height:20px;color:var(--muted);font-size:13px;line-height:20px;letter-spacing:-.01em}
.ds-error{color:var(--error)}
.ds-actions{margin-top:17px;display:flex;align-items:center;gap:13px;min-height:49px}
.ds-cta{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;min-height:49px;padding:0 15px;gap:14px;flex:none;white-space:nowrap;overflow:hidden;border:1px solid var(--primary-rim);border-top-color:var(--primary-edge);border-radius:9px;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);box-shadow:0 1px 0 var(--primary-rim),0 4px 9px var(--shadow),inset 0 1px 0 var(--primary-inset);font-family:"Space Grotesk",system-ui,sans-serif;font-size:15px;font-weight:700;letter-spacing:-.035em;transition:transform .24s var(--ease),box-shadow .24s}
.ds-cta:active{transform:scale(.97);box-shadow:0 1px 2px var(--shadow),inset 0 2px 3px #00000025}
.ds-arrow{width:16px;height:16px;flex:none;transition:transform .24s var(--ease)}
.ds-status{font-size:13px;color:var(--success);line-height:1.4}
.ds-status:not(:empty){animation:ds-appear .24s var(--ease) both}
@keyframes ds-appear{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
@media(hover:hover) and (pointer:fine){.ds-field:hover{border-color:var(--control)}.ds-field:focus-within:hover{border-color:var(--focus)}.ds-field[data-state=invalid]:hover{border-color:var(--error)}.ds-cta:hover .ds-arrow{transform:translateX(2px)}}
@media(max-width:400px){body{padding:16px}.ds-field{gap:10px;padding:0 11px;min-height:60px}.ds-field input{font-size:16px}.ds-envelope{width:19px}.ds-envelope svg{width:19px;height:19px}.ds-indicator{width:20px;height:20px}.ds-indicator svg{width:20px;height:20px}.ds-cta{padding:0 13px;gap:10px}.ds-actions{gap:10px}}
@media(max-width:320px){.ds-actions{flex-wrap:wrap;gap:8px}.ds-field{gap:8px}}
@media(prefers-reduced-motion:reduce){.ds-email *,.ds-email *::before,.ds-email *::after{animation:none!important;transition:none!important}.ds-cta:active{transform:none}}`;

export function OutlinedInput({ className = '' }: OutlinedInputProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const form=rootEl.querySelector('[data-email-demo]'),input=form.elements.email,field=form.querySelector('.ds-field'),helper=form.querySelector('#work-email-help'),error=form.querySelector('#work-email-error'),status=form.querySelector('[data-email-status]'),button=form.querySelector('.ds-cta'),root=document.documentElement,canvases=[...form.querySelectorAll('canvas')],motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)');
     let checked=false;
     function validate(showSuccess=false){
       const message=input.validity.valueMissing?'Enter your work email.':input.validity.typeMismatch?'Use an address like you@studio.com.':'';
       field.dataset.state=message?'invalid':showSuccess?'valid':'idle';
       input.setAttribute('aria-invalid',String(!!message));helper.hidden=!!message;error.hidden=!message;error.textContent=message;
       status.textContent=!message&&showSuccess?'Email looks good.':'';
       return !message;
     }
     form.addEventListener('submit',e=>{e.preventDefault();checked=true;const valid=validate(true);pulse(button.querySelector('canvas'));pulse(field.querySelector('canvas'));if(!valid)input.focus();});
     input.addEventListener('input',()=>{status.textContent='';if(checked&&input.getAttribute('aria-invalid')==='true'){validate();}else{checked=false;field.dataset.state='idle';input.setAttribute('aria-invalid','false');error.hidden=true;helper.hidden=false;error.textContent='';}});
     input.addEventListener('focus',()=>pulse(field.querySelector('canvas')));
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.min(1,Math.max(0,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const cache=new WeakMap(),active=new Map();let raf=0;
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!ctx||!w||!h)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),primary=canvas.parentElement===button,pitch=primary?5.7:6.2;let rec=cache.get(canvas);
      if(!rec||rec.w!==w||rec.h!==h||rec.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      const tone=primary?(dark()?48:230):(dark()?230:55),front=-.18+p*1.6,travel=Math.sin(p*Math.PI);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(primary?'5.5px':'5.8px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of rec.cells){
       const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.91-.65*u+.08*Math.sin(u*9)))/.25,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.15,2))*travel;
       const edge=Math.pow(Math.abs(v-.5)*2,1.4),corner=Math.exp(-Math.pow((u-.88)/.29,2)),mask=primary?.22+.78*edge:.13+.87*edge;
       const a=(.018+(primary?.43:.36)*curve*(primary?1:corner)+.36*wave)*mask*(.35+.65*q.n);
       if(q.n>.68&&a>.16){ctx.fillStyle=rgba(tone,a*.15);ctx.fillRect(q.x-2,q.y-2,4,4);}ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);
      }
     }
     function redraw(){for(const c of canvases)draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!form.isConnected){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/520);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
     if('ResizeObserver'in window)new ResizeObserver(redraw).observe(form);else window.addEventListener('resize',redraw);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['class','data-theme']});system.addEventListener?.('change',redraw);
     function resetMotion(){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}
     motion.addEventListener?.('change',resetMotion);document.addEventListener('visibilitychange',resetMotion);redraw();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <form className="ds-email" data-email-demo noValidate>
 <label className="ds-label" htmlFor="work-email">Work email</label>
 <div className="ds-field" data-state="idle">
  <canvas className="ds-material" aria-hidden="true"></canvas>
  <span className="ds-envelope" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.7" /><path d="m4 7 7 5.5a1.6 1.6 0 0 0 2 0L20 7" /></svg></span>
  <span className="ds-divider" aria-hidden="true"></span>
  <input id="work-email" name="email" type="email" required autoComplete="email" inputmode="email" autocapitalize="none" spellCheck="false" placeholder="you@studio.com" aria-describedby="work-email-help work-email-error" aria-invalid="false" />
  <span className="ds-indicator" aria-hidden="true"><svg className="ds-valid-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.7 2.7L16 9" /></svg><svg className="ds-invalid-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7.8v5.1M12 16.1h.01" /></svg></span>
 </div>
 <p id="work-email-help" className="ds-hint">Used for project notifications.</p>
 <p id="work-email-error" className="ds-hint ds-error" role="alert" hidden></p>
 <div className="ds-actions">
  <button type="submit" className="ds-cta"><canvas className="ds-material" aria-hidden="true"></canvas><span>Check email</span><svg className="ds-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></button>
  <span className="ds-status" data-email-status role="status"></span>
 </div>
</form>
    </div>
  );
}

export default OutlinedInput;
