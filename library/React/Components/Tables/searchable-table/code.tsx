/**
 * SearchableTable — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material article table with real-time search, inline match highlighting, sortable columns with aria-sort, character-art ASCII thumbnail plates, DM Mono tabular numbers with striped view bars, Escape/clear control, and empty state.
 */
import { useEffect, useRef } from 'react';

export interface SearchableTableProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-table-shell{
 color-scheme:light;
 --page:#f5f5f5;--surface:#fff;--raised:#fafafa;--recess:#f1f1f1;--hover:#f7f7f7;
 --ink:#222;--muted:#666;--subtle:#828282;--border:#dedede;--edge:#ffffffcc;
 --shadow:#00000012;--focus:#414141;--match:#0000000b;
 --print-ink:#333;--plate:#efefed;--print-edge:#00000020;--print-rule:#0000000c;
 --mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1);
 font-family:"Space Grotesk",system-ui,sans-serif;
 color:var(--ink);
 width:min(100%,1060px);border:1px solid var(--border);border-radius:14px;
 background:var(--surface);box-shadow:0 24px 55px -35px var(--shadow),inset 0 1px 0 var(--edge);
 overflow:hidden;box-sizing:border-box;
}
@media(prefers-color-scheme:dark){
 :where(:root:not(.light):not([data-theme="light"])) .ds-table-shell:not(.light):not([data-theme="light"]){
  color-scheme:dark;
  --page:#181818;--surface:#242424;--raised:#2a2a2a;--recess:#1d1d1d;--hover:#2b2b2b;
  --ink:#ececec;--muted:#a4a4a4;--subtle:#858585;--border:#373737;--edge:#ffffff0b;
  --shadow:#00000040;--focus:#bdbdbd;--match:#ffffff16;
  --print-ink:#d7d7d7;--plate:#171717;--print-edge:#ffffff21;--print-rule:#ffffff0c;
 }
}
:is(.dark,[data-theme="dark"]) .ds-table-shell,
.ds-table-shell:is(.dark,[data-theme="dark"]){
 color-scheme:dark;
 --page:#181818;--surface:#242424;--raised:#2a2a2a;--recess:#1d1d1d;--hover:#2b2b2b;
 --ink:#ececec;--muted:#a4a4a4;--subtle:#858585;--border:#373737;--edge:#ffffff0b;
 --shadow:#00000040;--focus:#bdbdbd;--match:#ffffff16;
 --print-ink:#d7d7d7;--plate:#171717;--print-edge:#ffffff21;--print-rule:#ffffff0c;
}
.ds-table-shell *,.ds-table-shell *::before,.ds-table-shell *::after{box-sizing:border-box}
.ds-table-shell :where(button,input){font:inherit;color:inherit}
.ds-table-shell :where(button){cursor:pointer}
.ds-table-shell button:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.ds-table-shell [hidden]{display:none!important}
.ds-sr{position:absolute!important;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap;margin:-1px;}
.ds-table-toolbar{
 position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:12px;
 min-height:124px;padding:20px 24px;border-bottom:1px solid var(--border);background:var(--surface);overflow:hidden;
}
.ds-toolbar-content{position:relative;z-index:1;flex:1;min-width:0;}
.ds-toolbar-content h1{font-size:25px;line-height:1;letter-spacing:-.06em;font-weight:700;margin:0 0 15px;}
.ds-search-line{display:flex;gap:15px;align-items:center;max-width:510px;}
.ds-table-search{
 position:relative;isolation:isolate;display:flex;align-items:center;gap:10px;
 width:340px;max-width:100%;height:42px;flex:1;padding:0 10px 0 13px;min-width:0;
 border:1px solid var(--print-edge);border-radius:8px;background:var(--recess);
 box-shadow:inset 0 1px 4px var(--shadow),0 1px 0 var(--edge);
 transition:border-color .22s,box-shadow .22s;
}
.ds-table-search:focus-within{border-color:var(--focus);box-shadow:0 0 0 2px color-mix(in srgb,var(--focus) 10%,transparent),inset 0 1px 3px var(--shadow);}
.ds-search-icon{position:relative;width:13px;height:13px;border:1.5px solid var(--muted);border-radius:50%;flex:none;margin-right:3px}
.ds-search-icon::after{content:"";position:absolute;width:5px;height:1.5px;right:-4px;bottom:-2px;background:var(--muted);transform:rotate(45deg);border-radius:1px;}
.ds-table-search input{background:none;border:0;outline:0;min-width:0;flex:1;height:100%;font-size:14px;letter-spacing:-.015em;caret-color:var(--focus);}
.ds-table-search input::placeholder{color:var(--subtle);}
.ds-table-search input::-webkit-search-cancel-button{-webkit-appearance:none;}
.ds-clear-search{position:relative;flex:none;width:26px;height:26px;border:0;border-radius:5px;background:transparent;}
.ds-clear-search:hover{background:var(--hover);}
.ds-clear-search::before,.ds-clear-search::after{content:"";width:10px;height:1.5px;position:absolute;top:50%;left:50%;background:var(--muted);transform:translate(-50%,-50%) rotate(45deg);}
.ds-clear-search::after{transform:translate(-50%,-50%) rotate(-45deg);}
.ds-table-count{font:11px/1.3 var(--mono);color:var(--muted);white-space:nowrap;letter-spacing:-.035em;flex:none;}
.ds-table-count strong{font-weight:400;color:var(--ink);}
.ds-header-art{
 position:absolute;right:0;top:0;bottom:0;width:40%;overflow:hidden;pointer-events:none;color:var(--print-ink);
 background:radial-gradient(circle at 1px 1px,var(--print-rule) .55px,transparent .9px) 0 0/4px 4px;
 -webkit-mask-image:linear-gradient(90deg,transparent,#000 28%);
 mask-image:linear-gradient(90deg,transparent,#000 28%);
}
.ds-header-art pre{
 position:absolute;right:-4px;top:50%;transform:translateY(-50%) rotate(-8deg) scale(1.42);transform-origin:right center;
 white-space:pre;font:6px/7.2px var(--mono);letter-spacing:0;opacity:.62;margin:0;
 transition:opacity .4s,transform .6s var(--ease);
}
.ds-table-toolbar:focus-within .ds-header-art pre{opacity:.9;transform:translateY(-50%) rotate(-5deg) scale(1.47);}
.ds-table-scroll{overflow-x:auto;scrollbar-width:thin;scrollbar-color:var(--border) transparent;}
.ds-table{width:100%;border-collapse:collapse;table-layout:auto;min-width:750px;}
.ds-table thead{background:var(--recess);}
.ds-table th{
 padding:0;text-align:left;white-space:nowrap;border-bottom:1px solid var(--print-edge);
 color:var(--muted);font-size:11px;font-weight:400;letter-spacing:-.01em;
}
.ds-sort{
 display:flex;align-items:center;gap:6px;justify-content:flex-start;
 border:0;background:transparent;width:100%;padding:12px 12px;white-space:nowrap;
 font:11px/1.2 var(--mono);letter-spacing:-.035em;color:var(--muted);font-weight:700;
}
.ds-table th:first-child .ds-sort,.ds-table td:first-child{padding-left:24px;}
.ds-table th:last-child .ds-sort,.ds-table td:last-child{padding-right:24px;}
.ds-sort:hover,.ds-table th[aria-sort] .ds-sort{color:var(--ink);}
.ds-sort:focus-visible{outline-offset:-3px;border-radius:4px;}
.ds-sort-icon{width:9px;height:10px;position:relative;opacity:.35;color:inherit;transition:opacity .16s;}
.ds-sort:hover .ds-sort-icon,.ds-table th[aria-sort] .ds-sort-icon{opacity:1;}
.ds-sort-icon::before,.ds-sort-icon::after{
 content:"";width:4px;height:4px;position:absolute;left:2px;border:solid currentColor;border-width:1px 1px 0 0;transform:rotate(-45deg);top:0;
}
.ds-sort-icon::after{transform:rotate(135deg);top:5px;}
.ds-table th[aria-sort=ascending] .ds-sort-icon::after,.ds-table th[aria-sort=descending] .ds-sort-icon::before{opacity:.2;}
.ds-table td{padding:12px;border-bottom:1px solid var(--border);vertical-align:middle;font-size:12px;color:var(--muted);white-space:nowrap;}
.ds-table tbody tr:last-child td{border-bottom:0;}
.ds-table tbody tr{transition:background .18s;}
.ds-table tbody tr:hover{background:var(--hover);}
.ds-table tbody tr:hover td:first-child{box-shadow:inset 2px 0 0 var(--ink);}
.ds-table tbody tr.returning td{animation:ds-tbl-row-in .23s var(--ease) both;animation-delay:calc(var(--row-i,0)*23ms);}
@keyframes ds-tbl-row-in{from{opacity:.25;transform:translateY(2px)}to{opacity:1;transform:translateY(0)}}
.ds-article{display:flex;align-items:center;gap:13px;min-width:260px;max-width:380px;}
.ds-article-glyph{
 position:relative;isolation:isolate;display:grid;place-items:center;flex:none;width:85px;height:57px;
 border:1px solid var(--print-edge);border-radius:5px;background:var(--plate);color:var(--print-ink);
 overflow:hidden;box-shadow:inset 0 1px 1px var(--shadow);
}
.ds-article-glyph::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 1px 1px,var(--print-rule) .5px,transparent .7px) 0 0/3px 3px;opacity:1;z-index:-1;}
.ds-article-glyph::after{
 content:"";position:absolute;inset:0;pointer-events:none;
 background:linear-gradient(135deg,transparent 35%,var(--print-edge) 48%,transparent 61%);
 transform:translateX(-120%);transition:transform .65s var(--ease);opacity:.45;
}
.ds-ascii{font:5.3px/4.8px var(--mono);letter-spacing:-.12px;white-space:pre;margin:0;color:inherit;opacity:.76;transition:opacity .25s,transform .4s var(--ease);transform:scale(.95);}
.ds-table tr:hover .ds-ascii{opacity:1;transform:scale(1.055);}
.ds-table tr:hover .ds-article-glyph::after{transform:translateX(120%);}
.ds-title{font-size:14px;font-weight:700;letter-spacing:-.033em;line-height:1.35;color:var(--ink);white-space:normal;display:block;overflow-wrap:anywhere;}
.ds-author{color:var(--ink);font-size:13px;}
.ds-category{display:inline-flex;align-items:center;padding:4px 0;border:0;border-bottom:1px solid var(--print-edge);border-radius:0;background:transparent;font:11px/1.15 var(--mono);color:var(--muted);letter-spacing:-.045em;}
.ds-table td.ds-numeric{font:12px/1.4 var(--mono);font-variant-numeric:tabular-nums;letter-spacing:-.035em;}
.ds-table td.ds-views{color:var(--ink);}
.ds-view-bar{display:block;margin-top:6px;width:58px;height:5px;position:relative;background:repeating-linear-gradient(90deg,var(--print-rule) 0 3px,transparent 3px 5px);}
.ds-view-bar::after{content:"";display:block;width:var(--value);height:100%;background:repeating-linear-gradient(90deg,var(--muted) 0 3px,transparent 3px 5px);opacity:.8;}
.ds-table mark{background:var(--ink);color:var(--surface);font-weight:inherit;border-radius:2px;box-shadow:none;padding:0 1px;}
.ds-empty{margin:0;padding:40px 18px;text-align:center;color:var(--muted);font-size:13px;border-top:1px solid var(--border);}
.ds-table tr[hidden]{display:none;}
@media(max-width:650px){
 .ds-table-toolbar{padding:17px 15px;min-height:112px;gap:8px;}
 .ds-toolbar-content h1{font-size:22px;}
 .ds-search-line{max-width:100%;gap:10px;}
 .ds-table-search{max-width:100%;height:40px;}
 .ds-table-search input{font-size:16px;}
 .ds-table-count{font-size:10px;}
 .ds-header-art{width:44%;opacity:.35;}
 .ds-table{min-width:810px;}
 .ds-table th:first-child .ds-sort,.ds-table td:first-child{padding-left:15px;}
 .ds-table td{padding:10px;}
 .ds-article-glyph{width:75px;height:53px;}
}
@media(prefers-reduced-motion:reduce){
 .ds-table-shell *,.ds-table-shell *::before,.ds-table-shell *::after{animation:none!important;transition:none!important;}
}`;

export function SearchableTable({ className = '' }: SearchableTableProps) {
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
     const input=root.querySelector('#searchInput'),body=root.querySelector('#tableBody');
     const clear=root.querySelector('.ds-clear-search'),empty=root.querySelector('#noResults'),count=root.querySelector('[data-count]');
     const sortButtons=[...root.querySelectorAll('[data-sort]')];
     const rows=[...body.querySelectorAll('tr')];
     let sortKey=null,direction=1;
     const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
     const normal=(value)=>String(value??'').toLowerCase();
     function highlight(element,query){
      const value=element.dataset.text;
      element.replaceChildren();
      if(!query){element.textContent=value;return;}
      const lower=normal(value);let position=0,match=lower.indexOf(query);
      while(match!==-1){
       if(match>position)element.append(document.createTextNode(value.slice(position,match)));
       const mark=document.createElement('mark');mark.textContent=value.slice(match,match+query.length);element.append(mark);
       position=match+query.length;match=lower.indexOf(query,position);
      }
      if(position<value.length)element.append(document.createTextNode(value.slice(position)));
     }
     function render(animate=true){
      const q=normal(input.value.trim());
      const order=[...rows];
      if(sortKey)order.sort((a,b)=>{
       const av=a.dataset[sortKey],bv=b.dataset[sortKey];
       const result=sortKey==='views'||sortKey==='minutes'?Number(av)-Number(bv):collator.compare(av,bv);
       return result*direction;
      });
      let visible=0;
      for(const row of order){
       const haystack=Object.values(row.dataset).join(' ').toLowerCase();
       const match=!q||haystack.includes(q);
       const previouslyHidden=row.hidden;
       row.hidden=!match;
       if(match){
        row.style.setProperty('--row-i',visible++);
        row.querySelectorAll('[data-text]').forEach(element=>highlight(element,q));
        row.classList.remove('returning');
        if(animate&&previouslyHidden){void row.offsetHeight;row.classList.add('returning');}
       }
       body.append(row);
      }
      count.textContent=String(visible);
      root.querySelector('[data-count-label]').textContent=visible===1?'article':'articles';
      clear.hidden=!input.value;
      empty.hidden=visible!==0;
     }
     input.addEventListener('input',()=>render());
     clear.addEventListener('click',()=>{input.value='';input.focus();render();});
     input.addEventListener('keydown',event=>{if(event.key==='Escape'&&input.value){event.preventDefault();input.value='';render();}});
     sortButtons.forEach(button=>button.addEventListener('click',()=>{
      const key=button.dataset.sort;
      if(sortKey===key)direction*=-1;
      else{sortKey=key;direction=key==='views'||key==='date'||key==='minutes'?-1:1;}
      sortButtons.forEach(btn=>{const th=btn.closest('th');if(btn===button)th.setAttribute('aria-sort',direction===1?'ascending':'descending');else th.removeAttribute('aria-sort');});
      render(false);
     }));
     render(false);
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <main className="ds-table-shell" data-searchable-table aria-label="Searchable article table">
 <div className="ds-table-toolbar">
  <div className="ds-toolbar-content"><h1>Articles</h1>
  <div className="ds-search-line">
  <div className="ds-table-search">
   <span className="ds-search-icon" aria-hidden="true"></span>
   <label className="ds-sr" htmlFor="searchInput">Search articles by title, author, or category</label>
   <input id="searchInput" type="search" placeholder="Search articles..." autoComplete="off" />
   <button type="button" className="ds-clear-search" aria-label="Clear search" hidden></button>
  </div>
  <span className="ds-table-count" role="status" aria-live="polite"><strong data-count>5</strong> <span data-count-label>articles</span></span>
  </div></div>
  <div className="ds-header-art" aria-hidden="true"><pre>{"\n                       *+*ox*ox\n            :;:-=+-=*o=+oo+*@@##xx*#@@##@@##@@\n           .;.;;==+*o+*o@#@@@#@@%oox%o@@@#@@@###@x%x\n         ..:.       +*@@##@@##@@*oox*oox##@@##@@%%xx+++\n      ::..:         @@@@@@@@@@@@oxx%oxx%o@@@@       oo+++\n   .::..::        %#@@##@@##@@##x%*ox%*oxx*           ;;=+-\n ..:-:;.;.       %##@##@@#@@@#@@%oox%ooo%*oo           -=;;-+\n ..:.:;-;-=++*o%x%%#x%##%##       ox**oo**oo+          ;::;;::;\n   :.;-=-=+o*o%#x                        oox****==++--==;;;-::;;\n    :;.;=+=+oxo                              o+=++--==;;--.:;;.\n     .:;=-=*x                                 +**-==+;;;-:::;\n      .;;-+*                                   +====;;;;.:\n       ;;=+                                     ====----:\n                                                 +;;--.\n                                                   -=.\n"}</pre></div>
 </div>
 <div className="ds-table-scroll" tabIndex="0" role="region" aria-label="Article data, scroll horizontally on small screens">
  <table className="ds-table" id="articleTable">
   <thead><tr>
    <th scope="col"><button className="ds-sort" data-sort="title" type="button">Article<span className="ds-sort-icon" aria-hidden="true"></span></button></th>
    <th scope="col"><button className="ds-sort" data-sort="author" type="button">Author<span className="ds-sort-icon" aria-hidden="true"></span></button></th>
    <th scope="col"><button className="ds-sort" data-sort="category" type="button">Category<span className="ds-sort-icon" aria-hidden="true"></span></button></th>
    <th scope="col"><button className="ds-sort" data-sort="views" type="button">Views<span className="ds-sort-icon" aria-hidden="true"></span></button></th>
    <th scope="col"><button className="ds-sort" data-sort="date" type="button">Published<span className="ds-sort-icon" aria-hidden="true"></span></button></th>
    <th scope="col"><button className="ds-sort" data-sort="minutes" type="button">Read time<span className="ds-sort-icon" aria-hidden="true"></span></button></th>
   </tr></thead>
   <tbody id="tableBody"><tr data-title="Building Scalable Microservices with Kubernetes" data-excerpt="A comprehensive guide to designing and deploying microservices architecture" data-author="Alex Rivera" data-category="DevOps" data-views="24892" data-date="2026-03-10" data-minutes="12" data-published="Mar 10, 2026" data-views-label="24,892">
 <td><div className="ds-article"><span className="ds-article-glyph" aria-hidden="true"><pre className="ds-ascii">{"           o\n         #@@##@@#\n       *#@%%#@%;--\n      o*x+**x:;;=:\n    %%#o+**o+;;-:;\n   o**@o**oo*;-=;;@=\n   *oo+*oo+*o-:;#@%%--\n   *x+**x:;*x+**x:;;=:\n   o+**o+;;o+**o+;;-:;\n      oo*;-o**oo*;-=;;\n            oo+*o-:;\n"}</pre></span><span className="ds-title" title="A comprehensive guide to designing and deploying microservices architecture" data-text="Building Scalable Microservices with Kubernetes">Building Scalable Microservices with Kubernetes</span><span className="ds-sr">A comprehensive guide to designing and deploying microservices architecture</span></div></td>
 <td><span className="ds-author" data-text="Alex Rivera">Alex Rivera</span></td>
 <td><span className="ds-category" data-text="DevOps">DevOps</span></td>
 <td className="ds-numeric ds-views"><span data-text="24,892">24,892</span><span className="ds-view-bar" style={{ "--value": "100.0%" }} aria-hidden="true"></span></td>
 <td className="ds-numeric"><time dateTime="2026-03-10" data-text="Mar 10, 2026">Mar 10, 2026</time></td>
 <td className="ds-numeric" data-text="12 min">12 min</td>
</tr>
<tr data-title="Advanced React Patterns for Enterprise Apps" data-excerpt="Master compound components, render props, and hooks patterns" data-author="Sarah Chen" data-category="Frontend" data-views="18456" data-date="2026-03-08" data-minutes="8" data-published="Mar 8, 2026" data-views-label="18,456">
 <td><div className="ds-article"><span className="ds-article-glyph" aria-hidden="true"><pre className="ds-ascii">{"             %\n       @####x%##%##%\n    @@xx#@xox%ox%#x%%*\n   #@x%%#xx%#xx%#ox#@o+\n  o%*oxxooox***o++**++*\n  oo+==+-==+-=+*=++*+-=\n  x%##*-+o*o#@%#;-:;--:\n  x%@%%%*=*oxox@@%%xo=;\n  +xo%%#%%##%%%%o*o*-:\n   +o%x#xxxxooxxo*+=.\n     ==+oo***o=-=;\n"}</pre></span><span className="ds-title" title="Master compound components, render props, and hooks patterns" data-text="Advanced React Patterns for Enterprise Apps">Advanced React Patterns for Enterprise Apps</span><span className="ds-sr">Master compound components, render props, and hooks patterns</span></div></td>
 <td><span className="ds-author" data-text="Sarah Chen">Sarah Chen</span></td>
 <td><span className="ds-category" data-text="Frontend">Frontend</span></td>
 <td className="ds-numeric ds-views"><span data-text="18,456">18,456</span><span className="ds-view-bar" style={{ "--value": "74.1%" }} aria-hidden="true"></span></td>
 <td className="ds-numeric"><time dateTime="2026-03-08" data-text="Mar 8, 2026">Mar 8, 2026</time></td>
 <td className="ds-numeric" data-text="8 min">8 min</td>
</tr>
<tr data-title="PostgreSQL Performance Tuning Deep Dive" data-excerpt="Optimization techniques for high-traffic databases" data-author="James Park" data-category="Database" data-views="15234" data-date="2026-03-05" data-minutes="15" data-published="Mar 5, 2026" data-views-label="15,234">
 <td><div className="ds-article"><span className="ds-article-glyph" aria-hidden="true"><pre className="ds-ascii">{"            -\n    ##@@##@@##@@##@@;\n   o#@%%#@%%#@%%#@%%#-\n   xx***@%##@%##@;;--:\n   x****++++%-#=;;;-::\n   %oooo+***==++---=;;\n   oxx++**==++%-==:;--\n   xx***o+++*--=+;;--:\n   x****++++--==;;;-::\n   %oooo+***#=@+---=;;\n    xx++**==++--==:;-\n"}</pre></span><span className="ds-title" title="Optimization techniques for high-traffic databases" data-text="PostgreSQL Performance Tuning Deep Dive">PostgreSQL Performance Tuning Deep Dive</span><span className="ds-sr">Optimization techniques for high-traffic databases</span></div></td>
 <td><span className="ds-author" data-text="James Park">James Park</span></td>
 <td><span className="ds-category" data-text="Database">Database</span></td>
 <td className="ds-numeric ds-views"><span data-text="15,234">15,234</span><span className="ds-view-bar" style={{ "--value": "61.2%" }} aria-hidden="true"></span></td>
 <td className="ds-numeric"><time dateTime="2026-03-05" data-text="Mar 5, 2026">Mar 5, 2026</time></td>
 <td className="ds-numeric" data-text="15 min">15 min</td>
</tr>
<tr data-title="Securing Cloud Infrastructure Best Practices" data-excerpt="Essential security measures for AWS, GCP, and Azure" data-author="Emma Liu" data-category="Security" data-views="12890" data-date="2026-03-03" data-minutes="10" data-published="Mar 3, 2026" data-views-label="12,890">
 <td><div className="ds-article"><span className="ds-article-glyph" aria-hidden="true"><pre className="ds-ascii">{"           #\n       @xxx%ox%%o\n      ooxx==*x**oo\n      oo*;    +ox+=\n      o*=:     o++=\n     ooo**oo##@%++-=\n     x+*oo+*oo+*o-:;\n     ***x+**x+**x:;;\n     **o+**o+**o+;;-\n     ooo**oo**oo*;-=\n     x+*oo+*oo+*o-:;\n"}</pre></span><span className="ds-title" title="Essential security measures for AWS, GCP, and Azure" data-text="Securing Cloud Infrastructure Best Practices">Securing Cloud Infrastructure Best Practices</span><span className="ds-sr">Essential security measures for AWS, GCP, and Azure</span></div></td>
 <td><span className="ds-author" data-text="Emma Liu">Emma Liu</span></td>
 <td><span className="ds-category" data-text="Security">Security</span></td>
 <td className="ds-numeric ds-views"><span data-text="12,890">12,890</span><span className="ds-view-bar" style={{ "--value": "51.8%" }} aria-hidden="true"></span></td>
 <td className="ds-numeric"><time dateTime="2026-03-03" data-text="Mar 3, 2026">Mar 3, 2026</time></td>
 <td className="ds-numeric" data-text="10 min">10 min</td>
</tr>
<tr data-title="TypeScript 5.0: New Features and Migration" data-excerpt="Everything you need to know about the latest TypeScript release" data-author="Michael Zhang" data-category="Frontend" data-views="21567" data-date="2026-03-01" data-minutes="6" data-published="Mar 1, 2026" data-views-label="21,567">
 <td><div className="ds-article"><span className="ds-article-glyph" aria-hidden="true"><pre className="ds-ascii">{"           o\n         o@@##@@-\n      *%#@%%#@%%#@%%#=\n    x%##@%##@%##@%##=:;\n    +**o+*##%%##%%;-:;;\n  xo**oo**oo**o@;;-=;\n  **oo+*oo+*oo+;--:;=\n   o@+**x+**x:;;=:#;=:\n   o+**o+%*o+;;-%;;-:\n    **oo**oo*#@=;;-\n         o+*oo:;-\n"}</pre></span><span className="ds-title" title="Everything you need to know about the latest TypeScript release" data-text="TypeScript 5.0: New Features and Migration">TypeScript 5.0: New Features and Migration</span><span className="ds-sr">Everything you need to know about the latest TypeScript release</span></div></td>
 <td><span className="ds-author" data-text="Michael Zhang">Michael Zhang</span></td>
 <td><span className="ds-category" data-text="Frontend">Frontend</span></td>
 <td className="ds-numeric ds-views"><span data-text="21,567">21,567</span><span className="ds-view-bar" style={{ "--value": "86.6%" }} aria-hidden="true"></span></td>
 <td className="ds-numeric"><time dateTime="2026-03-01" data-text="Mar 1, 2026">Mar 1, 2026</time></td>
 <td className="ds-numeric" data-text="6 min">6 min</td>
</tr></tbody>
  </table>
 </div>
 <p className="ds-empty" id="noResults" hidden>No matching articles.</p>
</main>
    </div>
  );
}

export default SearchableTable;
