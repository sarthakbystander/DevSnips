/**
 * UsageMeter — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material plan-usage panel with four segmented quota meters, DM Mono compact/exact readouts, near-limit warning states, MutationObserver hydration, Details toggle, and usage-refresh / usage-upgrade custom events.
 */
import { useEffect, useRef } from 'react';

export interface UsageMeterProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-usage{
 color-scheme:light;
 --page:#f5f5f5;--surface:#fff;--raised:#f9f9f9;--recess:#f0f0f0;
 --ink:#242424;--muted:#6d6d6d;--subtle:#848484;--border:#dedede;
 --edge:#ffffffcc;--shadow:#00000012;--focus:#424242;
 --track:#d5d5d5;--track-base:#e7e7e7;--fill-top:#646464;--fill-bottom:#414141;
 --warning:#91602e;--warning-fill-top:#ad7b46;--warning-fill-bottom:#865625;
 --mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1);
 font-family:"Space Grotesk",system-ui,sans-serif;
 color:var(--ink);
 width:min(100%,580px);background:var(--surface);
 border:1px solid var(--border);border-radius:12px;
 box-shadow:0 4px 15px var(--shadow),inset 0 1px 0 var(--edge);
 overflow:hidden;box-sizing:border-box;
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-usage:not(.light):not([data-theme="light"]){
  color-scheme:dark;
  --page:#181818;--surface:#242424;--raised:#2a2a2a;--recess:#1c1c1c;
  --ink:#ededed;--muted:#a2a2a2;--subtle:#858585;--border:#383838;
  --edge:#ffffff0a;--shadow:#0000003d;--focus:#bdbdbd;
  --track:#393939;--track-base:#282828;--fill-top:#d4d4d4;--fill-bottom:#a7a7a7;
  --warning:#e0b48a;--warning-fill-top:#cda87f;--warning-fill-bottom:#ab8263;
 }
}
:is(.dark,[data-theme="dark"]) .ds-usage,
.ds-usage:is(.dark,[data-theme="dark"]){
 color-scheme:dark;
 --page:#181818;--surface:#242424;--raised:#2a2a2a;--recess:#1c1c1c;
 --ink:#ededed;--muted:#a2a2a2;--subtle:#858585;--border:#383838;
 --edge:#ffffff0a;--shadow:#0000003d;--focus:#bdbdbd;
 --track:#393939;--track-base:#282828;--fill-top:#d4d4d4;--fill-bottom:#a7a7a7;
 --warning:#e0b48a;--warning-fill-top:#cda87f;--warning-fill-bottom:#ab8263;
}
.ds-usage *,.ds-usage *::before,.ds-usage *::after{box-sizing:border-box}
.ds-usage :where(button){font:inherit;color:inherit;cursor:pointer}
.ds-usage button:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.ds-usage [hidden]{display:none!important}
.ds-usage-header{
 display:flex;align-items:flex-start;justify-content:space-between;gap:12px;
 padding:19px 22px 17px;background:linear-gradient(150deg,var(--raised),var(--surface) 85%);
 border-bottom:1px solid var(--border);
}
.ds-header-text{min-width:0}
.ds-eyebrow{font:10px/1.25 var(--mono);color:var(--subtle);margin:0 0 5px;}
.ds-usage h2{font-size:21px;letter-spacing:-.045em;line-height:1.2;font-weight:700;margin:0 0 4px;}
.ds-cycle{font:11px/1.55 var(--mono);color:var(--muted);margin:0;letter-spacing:-.035em;}
.ds-header-actions{display:flex;align-items:center;gap:8px;}
.ds-plan{font:11px var(--mono);color:var(--ink);background:var(--recess);border:1px solid var(--border);border-radius:6px;padding:6px 8px;box-shadow:inset 0 1px 1px var(--shadow);}
.ds-refresh{
 width:33px;height:33px;display:grid;place-items:center;border:1px solid var(--border);border-radius:7px;
 color:var(--muted);background:var(--raised);box-shadow:inset 0 1px 0 var(--edge),0 1px 3px var(--shadow);
 transition:color .2s,border-color .2s,transform .2s,box-shadow .2s;
}
.ds-refresh:hover{color:var(--ink);border-color:var(--focus)}
.ds-refresh:active{transform:scale(.95);box-shadow:inset 0 1px 3px var(--shadow)}
.ds-refresh-icon{display:block;width:13px;height:13px;border:1.45px solid currentColor;border-right-color:transparent;border-radius:50%;position:relative;transform:rotate(-28deg)}
.ds-refresh-icon::after{content:"";position:absolute;right:-1.4px;top:-1.5px;width:5px;height:5px;border:solid currentColor;border-width:1.45px 1.45px 0 0;transform:rotate(14deg);}
.ds-refresh.spinning .ds-refresh-icon{animation:ds-spin .55s var(--ease) both;}
@keyframes ds-spin{from{transform:rotate(-28deg)}to{transform:rotate(332deg)}}
.ds-meter-list{list-style:none;margin:0;padding:0 22px}
.ds-meter-row{padding:17px 0 16px;position:relative;}
.ds-meter-row+.ds-meter-row{border-top:1px solid var(--border);}
.ds-meter-info{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;}
.ds-meter-name{font-size:13px;font-weight:700;line-height:1.3;letter-spacing:-.02em;margin:0;}
.ds-meter-values{display:flex;align-items:baseline;gap:11px;white-space:nowrap;color:var(--muted);font:11px/1.35 var(--mono);letter-spacing:-.035em;}
.ds-compact-count{color:var(--muted);font-size:11px}
.ds-meter-values strong{font-weight:400;color:var(--ink);}
.ds-meter-percent{font:400 12px/1.2 var(--mono);color:var(--ink);letter-spacing:-.04em;min-width:31px;text-align:right;}
.ds-meter-row.near .ds-meter-percent{color:var(--warning);}
.ds-meter-track{
 height:17px;background:var(--recess);border:1px solid var(--border);border-radius:5px;
 box-shadow:inset 0 1px 3px var(--shadow);padding:2px;overflow:hidden;
}
.ds-segment-rail{
 width:100%;height:100%;position:relative;border-radius:3px;overflow:hidden;
 background:var(--track);
 mask-image:repeating-linear-gradient(to right,#000 0,#000 calc(2.5% - 1.8px),transparent calc(2.5% - 1.8px),transparent 2.5%);
 -webkit-mask-image:repeating-linear-gradient(to right,#000 0,#000 calc(2.5% - 1.8px),transparent calc(2.5% - 1.8px),transparent 2.5%);
}
.ds-meter-fill{
 position:absolute;inset:0 auto 0 0;width:0%;border-radius:2px 1px 1px 2px;overflow:hidden;
 background:linear-gradient(180deg,var(--fill-top),var(--fill-bottom));
 transition:width .70s var(--ease);box-shadow:inset 0 1px 0 #ffffff33;
}
.ds-meter-fill::before{
 content:"";position:absolute;inset:0;pointer-events:none;
 background:radial-gradient(circle at 1px 1px,#00000027 .45px,transparent .7px) 0 0/3px 3px;
 opacity:.75;
}
.ds-meter-fill::after{
 content:"";position:absolute;top:0;bottom:0;width:24px;right:0;opacity:.7;pointer-events:none;
 background:linear-gradient(90deg,transparent,#ffffff22);
}
.ds-meter-row.near .ds-meter-fill{background:linear-gradient(180deg,var(--warning-fill-top),var(--warning-fill-bottom));}
.ds-meter-row.refresh-wave .ds-meter-fill::after{animation:ds-scan .64s var(--ease) both;}
@keyframes ds-scan{0%{right:100%;opacity:0}14%{opacity:.8}100%{right:0;opacity:.15}}
.ds-meter-note,.ds-meter-remaining{
 display:flex;align-items:center;gap:6px;margin:9px 0 0;font-size:11px;line-height:1.45;color:var(--muted);
}
.ds-meter-note{margin-top:7px;font-size:10.5px;gap:5px;color:var(--warning)}
.ds-warning-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none;}
.ds-upgrade{
 appearance:none;padding:0;background:none;border:none;color:inherit;font:inherit;
 text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--warning) 60%,transparent);text-underline-offset:3px;
}
.ds-upgrade:hover{text-decoration-color:var(--warning);}
.ds-meter-remaining{display:grid;gap:7px;padding:8px 0 1px;margin:8px 0 0;border-top:1px solid var(--border);font-family:var(--mono);font-size:10px;letter-spacing:-.025em;}
.ds-meter-remaining>div{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ds-meter-remaining [data-meter-exact],.ds-meter-remaining [data-meter-remaining]{color:var(--ink);}
.ds-usage-footer{
 display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
 border-top:1px solid var(--border);padding:10px 22px;background:var(--raised);
}
.ds-usage-footer p{font-size:11px;color:var(--muted);line-height:1.5;margin:0;flex:1;min-width:0;}
.ds-details{
 display:flex;align-items:center;gap:7px;padding:7px 0;border:0;background:none;
 font-size:11px;font-weight:700;color:var(--ink);white-space:nowrap;
}
.ds-detail-arrow{width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(-45deg);transition:transform .2s var(--ease);}
.ds-details[aria-expanded=true] .ds-detail-arrow{transform:rotate(45deg);}
.ds-sr{position:absolute!important;width:1px;height:1px;margin:-1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap;}
@media(max-width:500px){
 .ds-usage-header{padding:17px 15px 15px}.ds-meter-list{padding:0 15px}.ds-usage-footer{padding:12px 15px;}
 .ds-meter-info{align-items:flex-start;gap:6px}
 .ds-meter-values{gap:6px;font-size:10px;flex-wrap:wrap;justify-content:flex-end;white-space:normal;text-align:right}
 .ds-meter-name{font-size:12px;max-width:47%}
 .ds-meter-percent{font-size:11px;}
 .ds-cycle{font-size:10px}
 .ds-meter-row{padding:15px 0}
 .ds-segment-rail{mask-image:repeating-linear-gradient(to right,#000 0,#000 calc(3.333% - 1.5px),transparent calc(3.333% - 1.5px),transparent 3.333%);-webkit-mask-image:repeating-linear-gradient(to right,#000 0,#000 calc(3.333% - 1.5px),transparent calc(3.333% - 1.5px),transparent 3.333%);}
}
@media(max-width:440px){
 .ds-meter-values{gap:7px;white-space:nowrap;flex-wrap:nowrap}
 .ds-compact-count{font-size:10px}
 .ds-meter-percent{font-size:11px;min-width:27px}
 .ds-meter-name{max-width:50%;font-size:12px}
}
@media(prefers-reduced-motion:reduce){.ds-usage *,.ds-usage *::before,.ds-usage *::after{animation:none!important;transition:none!important;}}`;

export function UsageMeter({ className = '' }: UsageMeterProps) {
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
     const meters=[...root.querySelectorAll('[data-meter]')];
     const refresh=root.querySelector('[data-usage-refresh]');
     const updated=root.querySelector('[data-usage-updated]');
     const details=root.querySelector('[data-usage-details]');
     const status=root.querySelector('[data-usage-status]');
     const motion=matchMedia('(prefers-reduced-motion: reduce)');
     const fmt=new Intl.NumberFormat('en-US');
     const compact=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2});
     const percentString=v=>Math.round(v)+'%';
     let showingDetails=false;
     function read(meter){
      const used=Number(meter.dataset.used),limit=Number(meter.dataset.limit);
      return {used:Number.isFinite(used)?Math.max(0,used):0,limit:Number.isFinite(limit)&&limit>0?limit:100,unit:meter.dataset.unit||'',name:meter.dataset.name||'Usage'};
     }
     function update(meter,animate=false){
      const data=read(meter),ratio=data.used/data.limit*100,percent=Math.max(0,Math.min(100,ratio));
      const near=ratio>=90;
      const unitSuffix=data.unit==='GB'?' GB':data.unit==='minutes'?' min':'';
      meter.querySelector('[data-meter-compact]').textContent=compact.format(data.used)+' / '+compact.format(data.limit)+unitSuffix;
      meter.querySelector('[data-meter-exact]').textContent=fmt.format(data.used)+' / '+fmt.format(data.limit)+' '+data.unit;
      meter.querySelector('[data-meter-percent]').textContent=percentString(ratio);
      const bar=meter.querySelector('[role="progressbar"]');
      bar.setAttribute('aria-valuemax',String(data.limit));
      bar.setAttribute('aria-valuenow',String(Math.min(data.used,data.limit)));
      bar.setAttribute('aria-valuetext',fmt.format(data.used)+' of '+fmt.format(data.limit)+' '+data.unit+' used, '+Math.round(ratio)+' percent');
      meter.classList.toggle('near',near);
      const note=meter.querySelector('[data-meter-note]');
      note.hidden=!near;
      note.querySelector('[data-warning-text]').textContent=ratio>=100?'Limit reached':'Near limit';
      meter.querySelector('[data-meter-remaining]').textContent=fmt.format(Math.max(0,data.limit-data.used))+' '+data.unit;
      const fill=meter.querySelector('[data-meter-fill]');
      const establish=()=>fill.style.width=percent+'%';
      if(animate&&!motion.matches)requestAnimationFrame(()=>requestAnimationFrame(establish));else establish();
     }
     meters.forEach(meter=>update(meter,true));
     refresh.addEventListener('click',()=>{
      refresh.classList.remove('spinning');void refresh.offsetWidth;refresh.classList.add('spinning');
      // Host can update data-used and data-limit in response to this local event.
      root.dispatchEvent(new CustomEvent('usage-refresh',{bubbles:true}));
      meters.forEach(meter=>{
       update(meter);
       meter.classList.remove('refresh-wave');void meter.offsetWidth;
       meter.classList.add('refresh-wave');
      });
      updated.textContent='Refreshed just now';
      status.textContent='Displayed usage refreshed.';
     });
     refresh.addEventListener('animationend',()=>refresh.classList.remove('spinning'));
     details.addEventListener('click',()=>{
      showingDetails=!showingDetails;details.setAttribute('aria-expanded',String(showingDetails));
      details.firstChild.textContent=showingDetails?'Hide details':'Details';
      meters.forEach(meter=>meter.querySelector('.ds-meter-remaining').hidden=!showingDetails);
     });
     root.querySelectorAll('[data-usage-upgrade]').forEach(button=>button.addEventListener('click',()=>{
      // Integrating billing pages may provide the actual upgrade flow.
      root.dispatchEvent(new CustomEvent('usage-upgrade',{bubbles:true,detail:read(button.closest('[data-meter]'))}));
     }));
     // React to externally supplied quota data, without simulating a network response.
     if('MutationObserver'in window){
      const observer=new MutationObserver(entries=>{for(const entry of entries)update(entry.target);});
      meters.forEach(meter=>observer.observe(meter,{attributes:true,attributeFilter:['data-used','data-limit','data-unit']}));
     }
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-usage" data-usage-meter aria-labelledby="usage-meter-heading">
 <header className="ds-usage-header">
  <div className="ds-header-text">
   <h2 id="usage-meter-heading">Plan usage</h2>
   <p className="ds-cycle">Aug 1 – 31, 2026<span className="ds-sr" data-usage-updated>Updated 4 minutes ago</span></p>
  </div>
  <div className="ds-header-actions"><span className="ds-plan">Pro</span><button type="button" className="ds-refresh" data-usage-refresh aria-label="Refresh usage data"><span className="ds-refresh-icon" aria-hidden="true"></span></button></div>
 </header>
 <ul className="ds-meter-list" aria-label="Usage by resource">
 <li className="ds-meter-row" data-meter data-name="Bandwidth" data-used="812" data-limit="1000" data-unit="GB">
  <div className="ds-meter-info"><p className="ds-meter-name">Bandwidth</p><div className="ds-meter-values"><span className="ds-compact-count" data-meter-compact>812 / 1K GB</span><span className="ds-meter-percent" data-meter-percent>81%</span></div></div>
  <div className="ds-meter-track" role="progressbar" aria-label="Bandwidth" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="812" aria-valuetext="812 of 1,000 GB used, 81 percent"><div className="ds-segment-rail"><div className="ds-meter-fill" data-meter-fill></div></div></div>
  <p className="ds-meter-note" data-meter-note hidden><span className="ds-warning-dot" aria-hidden="true"></span><span data-warning-text>Near limit</span> · <button type="button" className="ds-upgrade" data-usage-upgrade>Upgrade</button></p>
  <div className="ds-meter-remaining" hidden><div><span>Used</span><span data-meter-exact>812 / 1,000 GB</span></div><div><span>Remaining</span><span data-meter-remaining>188 GB</span></div></div>
 </li>
 <li className="ds-meter-row" data-meter data-name="Function invocations" data-used="8214930" data-limit="10000000" data-unit="invocations">
  <div className="ds-meter-info"><p className="ds-meter-name">Function invocations</p><div className="ds-meter-values"><span className="ds-compact-count" data-meter-compact>8.21M / 10M</span><span className="ds-meter-percent" data-meter-percent>82%</span></div></div>
  <div className="ds-meter-track" role="progressbar" aria-label="Function invocations" aria-valuemin="0" aria-valuemax="10000000" aria-valuenow="8214930" aria-valuetext="8,214,930 of 10,000,000 invocations used, 82 percent"><div className="ds-segment-rail"><div className="ds-meter-fill" data-meter-fill></div></div></div>
  <p className="ds-meter-note" data-meter-note hidden><span className="ds-warning-dot" aria-hidden="true"></span><span data-warning-text>Near limit</span> · <button type="button" className="ds-upgrade" data-usage-upgrade>Upgrade</button></p>
  <div className="ds-meter-remaining" hidden><div><span>Used</span><span data-meter-exact>8,214,930 / 10,000,000 invocations</span></div><div><span>Remaining</span><span data-meter-remaining>1,785,070 invocations</span></div></div>
 </li>
 <li className="ds-meter-row near" data-meter data-name="Image optimization" data-used="9412" data-limit="10000" data-unit="transformations">
  <div className="ds-meter-info"><p className="ds-meter-name">Image optimization</p><div className="ds-meter-values"><span className="ds-compact-count" data-meter-compact>9.41K / 10K</span><span className="ds-meter-percent" data-meter-percent>94%</span></div></div>
  <div className="ds-meter-track" role="progressbar" aria-label="Image optimization" aria-valuemin="0" aria-valuemax="10000" aria-valuenow="9412" aria-valuetext="9,412 of 10,000 transformations used, 94 percent"><div className="ds-segment-rail"><div className="ds-meter-fill" data-meter-fill></div></div></div>
  <p className="ds-meter-note" data-meter-note><span className="ds-warning-dot" aria-hidden="true"></span><span data-warning-text>Near limit</span> · <button type="button" className="ds-upgrade" data-usage-upgrade>Upgrade</button></p>
  <div className="ds-meter-remaining" hidden><div><span>Used</span><span data-meter-exact>9,412 / 10,000 transformations</span></div><div><span>Remaining</span><span data-meter-remaining>588 transformations</span></div></div>
 </li>
 <li className="ds-meter-row" data-meter data-name="Build execution" data-used="187" data-limit="6000" data-unit="minutes">
  <div className="ds-meter-info"><p className="ds-meter-name">Build execution</p><div className="ds-meter-values"><span className="ds-compact-count" data-meter-compact>187 / 6K min</span><span className="ds-meter-percent" data-meter-percent>3%</span></div></div>
  <div className="ds-meter-track" role="progressbar" aria-label="Build execution" aria-valuemin="0" aria-valuemax="6000" aria-valuenow="187" aria-valuetext="187 of 6,000 minutes used, 3 percent"><div className="ds-segment-rail"><div className="ds-meter-fill" data-meter-fill></div></div></div>
  <p className="ds-meter-note" data-meter-note hidden><span className="ds-warning-dot" aria-hidden="true"></span><span data-warning-text>Near limit</span> · <button type="button" className="ds-upgrade" data-usage-upgrade>Upgrade</button></p>
  <div className="ds-meter-remaining" hidden><div><span>Used</span><span data-meter-exact>187 / 6,000 minutes</span></div><div><span>Remaining</span><span data-meter-remaining>5,813 minutes</span></div></div>
 </li>
 </ul>
 <footer className="ds-usage-footer">
  <p>Resets in 8 days.<span className="ds-sr"> Usage is measured across all projects in this team.</span></p>
  <button className="ds-details" type="button" data-usage-details aria-expanded="false">Details<span className="ds-detail-arrow" aria-hidden="true"></span></button>
 </footer>
 <span className="ds-sr" data-usage-status role="status" aria-live="polite"></span>
</section>
    </div>
  );
}

export default UsageMeter;
