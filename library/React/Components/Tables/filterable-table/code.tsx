/**
 * FilterableTable — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material responsive filterable table with multi-facet filter controls, live count status, DM Mono numeric columns, and empty state.
 */
import { useEffect, useRef } from 'react';

export interface FilterableTableProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{color-scheme:dark;--page:#181818;--surface:#242424;--top:#2d2d2d;--bottom:#222;--well:#1c1c1c;--hover:#303030;--border:#3d3d3d;--control:#6b6b6b;--edge:#ffffff12;--shadow:#00000060;--ink:#ededed;--muted:#b0b0b0;--quiet:#a2a2a2;--focus:#e5e5e5;--primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;--critical:#ef9aa4;--high:#e5b283;--medium:#d9c78a;--green:#b9d894;--mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eee;--border:#d5d5d5;--control:#858585;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--quiet:#6c6c6c;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--critical:#a52736;--high:#89541e;--medium:#78651e;--green:#577839}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;--page:#f5f5f5;--surface:#fff;--top:#fff;--bottom:#efefef;--well:#f2f2f2;--hover:#eee;--border:#d5d5d5;--control:#858585;--edge:#ffffffc0;--shadow:#00000020;--ink:#242424;--muted:#5e5e5e;--quiet:#6c6c6c;--focus:#292929;--primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;--critical:#a52736;--high:#89541e;--medium:#78651e;--green:#577839}}body{margin:0;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--page);color:var(--ink);-webkit-font-smoothing:antialiased}
button,select{font:inherit;color:inherit;}button{cursor:pointer}button:focus-visible,select:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
[hidden]{display:none!important}
.ds-shell{width:min(100%,1010px);min-width:0;border:1px solid var(--border);border-radius:12px;background:var(--surface);box-shadow:0 18px 34px -25px var(--shadow),0 2px 6px var(--shadow),inset 0 1px 0 var(--edge);position:relative;}
.ds-toolbar{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:11px;padding:13px 15px;border-radius:11px 11px 0 0;background:linear-gradient(158deg,var(--top),var(--bottom));border-bottom:1px solid var(--border);}
.ds-toolbar-ink{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;}
.ds-filters{display:flex;flex-wrap:wrap;align-items:center;gap:7px;min-width:0;}
.ds-filter{position:relative;width:153px;min-width:0;}
.ds-filter[data-filter=category]{width:166px;}
.ds-filter-trigger,.ds-native select{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;isolation:isolate;width:100%;height:37px;padding:0 11px;border:1px solid var(--control);border-radius:7px;background:var(--well);box-shadow:inset 0 1px 3px var(--shadow),0 1px 0 var(--edge);color:var(--ink);font-size:12px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;transition:border-color .22s,color .22s,box-shadow .22s;}
.ds-filter-trigger span{overflow:hidden;text-overflow:ellipsis;min-width:0}
.ds-filter-trigger::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:6px;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));opacity:0;transition:opacity .24s;}
.ds-filter-trigger[data-chosen=true]{color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 2px 5px var(--shadow)}
.ds-filter-trigger[data-chosen=true]::before{opacity:1}
.ds-filter-trigger canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:6px;opacity:.55;transition:opacity .24s;}
.ds-filter-trigger[data-chosen=true] canvas{opacity:1;}
.ds-filter-trigger[aria-expanded=true]{border-color:var(--focus)}
.ds-filter-chevron{width:6px;height:6px;border-right:1.3px solid currentColor;border-bottom:1.3px solid currentColor;transform:translateY(-1px) rotate(45deg);transition:transform .23s var(--ease);flex:none;color:inherit}
.ds-filter-trigger[aria-expanded=true] .ds-filter-chevron{transform:translateY(2px) rotate(225deg);}
.ds-native{display:none;position:relative;}
.ds-native select option{color:var(--ink);background:var(--surface);}
.ds-native select{appearance:none;display:block;padding-right:27px;font-size:16px;font-weight:400;letter-spacing:-.04em}
.ds-native .ds-filter-chevron{position:absolute;right:12px;top:50%;transform:translateY(-70%) rotate(45deg);pointer-events:none}
.ds-native select[data-chosen=true]{background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge)}
.ds-native:has(select[data-chosen=true]) .ds-filter-chevron{color:var(--primary-ink)}
.ds-options{position:absolute;left:0;top:calc(100% + 7px);min-width:100%;width:max-content;max-width:212px;z-index:10;padding:5px;border:1px solid var(--control);border-radius:9px;background:linear-gradient(158deg,var(--top),var(--surface));box-shadow:0 12px 27px var(--shadow),inset 0 1px 0 var(--edge);transform-origin:top left;animation:ds-menu-in .20s var(--ease);}
.ds-options button{display:flex;align-items:center;justify-content:space-between;gap:13px;width:100%;min-height:35px;padding:0 9px;border:1px solid transparent;border-radius:5px;background:transparent;text-align:left;white-space:nowrap;font-size:12px;color:var(--muted);letter-spacing:-.015em;}
.ds-options button:hover,.ds-options button:focus-visible{outline:none;border-color:var(--border);background:var(--hover);color:var(--ink)}
.ds-options button[aria-selected=true]{color:var(--ink);font-weight:700;background:var(--well);border-color:var(--border)}
.ds-options button i{width:6px;height:10px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);opacity:0;margin-right:3px}
.ds-options button[aria-selected=true] i{opacity:1}
@keyframes ds-menu-in{from{opacity:0;transform:translateY(-3px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
.ds-meta{display:flex;flex:none;align-items:center;justify-content:flex-end;gap:10px;min-height:37px;}
.ds-count{font:11px/1.3 var(--mono);white-space:nowrap;color:var(--muted);letter-spacing:-.03em;}
.ds-reset{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 8px;border:1px solid var(--border);border-radius:6px;background:linear-gradient(158deg,var(--top),var(--bottom));color:var(--ink);font-size:11px;font-weight:700;letter-spacing:-.02em;box-shadow:inset 0 1px 0 var(--edge);transition:transform .24s var(--ease),opacity .24s;white-space:nowrap;}
.ds-reset i{width:9px;height:9px;border:1.3px solid currentColor;border-right-color:transparent;border-radius:50%;position:relative;transform:rotate(-20deg)}
.ds-reset i::after{content:"";position:absolute;right:-2px;top:-1px;border-top:3px solid currentColor;border-left:3px solid transparent;width:0;height:0;}
.ds-reset:disabled{opacity:.48;cursor:default}
.ds-reset:not(:disabled):active{transform:scale(.96)}
.ds-table{width:100%;border-collapse:collapse;table-layout:auto;text-align:left;}
.ds-table thead{background:var(--well);border-bottom:1px solid var(--border);}
.ds-table th{font:11px/1.3 var(--mono);font-weight:400;letter-spacing:-.035em;white-space:nowrap;text-align:left;color:var(--muted);padding:12px 12px;}
.ds-table th:first-child,.ds-task td:first-child{padding-left:16px}
.ds-table th:last-child,.ds-task td:last-child{padding-right:16px}
.ds-task td{padding:10px 12px;border-bottom:1px solid var(--border);vertical-align:middle;color:var(--muted);font-size:12px;letter-spacing:-.015em;white-space:nowrap;transition:background-color .22s;}
.ds-task:last-child td{border-bottom:0;}
@media(hover:hover) and (pointer:fine){.ds-task:hover td{background:var(--hover)}}
.ds-task.returning{animation:row-in .24s ease both;animation-delay:calc(var(--i,0)*22ms)}
@keyframes row-in{from{opacity:.2;transform:translateY(2px)}to{opacity:1;transform:translateY(0)}}
.ds-task-info{display:flex;align-items:center;gap:9px;min-width:0;}
.ds-task-art{width:34px;height:34px;position:relative;flex:none;isolation:isolate;overflow:hidden;border:1px solid var(--border);border-radius:6px;background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 1px 3px -1px var(--shadow);}
.ds-task-art canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
.ds-title-block{display:flex;flex-direction:column;gap:4px;min-width:0;max-width:345px;}
.ds-title-block strong{font-size:13px;font-weight:700;letter-spacing:-.027em;line-height:1.32;white-space:normal;overflow-wrap:anywhere;color:var(--ink)}
.ds-title-block small{font:10px/1.2 var(--mono);color:var(--quiet);letter-spacing:-.025em}
.ds-priority,.ds-status{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);white-space:nowrap}
.ds-priority i{width:3px;height:12px;display:block;border-radius:1px;background:var(--muted);}
.ds-priority.critical{color:var(--critical)}.ds-priority.critical i{background:var(--critical)}
.ds-priority.high{color:var(--high)}.ds-priority.high i{background:var(--high)}
.ds-priority.medium{color:var(--medium)}.ds-priority.medium i{background:var(--medium)}
.ds-category{font:11px/1.3 var(--mono);letter-spacing:-.035em;color:var(--muted);}
.ds-assignee{display:flex;align-items:center;gap:7px;color:var(--ink);}
.ds-avatar{position:relative;display:flex;align-items:center;justify-content:center;width:26px;height:26px;flex:none;border-radius:50%;border:1px solid var(--border);overflow:hidden;background:linear-gradient(158deg,var(--top),var(--well));color:var(--ink);font:10px/1 var(--mono);}
.ds-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1);}
.ds-date-cell time{font:11px/1.3 var(--mono);letter-spacing:-.04em}
.ds-status i{width:6px;height:6px;border-radius:50%;background:var(--muted)}
.ds-status.active i,.ds-status.completed i{background:var(--green)}
.ds-status.pending i{background:var(--medium)}
.ds-status.cancelled{color:var(--quiet)}
.ds-mobile-label{display:none}
.ds-empty{padding:30px 16px;text-align:center;font-size:13px;color:var(--muted);margin:0;border-top:1px solid var(--border);}
@media(max-width:760px){
 .ds-toolbar{flex-wrap:wrap;gap:7px;padding:11px}
 .ds-filters{flex:1;min-width:0;gap:6px}
 .ds-filter,.ds-filter[data-filter=category]{width:auto;flex:1 1 31%;min-width:105px}
 .ds-meta{min-height:32px;gap:7px}
 .ds-table,.ds-table tbody{display:block;width:100%}
 .ds-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
 .ds-task{display:flex;flex-wrap:wrap;align-items:center;gap:9px 11px;padding:12px 13px;border-bottom:1px solid var(--border)}
 .ds-task:last-child{border-bottom:0}
 .ds-task td,.ds-task td:first-child,.ds-task td:last-child{padding:0!important;border:0;background:transparent!important;white-space:normal;}
 .ds-task .ds-task-cell{flex:0 0 100%;order:0}
 .ds-title-block{max-width:none}
 .ds-task .ds-priority-cell{order:1;flex:0 0 auto}
 .ds-task .ds-category-cell{order:2;flex:1 1 auto}
 .ds-task .ds-status-cell{order:3;flex:0 0 auto}
 .ds-task .ds-assignee-cell{order:4;flex:0 0 auto}
 .ds-task .ds-date-cell{order:5;flex:1 1 auto;text-align:right;}
 .ds-mobile-label{display:inline;font-size:10px;color:var(--quiet)}
 .ds-task-art{width:32px;height:32px;}
 .ds-avatar{width:22px;height:22px}
}
@media(max-width:520px){body{padding:10px}.ds-toolbar{display:block;padding:10px}.ds-filters{gap:7px}.ds-filter,.ds-filter[data-filter=category]{flex:1 1 calc(50% - 7px);min-width:0}.ds-filter[data-filter=category]{flex:1 1 100%}.ds-meta{justify-content:space-between;margin-top:7px}.ds-task{padding:11px 11px;gap:8px 10px}.ds-priority,.ds-status{font-size:11px}.ds-category{font-size:10px}}
@media(max-width:600px),(hover:none),(pointer:coarse){.ds-filter-trigger,.ds-options{display:none!important}.ds-native{display:block}.ds-native select{height:42px}.ds-reset{height:40px}.ds-meta{min-height:40px}}
@media(max-width:350px){body{padding:8px}.ds-task{gap:8px 7px}.ds-task-info{gap:7px}.ds-title-block strong{font-size:12px}.ds-status{gap:4px}.ds-category{font-size:10px}.ds-task td{font-size:11px;}}
@media(prefers-reduced-motion:reduce){.ds-shell *,.ds-shell *::before,.ds-shell *::after{animation:none!important;transition:none!important}.ds-reset:not(:disabled):active{transform:none}}

/* Stamped category symbols, square priority markers, and status clock faces. */
.ds-category{display:inline-flex;align-items:center;gap:5px;white-space:normal;}
.ds-category-icon{width:15px;height:15px;flex:none;opacity:.88;color:var(--ink);}
.ds-priority i{width:10px;height:10px;flex:none;border-radius:2px;background:linear-gradient(150deg,color-mix(in srgb,currentColor 62%,transparent),color-mix(in srgb,currentColor 24%,transparent));border:1px solid currentColor;box-shadow:inset 0 1px 0 #ffffff20,0 1px 2px var(--shadow);}
.ds-priority.critical i,.ds-priority.high i,.ds-priority.medium i{background:linear-gradient(150deg,color-mix(in srgb,currentColor 62%,transparent),color-mix(in srgb,currentColor 24%,transparent));}
.ds-status{gap:5px}
.ds-status-icon{width:17px;height:17px;flex:none;color:var(--muted);}
.ds-status.active .ds-status-icon,.ds-status.completed .ds-status-icon{color:var(--green);}
.ds-status.pending .ds-status-icon{color:var(--medium);}
.ds-status.cancelled .ds-status-icon{color:var(--quiet);}
@media(max-width:760px){.ds-category-icon{width:13px;height:13px}.ds-status-icon{width:15px;height:15px}.ds-priority i{width:9px;height:9px;}.ds-category,.ds-status{gap:4px}}

/* Dropdowns own the top stacking layer. Animated table rows remain below it. */
.ds-shell{isolation:isolate;overflow:visible;}
.ds-toolbar{z-index:20;}
.ds-table{position:relative;z-index:0;}
.ds-options{z-index:30;}
.ds-task.returning{animation-name:row-fade;}
@keyframes row-fade{from{opacity:.2}to{opacity:1}}
.ds-table tbody .ds-task:last-child td:first-child{border-bottom-left-radius:11px;}
.ds-table tbody .ds-task:last-child td:last-child{border-bottom-right-radius:11px;}
.ds-mobile-filter-toggle{display:none;}
/* Tablet and phone: a small filter disclosure, native pickers, and predictable
   metadata columns without a wide table or the previous crowded one-line layout. */
@media(max-width:820px){
 .ds-shell{width:100%;max-width:680px;}
 .ds-toolbar{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:10px 12px;}
 .ds-meta{order:0;display:flex;align-items:center;gap:9px;justify-content:flex-end;margin:0;min-height:40px;}
 .ds-count{margin-right:auto;font-size:11px;}
 .ds-mobile-filter-toggle{position:relative;display:inline-flex;justify-content:center;align-items:center;gap:7px;height:38px;padding:0 10px;border:1px solid var(--control);border-radius:7px;background:linear-gradient(158deg,var(--top),var(--bottom));box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow);color:var(--ink);font-size:12px;font-weight:700;white-space:nowrap;letter-spacing:-.02em;}
 .ds-mobile-filter-toggle[data-chosen=true]{background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));color:var(--primary-ink);border-color:var(--primary-rim);border-top-color:var(--primary-edge);}
 .ds-mobile-filter-toggle[aria-expanded=true]>.ds-filter-chevron{transform:translateY(2px) rotate(225deg);}
 .ds-filter-icon{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:12px;height:12px;flex:none}
 .ds-filter-icon i{display:block;height:1.4px;border-radius:1px;background:currentColor;width:11px}
 .ds-filter-icon i:nth-child(2){width:8px}.ds-filter-icon i:nth-child(3){width:4px}
 .ds-reset{height:38px;padding:0 8px;flex:none;}
 .ds-reset:disabled{display:none;}
 .ds-filters{order:1;display:none;flex-wrap:wrap;gap:8px;margin-top:9px;padding-top:10px;border-top:1px solid var(--border);}
 .ds-toolbar.filters-open .ds-filters{display:flex;}
 .ds-filter,.ds-filter[data-filter=category]{flex:1 1 calc(33.333% - 6px);min-width:0;width:auto;}
 .ds-filter-trigger,.ds-options{display:none!important;}
 .ds-native{display:block;}
 .ds-native select{height:43px;font-size:16px;}
 .ds-table,.ds-table tbody{display:block;width:100%;}
 .ds-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;}
 .ds-task{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1.15fr);grid-template-areas:"task task task" "priority category status" "assignee date date";column-gap:9px;row-gap:9px;align-items:center;padding:13px 14px 12px;border-bottom:1px solid var(--border);}
 .ds-task:last-child{border-bottom:0;}
 .ds-task td,.ds-task td:first-child,.ds-task td:last-child{padding:0!important;border:0!important;min-width:0;background:transparent!important;white-space:normal;}
 .ds-task .ds-task-cell{grid-area:task;margin-bottom:2px;}
 .ds-task .ds-priority-cell{grid-area:priority;}
 .ds-task .ds-category-cell{grid-area:category;}
 .ds-task .ds-status-cell{grid-area:status;justify-self:end;}
 .ds-task .ds-assignee-cell{grid-area:assignee;}
 .ds-task .ds-date-cell{grid-area:date;text-align:right;justify-self:end;}
 .ds-task-info{gap:9px;}
 .ds-title-block{max-width:none;}
 .ds-title-block strong{font-size:13px;line-height:1.35;}
 .ds-task-art{width:33px;height:33px;}
 .ds-category{font-size:11px;white-space:normal;overflow-wrap:anywhere;}
 .ds-priority,.ds-status{font-size:11px;gap:5px;}
 .ds-category-icon,.ds-status-icon{flex:none;}
 .ds-assignee{font-size:11px;gap:5px;white-space:nowrap;}
 .ds-avatar{width:22px;height:22px;}
 .ds-date-cell time{font-size:11px;white-space:nowrap;}
 .ds-mobile-label{display:inline;font-size:10px;color:var(--quiet);}
}
@media(max-width:520px){
 .ds-toolbar{padding:9px 10px;}
 .ds-filter,.ds-filter[data-filter=category]{flex:1 1 calc(50% - 4px);}
 .ds-filter[data-filter=category]{flex-basis:100%;}
 .ds-task{padding:12px 11px 11px;column-gap:7px;row-gap:8px;}
}
@media(max-width:350px){
 .ds-task{padding:11px 9px;column-gap:6px;grid-template-columns:minmax(0,.94fr) minmax(0,1.34fr) minmax(0,1.12fr);}
 .ds-category{font-size:10px;gap:3px}.ds-status,.ds-priority{font-size:10px;gap:3px;}
 .ds-category-icon{width:12px;height:12px}.ds-status-icon{width:14px;height:14px}
 .ds-title-block strong{font-size:12px}
}`;

export function FilterableTable({ className = '' }: FilterableTableProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,shell=rootEl.querySelector('[data-filterable-table]'),rows=[...shell.querySelectorAll('.ds-task')],count=shell.querySelector('#task-count'),reset=shell.querySelector('#reset-filters'),empty=shell.querySelector('.ds-empty');
     const motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme: dark)'),nativeMode=matchMedia('(max-width:820px), (hover:none), (pointer:coarse)');
     const filters=[...shell.querySelectorAll('[data-filter]')].map(box=>({box,key:box.dataset.filter,trigger:box.querySelector('.ds-filter-trigger'),select:box.querySelector('select'),menu:box.querySelector('.ds-options'),options:[...box.querySelectorAll('[role=option]')],value:''}));
     let opened=null,typed='',typedAt=0;
     const toolbar=shell.querySelector('.ds-toolbar'),mobileToggle=shell.querySelector('#filter-toggle'),mobileLabel=shell.querySelector('#mobile-filter-label'),compactMode=matchMedia('(max-width:820px)');
     function setMobileOpen(open){toolbar.classList.toggle('filters-open',open);mobileToggle.setAttribute('aria-expanded',String(open));}
     mobileToggle.addEventListener('click',()=>setMobileOpen(mobileToggle.getAttribute('aria-expanded')!=='true'));
     compactMode.addEventListener?.('change',()=>setMobileOpen(false));
     function render(animate=true){
      let visible=0;for(const row of rows){const match=filters.every(f=>!f.value||row.dataset[f.key]===f.value),was=row.hidden;row.hidden=!match;if(match){row.style.setProperty('--i',visible++);row.classList.remove('returning');if(was&&animate&&!motion.matches){void row.offsetHeight;row.classList.add('returning');}}}
      count.textContent=visible+(visible===1?' task':' tasks');empty.hidden=visible!==0;const applied=filters.filter(f=>f.value).length;reset.disabled=applied===0;mobileLabel.textContent=applied?'Filters ('+applied+')':'Filters';mobileToggle.dataset.chosen=String(applied>0);redraw();
     }
     function sync(f,value){
      f.value=value;f.select.value=value;const selected=f.options.find(o=>o.dataset.value===value)||f.options[0];
      const label=selected.querySelector('span').textContent;
      f.trigger.querySelector('[data-label]').textContent=label;f.trigger.dataset.chosen=String(Boolean(value));f.select.dataset.chosen=String(Boolean(value));f.trigger.setAttribute('aria-label',f.key[0].toUpperCase()+f.key.slice(1)+': '+label);
      f.options.forEach(o=>o.setAttribute('aria-selected',String(o===selected)));
     }
     function close(restore=false){if(!opened)return;const f=opened;f.menu.hidden=true;f.trigger.setAttribute('aria-expanded','false');opened=null;typed='';if(restore&&!nativeMode.matches)f.trigger.focus();}
     function open(f,focusIndex=null){if(opened===f){close(true);return;}close();opened=f;f.menu.hidden=false;f.trigger.setAttribute('aria-expanded','true');const index=focusIndex===null?f.options.findIndex(o=>o.dataset.value===f.value):focusIndex;f.options[Math.max(0,index)].focus();}
     function choose(f,value){sync(f,value);close(true);render();pulse(f.trigger.querySelector('canvas'));}
     filters.forEach(f=>{
      f.trigger.addEventListener('click',()=>open(f));f.trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(opened!==f)open(f,e.key==='ArrowDown'?0:f.options.length-1);}});
      f.select.addEventListener('change',()=>{sync(f,f.select.value);render();});
      f.options.forEach(o=>o.addEventListener('click',()=>choose(f,o.dataset.value)));
      f.menu.addEventListener('keydown',e=>{const i=f.options.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();close(true);}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();f.options[(i+(e.key==='ArrowDown'?1:-1)+f.options.length)%f.options.length].focus();}
       else if(e.key==='Home'||e.key==='End'){e.preventDefault();f.options[e.key==='Home'?0:f.options.length-1].focus();}
       else if(e.key==='Tab')close(true);
       else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const now=performance.now();typed=(now-typedAt>600?'':typed)+e.key.toLowerCase();typedAt=now;const hit=f.options.find(o=>o.querySelector('span').textContent.toLowerCase().startsWith(typed));if(hit){e.preventDefault();hit.focus();}}
      });
     });
     document.addEventListener('pointerdown',e=>{if(opened&&!opened.box.contains(e.target))close();});
     nativeMode.addEventListener?.('change',()=>close());
     reset.addEventListener('click',()=>{close();filters.forEach(f=>sync(f,''));render();const f=filters[0];if(compactMode.matches){mobileToggle.focus();}else{(nativeMode.matches?f.select:f.trigger).focus();}});
     shell.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>img.hidden=true);if(img.complete&&!img.naturalWidth)img.hidden=true;});
     // Physical material: shaped ASCII stencils for task types, dense but restrained character print on filter controls.
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{const t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const clamp=x=>Math.max(0,Math.min(1,x)),rgba=(n,a)=>'rgba('+n+','+n+','+n+','+clamp(a)+')';
     const canvases=[...shell.querySelectorAll('canvas')],cache=new WeakMap(),active=new Map();let raf=0;
     function silhouette(kind,u,v){
      if(kind==='bug'){let mask=v>.13&&v<.85&&Math.abs(u-.5)<(v-.08)*.56;if(mask&&u>.44&&u<.56&&((v>.39&&v<.61)||(v>.69&&v<.76)))mask=false;return mask;}
      if(kind==='feature')return (Math.abs(u-.5)<.105&&v>.15&&v<.85)||(Math.abs(v-.5)<.105&&u>.15&&u<.85);
      if(kind==='enhancement')return (u>.26&&u<.71&&v>.12&&v<.87&&((v<.54&&u>.65-v*.65)||(v>=.46&&u<.95-v*.7)));
      return u>.23&&u<.79&&v>.13&&v<.85&&!(u+(.34-v)>.99&&v<.34)&&!(u>.32&&u<.67&&(Math.abs(v-.48)<.035||Math.abs(v-.65)<.035));
     }
     function draw(canvas,p=1){
      if(!canvas?.isConnected)return;const w=canvas.clientWidth,h=canvas.clientHeight,ctx=canvas.getContext('2d');if(!w||!h||!ctx)return;
      const dpr=Math.min(window.devicePixelRatio||1,2),kind=canvas.dataset.kind,head=canvas.classList.contains('ds-toolbar-ink'),chosen=!kind&&!head&&canvas.parentElement.dataset.chosen==='true',old=cache.get(canvas),pitch=kind?4.5:head?6.5:5.8;
      let rec=old;if(!old||old.w!==w||old.h!==h||old.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const cells=[];for(let y=0;y<Math.ceil(h/pitch);y++)for(let x=0;x<Math.ceil(w/pitch);x++){const n=noise(x,y);cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}rec={w,h,dpr,cells};cache.set(canvas,rec);}
      const tone=chosen?(dark()?49:232):(dark()?231:54),travel=Math.sin(p*Math.PI),front=-.2+p*1.6;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.font=(kind?'4.5px':head?'5.9px':'5.4px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const q of rec.cells){const u=q.x/w,v=q.y/h;let a;if(kind){a=silhouette(kind,u,v)?(.29+.48*q.n):0;}else{const curve=Math.exp(-Math.pow((v-(.92-.65*u+.075*Math.sin(u*10)))/.27,2)),wave=Math.exp(-Math.pow((u+.32*(1-v)-front)/.14,2))*travel;const mask=head?Math.pow(u,2.2):.13+.87*Math.pow(Math.abs(u-.5)*2,1.7);a=(.025+.32*curve+.41*wave)*mask*(.4+.6*q.n);}
       if(a>.18&&q.n>.6){ctx.fillStyle=rgba(tone,a*.17);ctx.fillRect(q.x-1.8,q.y-1.8,3.6,3.6);}if(a>.017){ctx.fillStyle=rgba(tone,a);ctx.fillText(q.c,q.x,q.y);}
      }
     }
     function redraw(){for(const c of canvases)draw(c,active.get(c)?.p??1);}
     function pulse(c){if(!c||motion.matches||document.hidden||nativeMode.matches)return;active.set(c,{start:null,p:0});if(!raf)raf=requestAnimationFrame(tick);}
     function tick(now){if(document.hidden||motion.matches||!shell.isConnected){active.clear();raf=0;redraw();return;}for(const [c,r] of active){if(r.start===null)r.start=now;r.p=Math.min(1,(now-r.start)/450);draw(c,r.p);if(r.p>=1)active.delete(c);}raf=active.size?requestAnimationFrame(tick):0;}
     if('ResizeObserver'in window){let width=0;new ResizeObserver(entries=>{const w=entries[0].contentRect.width;if(w!==width){width=w;redraw();}}).observe(shell);}else window.addEventListener('resize',redraw);
     if('MutationObserver'in window)new MutationObserver(redraw).observe(root,{attributes:true,attributeFilter:['data-theme','class']});
     system.addEventListener?.('change',redraw);nativeMode.addEventListener?.('change',redraw);
     motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();}});
     document.addEventListener('visibilitychange',()=>{if(raf)cancelAnimationFrame(raf);raf=0;active.clear();redraw();});
     render(false);
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-shell w-full" data-filterable-table aria-label="Filterable task table">
 <header className="ds-toolbar"><canvas className="ds-toolbar-ink" aria-hidden="true"></canvas>
  <div className="ds-filters" id="mobile-filters" role="group" aria-label="Task filters"><div className="ds-filter" data-filter="status">
 <button className="ds-filter-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="status-options" aria-label="Status: All statuses"><canvas aria-hidden="true"></canvas><span data-label>All statuses</span><i className="ds-filter-chevron" aria-hidden="true"></i></button>
 <div className="ds-native"><select id="statusFilter" aria-label="Status"><option value="">All statuses</option><option value="active">Active</option><option value="pending">Pending</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select><i className="ds-filter-chevron" aria-hidden="true"></i></div>
 <div id="status-options" className="ds-options" role="listbox" aria-label="Status" hidden><button type="button" role="option" data-value="" aria-selected="true" tabIndex="-1"><span>All statuses</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="active" aria-selected="false" tabIndex="-1"><span>Active</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="pending" aria-selected="false" tabIndex="-1"><span>Pending</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="completed" aria-selected="false" tabIndex="-1"><span>Completed</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="cancelled" aria-selected="false" tabIndex="-1"><span>Cancelled</span><i aria-hidden="true"></i></button></div>
</div><div className="ds-filter" data-filter="priority">
 <button className="ds-filter-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="priority-options" aria-label="Priority: All priorities"><canvas aria-hidden="true"></canvas><span data-label>All priorities</span><i className="ds-filter-chevron" aria-hidden="true"></i></button>
 <div className="ds-native"><select id="priorityFilter" aria-label="Priority"><option value="">All priorities</option><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select><i className="ds-filter-chevron" aria-hidden="true"></i></div>
 <div id="priority-options" className="ds-options" role="listbox" aria-label="Priority" hidden><button type="button" role="option" data-value="" aria-selected="true" tabIndex="-1"><span>All priorities</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="critical" aria-selected="false" tabIndex="-1"><span>Critical</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="high" aria-selected="false" tabIndex="-1"><span>High</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="medium" aria-selected="false" tabIndex="-1"><span>Medium</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="low" aria-selected="false" tabIndex="-1"><span>Low</span><i aria-hidden="true"></i></button></div>
</div><div className="ds-filter" data-filter="category">
 <button className="ds-filter-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="category-options" aria-label="Category: All categories"><canvas aria-hidden="true"></canvas><span data-label>All categories</span><i className="ds-filter-chevron" aria-hidden="true"></i></button>
 <div className="ds-native"><select id="categoryFilter" aria-label="Category"><option value="">All categories</option><option value="bug">Bug</option><option value="feature">Feature</option><option value="enhancement">Enhancement</option><option value="documentation">Documentation</option></select><i className="ds-filter-chevron" aria-hidden="true"></i></div>
 <div id="category-options" className="ds-options" role="listbox" aria-label="Category" hidden><button type="button" role="option" data-value="" aria-selected="true" tabIndex="-1"><span>All categories</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="bug" aria-selected="false" tabIndex="-1"><span>Bug</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="feature" aria-selected="false" tabIndex="-1"><span>Feature</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="enhancement" aria-selected="false" tabIndex="-1"><span>Enhancement</span><i aria-hidden="true"></i></button><button type="button" role="option" data-value="documentation" aria-selected="false" tabIndex="-1"><span>Documentation</span><i aria-hidden="true"></i></button></div>
</div></div>
  <div className="ds-meta"><span className="ds-count" id="task-count" role="status" aria-live="polite">5 tasks</span><button type="button" className="ds-mobile-filter-toggle" id="filter-toggle" aria-expanded="false" aria-controls="mobile-filters"><span className="ds-filter-icon" aria-hidden="true"><i></i><i></i><i></i></span><span id="mobile-filter-label">Filters</span><i className="ds-filter-chevron" aria-hidden="true"></i></button><button type="button" className="ds-reset" id="reset-filters" disabled><i aria-hidden="true"></i>Reset</button></div>
 </header>
 <table className="ds-table w-full" role="table" aria-label="Tasks">
  <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Task</th><th role="columnheader" scope="col">Priority</th><th role="columnheader" scope="col">Category</th><th role="columnheader" scope="col">Assignee</th><th role="columnheader" scope="col">Due date</th><th role="columnheader" scope="col">Status</th></tr></thead>
  <tbody role="rowgroup"><tr className="ds-task" role="row" data-status="active" data-priority="critical" data-category="bug">
 <td className="ds-task-cell" role="cell"><div className="ds-task-info"><span className="ds-task-art" aria-hidden="true"><canvas data-kind="bug"></canvas></span><span className="ds-title-block"><strong>Fix authentication bypass in API gateway</strong><small>SEC-2026-042</small></span></div></td>
 <td className="ds-priority-cell" role="cell"><span className="ds-priority critical"><i aria-hidden="true"></i>Critical</span></td>
 <td className="ds-category-cell" role="cell"><span className="ds-category"><svg className="ds-category-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3.7V2m8 1.7V2M6 10H3m18 0h-3M6 14H3m18 0h-3M7 18l-2 2m12-2 2 2" /><rect x="6.5" y="5" width="11" height="15" rx="5.5" /><path d="M12 10v9M7 10h10" /></svg><span>Bug</span></span></td>
 <td className="ds-assignee-cell" role="cell"><span className="ds-assignee"><span className="ds-avatar"><span aria-hidden="true">J</span><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop" alt="" width="26" height="26" loading="lazy" /></span>James</span></td>
 <td className="ds-date-cell" role="cell"><span className="ds-mobile-label" aria-hidden="true">Due </span><time dateTime="2026-03-14">Mar 14, 2026</time></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status active"><svg className="ds-status-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" stroke-opacity=".45" /><path d="M12 3a9 9 0 0 1 8.7 6.7M12 6v6l3.1 2.1" /><circle cx="12" cy="12" r=".55" fill="currentColor" stroke="none" /></svg>Active</span></td>
</tr><tr className="ds-task" role="row" data-status="pending" data-priority="high" data-category="feature">
 <td className="ds-task-cell" role="cell"><div className="ds-task-info"><span className="ds-task-art" aria-hidden="true"><canvas data-kind="feature"></canvas></span><span className="ds-title-block"><strong>Implement dark mode toggle</strong><small>FEAT-2026-089</small></span></div></td>
 <td className="ds-priority-cell" role="cell"><span className="ds-priority high"><i aria-hidden="true"></i>High</span></td>
 <td className="ds-category-cell" role="cell"><span className="ds-category"><svg className="ds-category-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 12h18" /><rect x="2.5" y="2.5" width="19" height="19" rx="4" strokeDasharray="1.2 3.1" opacity=".6" /></svg><span>Feature</span></span></td>
 <td className="ds-assignee-cell" role="cell"><span className="ds-assignee"><span className="ds-avatar"><span aria-hidden="true">S</span><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop" alt="" width="26" height="26" loading="lazy" /></span>Sarah</span></td>
 <td className="ds-date-cell" role="cell"><span className="ds-mobile-label" aria-hidden="true">Due </span><time dateTime="2026-03-20">Mar 20, 2026</time></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status pending"><svg className="ds-status-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" strokeDasharray="2.1 2.4" stroke-opacity=".8" /><path d="M12 6.2V12l-3.1 1.9" /><circle cx="12" cy="12" r=".55" fill="currentColor" stroke="none" /></svg>Pending</span></td>
</tr><tr className="ds-task" role="row" data-status="completed" data-priority="medium" data-category="enhancement">
 <td className="ds-task-cell" role="cell"><div className="ds-task-info"><span className="ds-task-art" aria-hidden="true"><canvas data-kind="enhancement"></canvas></span><span className="ds-title-block"><strong>Optimize database queries for reports</strong><small>ENH-2026-056</small></span></div></td>
 <td className="ds-priority-cell" role="cell"><span className="ds-priority medium"><i aria-hidden="true"></i>Medium</span></td>
 <td className="ds-category-cell" role="cell"><span className="ds-category"><svg className="ds-category-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="m13.5 2-9 12h6.3l-.3 8 9-12h-6.3l.3-8Z" /></svg><span>Enhancement</span></span></td>
 <td className="ds-assignee-cell" role="cell"><span className="ds-assignee"><span className="ds-avatar"><span aria-hidden="true">M</span><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop" alt="" width="26" height="26" loading="lazy" /></span>Michael</span></td>
 <td className="ds-date-cell" role="cell"><span className="ds-mobile-label" aria-hidden="true">Due </span><time dateTime="2026-03-08">Mar 8, 2026</time></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status completed"><svg className="ds-status-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.7 2.7 5.7-6" /><path d="M12 3v2M21 12h-2M12 21v-2M3 12h2" stroke-opacity=".45" /></svg>Completed</span></td>
</tr><tr className="ds-task" role="row" data-status="active" data-priority="high" data-category="feature">
 <td className="ds-task-cell" role="cell"><div className="ds-task-info"><span className="ds-task-art" aria-hidden="true"><canvas data-kind="feature"></canvas></span><span className="ds-title-block"><strong>Add export to PDF functionality</strong><small>FEAT-2026-102</small></span></div></td>
 <td className="ds-priority-cell" role="cell"><span className="ds-priority high"><i aria-hidden="true"></i>High</span></td>
 <td className="ds-category-cell" role="cell"><span className="ds-category"><svg className="ds-category-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 12h18" /><rect x="2.5" y="2.5" width="19" height="19" rx="4" strokeDasharray="1.2 3.1" opacity=".6" /></svg><span>Feature</span></span></td>
 <td className="ds-assignee-cell" role="cell"><span className="ds-assignee"><span className="ds-avatar"><span aria-hidden="true">E</span><img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop" alt="" width="26" height="26" loading="lazy" /></span>Emma</span></td>
 <td className="ds-date-cell" role="cell"><span className="ds-mobile-label" aria-hidden="true">Due </span><time dateTime="2026-03-25">Mar 25, 2026</time></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status active"><svg className="ds-status-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" stroke-opacity=".45" /><path d="M12 3a9 9 0 0 1 8.7 6.7M12 6v6l3.1 2.1" /><circle cx="12" cy="12" r=".55" fill="currentColor" stroke="none" /></svg>Active</span></td>
</tr><tr className="ds-task" role="row" data-status="cancelled" data-priority="low" data-category="documentation">
 <td className="ds-task-cell" role="cell"><div className="ds-task-info"><span className="ds-task-art" aria-hidden="true"><canvas data-kind="documentation"></canvas></span><span className="ds-title-block"><strong>Update API documentation</strong><small>DOC-2026-023</small></span></div></td>
 <td className="ds-priority-cell" role="cell"><span className="ds-priority low"><i aria-hidden="true"></i>Low</span></td>
 <td className="ds-category-cell" role="cell"><span className="ds-category"><svg className="ds-category-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zM13 3v7h7M8 14h8M8 17h6" /></svg><span>Documentation</span></span></td>
 <td className="ds-assignee-cell" role="cell"><span className="ds-assignee"><span className="ds-avatar"><span aria-hidden="true">D</span><img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop" alt="" width="26" height="26" loading="lazy" /></span>David</span></td>
 <td className="ds-date-cell" role="cell"><span className="ds-mobile-label" aria-hidden="true">Due </span><time dateTime="2026-03-05">Mar 5, 2026</time></td>
 <td className="ds-status-cell" role="cell"><span className="ds-status cancelled"><svg className="ds-status-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" stroke-opacity=".8" /><path d="m9 9 6 6m0-6-6 6" /><path d="M12 3v2M21 12h-2M12 21v-2M3 12h2" stroke-opacity=".45" /></svg>Cancelled</span></td>
</tr></tbody>
 </table>
 <p className="ds-empty" hidden>No tasks match these filters.</p>
</section>
    </div>
  );
}

export default FilterableTable;
