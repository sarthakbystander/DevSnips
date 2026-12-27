/**
 * MarkdownEditor — DevSnips Monochrome ASCII Material
 * Dual-theme Monochrome ASCII Material markdown editor with formatting toolbar, Write/Preview toggle, DM Mono editor surface, keyboard shortcuts, and accessible labels.
 */
import { useEffect, useRef } from 'react';

export interface MarkdownEditorProps {
  className?: string;
}

const COMPONENT_CSS = `.flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}.w-full{width:100%}
:root{
 color-scheme:dark;
 --page:#181818;--surface:#242424;--top:#2c2c2c;--bottom:#242424;--well:#1d1d1d;--hover:#333;--border:#3b3b3b;--control-border:#646464;--edge:#ffffff0e;--shadow:#00000057;
 --ink:#ededed;--muted:#ababab;--quiet:#9c9c9c;--focus:#e2e2e2;--code:#d9d9d9;--selection:#515151;
 --primary-top:#fcfcfc;--primary-bottom:#c5c5c5;--primary-rim:#d1d1d1;--primary-edge:#fff;--primary-ink:#191919;
 --mono:"DM Mono",Consolas,monospace;--ease:cubic-bezier(.22,.8,.28,1.06);font-family:"Space Grotesk",system-ui,sans-serif;
}
:root[data-theme=light],:root.light:not(.dark):not([data-theme=dark]){color-scheme:light;
 --page:#f5f5f5;--surface:#fff;--top:#fafafa;--bottom:#f0f0f0;--well:#fff;--hover:#e8e8e8;--border:#d5d5d5;--control-border:#929292;--edge:#ffffffbf;--shadow:#00000019;
 --ink:#242424;--muted:#606060;--quiet:#6c6c6c;--focus:#292929;--code:#333;--selection:#d4d4d4;
 --primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;
}
@media(prefers-color-scheme:light){:root:not([data-theme=dark]):not([data-theme=light]):not(.dark):not(.light){color-scheme:light;
 --page:#f5f5f5;--surface:#fff;--top:#fafafa;--bottom:#f0f0f0;--well:#fff;--hover:#e8e8e8;--border:#d5d5d5;--control-border:#929292;--edge:#ffffffbf;--shadow:#00000019;
 --ink:#242424;--muted:#606060;--quiet:#6c6c6c;--focus:#292929;--code:#333;--selection:#d4d4d4;
 --primary-top:#363636;--primary-bottom:#111;--primary-rim:#202020;--primary-edge:#585858;--primary-ink:#f4f4f4;
}}
button,textarea{font:inherit;color:inherit;}
button{cursor:pointer}
button:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
[hidden]{display:none!important}
.ds-editor{width:min(100%,620px);border:1px solid var(--border);border-top-color:color-mix(in srgb,var(--border),var(--ink) 13%);border-radius:12px;background:var(--surface);box-shadow:0 18px 34px -24px var(--shadow),0 2px 5px var(--shadow),inset 0 1px 0 var(--edge);overflow:hidden;}
.ds-header{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:62px;padding:12px 15px;background:linear-gradient(158deg,var(--top),var(--bottom));border-bottom:1px solid var(--border);}
.ds-header-material{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.ds-header-material canvas{width:100%;height:100%;display:block;}
.ds-document{display:flex;align-items:center;gap:10px;min-width:0}
.ds-file-icon{height:30px;width:31px;display:flex;align-items:center;justify-content:center;position:relative;isolation:isolate;flex:none;border:1px solid var(--control-border);border-radius:6px;background:linear-gradient(158deg,var(--top),var(--well));box-shadow:inset 0 1px 0 var(--edge),0 1px 2px var(--shadow);color:var(--ink);font:10px/1 var(--mono);letter-spacing:-.10em;}
.ds-file-icon::before{content:"";position:absolute;inset:1px;border-radius:5px;z-index:-1;background:linear-gradient(135deg,transparent,#ffffff08,transparent);}
.ds-document h1{font-size:14px;line-height:1.3;letter-spacing:-.027em;font-weight:700;white-space:nowrap;margin:0;overflow:hidden;text-overflow:ellipsis}
.ds-mode{display:flex;align-items:center;gap:3px;position:relative;flex:none;background:var(--well);padding:3px;border:1px solid var(--border);border-radius:8px;box-shadow:inset 0 1px 2px var(--shadow),0 1px 0 var(--edge)}
.ds-mode button{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;min-width:62px;height:31px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--muted);font-size:12px;font-weight:700;letter-spacing:-.02em;padding:0 9px;transition:color .22s,transform .22s var(--ease);}
.ds-mode button::before{content:"";position:absolute;inset:-1px;z-index:-1;border-radius:5px;background:linear-gradient(158deg,var(--primary-top),var(--primary-bottom));border:1px solid var(--primary-rim);border-top-color:var(--primary-edge);box-shadow:0 1px 0 var(--primary-rim),0 2px 3px var(--shadow);opacity:0;transition:opacity .22s;}
.ds-mode button[aria-pressed=true]{color:var(--primary-ink)}
.ds-mode button[aria-pressed=true]::before{opacity:1}
.ds-mode .ds-tab-ink{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:4px;opacity:0;transition:opacity .22s;z-index:-1;}
.ds-mode button[aria-pressed=true] .ds-tab-ink{opacity:1}
.ds-mode button:active{transform:scale(.97)}
.ds-toolbar{display:flex;align-items:center;gap:5px;min-height:45px;flex-wrap:wrap;padding:6px 12px;border-bottom:1px solid var(--border);background:var(--surface);}
.ds-format{display:flex;align-items:center;justify-content:center;height:31px;min-width:32px;padding:0 6px;border:1px solid transparent;border-radius:6px;background:none;color:var(--muted);font:700 14px/1 "Space Grotesk",sans-serif;transition:color .22s,background-color .22s,border-color .22s,transform .22s var(--ease);}
.ds-format[data-format=italic]{font-style:italic;font-family:Georgia,serif;font-size:17px}
.ds-format[data-format=code]{font:12px/1 var(--mono);letter-spacing:-.08em}
.ds-format[data-format=heading]{font-size:14px}
.ds-format .chain{position:relative;width:17px;height:15px;transform:rotate(-40deg)}
.ds-format .chain::before,.ds-format .chain::after{content:"";position:absolute;width:10px;height:7px;border:1.3px solid currentColor;border-radius:4px;top:4px;}
.ds-format .chain::before{left:0}.ds-format .chain::after{right:0}
.ds-format:active:not(:disabled){transform:scale(.94)}
.ds-format:disabled{opacity:.38;cursor:default}
@media(hover:hover) and (pointer:fine){.ds-format:hover:not(:disabled){color:var(--ink);background-color:var(--hover);border-color:var(--border)}.ds-mode button:not([aria-pressed=true]):hover{color:var(--ink)}}
.ds-divider{height:18px;width:1px;background:var(--border);margin:0 4px;}
.ds-writing{position:relative;background:var(--well);}
.ds-writing:focus-within{box-shadow:inset 0 0 0 1px var(--focus);}
.ds-writing textarea{display:block;width:100%;height:248px;min-height:180px;resize:vertical;border:0;outline:0;background:transparent;font:13.5px/1.8 var(--mono);letter-spacing:-.025em;padding:21px 18px;color:var(--code);caret-color:var(--ink);tab-size:2;overflow-wrap:break-word;}
.ds-writing textarea::placeholder{color:var(--quiet)}
.ds-writing textarea::selection{background:var(--selection);color:var(--ink)}
.ds-preview{min-height:248px;padding:21px 18px;color:var(--ink);font-size:14px;line-height:1.6;overflow-wrap:anywhere;}
.ds-preview h1,.ds-preview h2,.ds-preview h3,.ds-preview h4,.ds-preview h5,.ds-preview h6{margin:0 0 12px;font-size:24px;line-height:1.2;letter-spacing:-.04em;font-weight:700}
.ds-preview h2{font-size:21px}.ds-preview h3,.ds-preview h4,.ds-preview h5,.ds-preview h6{font-size:17px}
.ds-preview p,.ds-preview ul,.ds-preview ol,.ds-preview blockquote,.ds-preview pre{margin:0 0 13px;}
.ds-preview ul,.ds-preview ol{padding-left:20px}.ds-preview ul{list-style:disc}.ds-preview ol{list-style:decimal}
.ds-preview blockquote{padding-left:12px;border-left:2px solid var(--control-border);color:var(--muted)}
.ds-preview code{font:12px/1.6 var(--mono);border:1px solid var(--border);border-radius:4px;background:var(--surface);padding:2px 4px}
.ds-preview pre{border:1px solid var(--border);border-radius:7px;padding:12px;background:var(--surface);overflow:auto;white-space:pre-wrap}
.ds-preview pre code{border:0;background:none;padding:0;}
.ds-preview a{text-decoration:underline;text-underline-offset:3px;color:var(--ink)}
.ds-preview hr{border:0;border-top:1px solid var(--border);margin:16px 0}
.ds-preview>*:last-child{margin-bottom:0}
.ds-empty{color:var(--muted)}
.ds-footer{min-height:41px;padding:0 15px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid var(--border);font:10px/1.4 var(--mono);color:var(--muted);letter-spacing:-.035em;}
.ds-footer-count{white-space:nowrap;}
@media(max-width:450px){body{padding:12px}.ds-header{padding:10px;gap:7px}.ds-document{gap:7px}.ds-file-icon{width:27px;height:27px;font-size:9px}.ds-document h1{font-size:13px}.ds-mode button{min-width:51px;padding:0 7px;font-size:11px}.ds-toolbar{padding:5px 8px;gap:3px}.ds-writing textarea{font-size:13px;padding:16px 13px}.ds-preview{padding:16px 13px}.ds-footer{padding:0 12px}}
@media(prefers-reduced-motion:reduce){.ds-editor *,.ds-editor *::before,.ds-editor *::after{transition:none!important;animation:none!important}.ds-mode button:active,.ds-format:active:not(:disabled){transform:none}}`;

export function MarkdownEditor({ className = '' }: MarkdownEditorProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (()=>{
     const root=document.documentElement,editor=rootEl.querySelector('.ds-editor'),source=rootEl.querySelector('#markdown-source'),preview=rootEl.querySelector('#markdown-preview'),count=rootEl.querySelector('#markdown-count');
     const modes=[...editor.querySelectorAll('[data-mode]')],formats=[...editor.querySelectorAll('[data-format]')],motion=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme:dark)');
     let currentMode='write',selection=[0,0];
     function remember(){selection=[source.selectionStart,source.selectionEnd]}
     function update(){const words=(source.value.match(/[\p{L}\p{N}]+(?:['’_-][\p{L}\p{N}]+)*/gu)||[]).length;count.textContent=words+(words===1?' word':' words');if(currentMode==='preview')renderPreview();}
     function changeText(text,start,end,nextStart,nextEnd){source.setRangeText(text,start,end,'end');source.focus();source.setSelectionRange(nextStart,nextEnd);remember();update();}
     function format(type){
      let [a,b]=selection;const value=source.value; a=Math.min(a,value.length);b=Math.min(b,value.length);let selected=value.slice(a,b);
      if(type==='heading'){
       const start=value.lastIndexOf('\n',a-1)+1;let end=value.indexOf('\n',b);if(end<0)end=value.length;
       const lines=value.slice(start,end),prefix=/^#{1,6}\s/.test(lines)?'':'# ';
       const replacement=prefix?lines.split('\n').map(l=>prefix+l).join('\n'):lines.replace(/^#{1,6}\s/gm,'');
       changeText(replacement,start,end,start,start+replacement.length);return;
      }
      if(type==='link'){const label=selected||'link text',text='['+label+'](https://example.com)',urlStart=a+label.length+3;changeText(text,a,b,urlStart,urlStart+19);return;}
      const token=type==='bold'?'**':type==='italic'?'*':selected.includes('\n')?'\x60\x60\x60\n':'\x60';
      const close=token==='\x60\x60\x60\n'?'\n\x60\x60\x60':token;
      if(selected&&value.slice(Math.max(0,a-token.length),a)===token&&value.slice(b,b+close.length)===close){
       changeText(selected,a-token.length,b+close.length,a-token.length,b-token.length);return;
      }
      const inner=selected||({bold:'bold text',italic:'italic text',code:'code'}[type]||'');
      changeText(token+inner+close,a,b,a+token.length,a+token.length+inner.length);
     }
     function safeLink(url){try{const parsed=new URL(url);return ['https:','http:','mailto:'].includes(parsed.protocol)?parsed.href:null;}catch{return null;}}
     // Deliberately small Markdown subset. Render text into nodes; never inject user HTML.
     function appendInline(parent,text){
      const re=/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\))/g;let last=0,m;
      while((m=re.exec(text))){
       if(m.index>last)parent.append(document.createTextNode(text.slice(last,m.index)));
       const t=m[0];let node;
       if(t[0]==='`'){node=document.createElement('code');node.textContent=t.slice(1,-1);}
       else if(t.startsWith('**')){node=document.createElement('strong');node.textContent=t.slice(2,-2);}
       else if(t[0]==='*'){node=document.createElement('em');node.textContent=t.slice(1,-1);}
       else{const parts=t.match(/^\[([^\]]+)\]\(([^)]+)\)$/),href=parts&&safeLink(parts[2]);if(href){node=document.createElement('a');node.textContent=parts[1];node.href=href;node.target='_blank';node.rel='noopener noreferrer';}}
       parent.append(node||document.createTextNode(t));last=re.lastIndex;
      }
      if(last<text.length)parent.append(document.createTextNode(text.slice(last)));
     }
     function renderPreview(){
      preview.replaceChildren();const lines=source.value.split(/\r?\n/);let i=0;
      if(!source.value.trim()){const p=document.createElement('p');p.className='ds-empty';p.textContent='Nothing to preview yet.';preview.append(p);return;}
      while(i<lines.length){
       const line=lines[i];if(!line.trim()){i++;continue;}
       if(/^\s*`{3}/.test(line)){let code=[];i++;while(i<lines.length&&!/^\s*`{3}/.test(lines[i]))code.push(lines[i++]);if(i<lines.length)i++;const pre=document.createElement('pre'),node=document.createElement('code');node.textContent=code.join('\n');pre.append(node);preview.append(pre);continue;}
       let m=line.match(/^(#{1,6})\s+(.*)$/);if(m){const h=document.createElement('h'+m[1].length);appendInline(h,m[2]);preview.append(h);i++;continue;}
       if(/^\s*(?:---+|\*\*\*+)\s*$/.test(line)){preview.append(document.createElement('hr'));i++;continue;}
       if(/^\s*[-*+]\s+/.test(line)||/^\s*\d+[.)]\s+/.test(line)){const ordered=/^\s*\d+[.)]\s+/.test(line),pattern=ordered?/^\s*\d+[.)]\s+/:/^\s*[-*+]\s+/,list=document.createElement(ordered?'ol':'ul');while(i<lines.length&&pattern.test(lines[i])){const li=document.createElement('li');appendInline(li,lines[i++].replace(pattern,''));list.append(li);}preview.append(list);continue;}
       if(/^>\s?/.test(line)){const q=document.createElement('blockquote');let text=[];while(i<lines.length&&/^>\s?/.test(lines[i]))text.push(lines[i++].replace(/^>\s?/,''));appendInline(q,text.join(' '));preview.append(q);continue;}
       const p=document.createElement('p');let text=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(#{1,6}\s|>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+|\s*`{3}|\s*---+\s*$)/.test(lines[i]))text.push(lines[i++]);appendInline(p,text.join(' '));preview.append(p);
      }
     }
     function setMode(mode){
      currentMode=mode;const show=mode==='preview';
      if(show)preview.style.minHeight=source.offsetHeight+'px';source.hidden=show;preview.hidden=!show;formats.forEach(b=>b.disabled=show);
      modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
      if(show)renderPreview();else source.setSelectionRange(...selection);
     }
     // Keep the textarea selection even when a toolbar button is clicked.
     ['select','keyup','click','input','focus'].forEach(name=>source.addEventListener(name,()=>{remember();if(name==='input')update()}));
     formats.forEach(b=>{b.addEventListener('pointerdown',e=>{if(document.activeElement===source&&e.button===0)e.preventDefault()});b.addEventListener('click',()=>format(b.dataset.format))});
     source.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&['b','i'].includes(e.key.toLowerCase())){e.preventDefault();remember();format(e.key.toLowerCase()==='b'?'bold':'italic');}});
     modes.forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.mode);pulse()}));
     // Shared ASCII carbon texture, drawn once per resize/theme; short directional sweep on mode changes.
     const header=editor.querySelector('.ds-header-material canvas'),tabs=modes.map(b=>b.querySelector('canvas'));
     const alphabet='08X8S0+010X:',noise=(x,y)=>{let n=Math.imul(x+17,374761393)+Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
     const dark=()=>{let theme=root.getAttribute('data-theme');if(theme==='dark'||theme==='light')return theme==='dark';if(root.classList.contains('dark'))return true;if(root.classList.contains('light'))return false;return system.matches;};
     const rgba=(n,a)=>'rgba('+n+','+n+','+n+','+Math.max(0,Math.min(1,a))+')';
     const surfaces=[header,...tabs].map((canvas,i)=>({canvas,tab:i>0,w:0,h:0,ctx:canvas.getContext('2d'),dpr:1,cells:[]}));
     function resize(){
      for(const s of surfaces){const {canvas,ctx}=s;if(!ctx)continue;s.w=canvas.clientWidth;s.h=canvas.clientHeight;if(!s.w||!s.h)continue;s.dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(s.w*s.dpr);canvas.height=Math.round(s.h*s.dpr);s.cells=[];const pitch=s.tab?5.6:6.8;
       for(let y=0;y<Math.ceil(s.h/pitch);y++)for(let x=0;x<Math.ceil(s.w/pitch);x++){const n=noise(x,y);s.cells.push({x:(x+.5)*pitch,y:(y+.5)*pitch,n,c:alphabet[Math.floor(n*alphabet.length)]});}}
      draw();
     }
     function draw(p=1){
      const front=-.2+p*1.6,active=Math.sin(p*Math.PI);
      for(const s of surfaces){const {ctx,w,h,dpr,tab,cells}=s;if(!w||!h||!ctx)continue;
       ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const tone=tab?(dark()?54:226):(dark()?225:60);
       ctx.font=(tab?'5.1px':'6px')+' Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
       for(const q of cells){const u=q.x/w,v=q.y/h,curve=Math.exp(-Math.pow((v-(.93-.67*u+.09*Math.sin(u*11)))/.28,2));const wave=Math.exp(-Math.pow((u+.34*(1-v)-front)/.15,2))*active;
        const protect=tab?.70:1-.94*Math.exp(-Math.pow((u-.20)/.27,2)-Math.pow((v-.49)/.5,2));
        const light=(.025+(tab?.26:.34)*curve+(tab?.33:.17)*wave)*protect;
        if(q.n>.66&&light>.16){ctx.fillStyle=rgba(tone,light*.15);ctx.fillRect(q.x-2,q.y-2,4,4);}
        ctx.fillStyle=rgba(tone,light*(.35+.65*q.n));ctx.fillText(q.c,q.x,q.y);
       }
      }
     }
     let raf=0,start=null;
     function frame(t){if(document.hidden||motion.matches||!editor.isConnected){raf=0;draw();return;}if(start===null)start=t;const p=Math.min(1,(t-start)/420);draw(p);if(p<1)raf=requestAnimationFrame(frame);else{raf=0;draw();}}
     function pulse(){if(raf)cancelAnimationFrame(raf);raf=0;start=null;if(motion.matches||document.hidden){draw();return;}raf=requestAnimationFrame(frame);}
     if('ResizeObserver'in window)new ResizeObserver(resize).observe(editor);else window.addEventListener('resize',resize);
     if('MutationObserver'in window)new MutationObserver(()=>draw()).observe(root,{attributes:true,attributeFilter:['data-theme','class']});
     system.addEventListener?.('change',()=>draw());
     motion.addEventListener?.('change',()=>{if(motion.matches){if(raf)cancelAnimationFrame(raf);raf=0;draw();}});
     document.addEventListener('visibilitychange',()=>{if(raf)cancelAnimationFrame(raf);raf=0;draw();});
     remember();update();resize();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <section className="ds-editor w-full" aria-labelledby="file-title">
 <header className="ds-header flex items-center justify-between">
  <div className="ds-header-material" aria-hidden="true"><canvas></canvas></div>
  <div className="ds-document min-w-0"><span className="ds-file-icon" aria-hidden="true">MD</span><h1 id="file-title">README.md</h1></div>
  <div className="ds-mode flex items-center" role="group" aria-label="Editor mode">
   <button type="button" data-mode="write" aria-pressed="true"><canvas className="ds-tab-ink" aria-hidden="true"></canvas><span>Write</span></button>
   <button type="button" data-mode="preview" aria-pressed="false"><canvas className="ds-tab-ink" aria-hidden="true"></canvas><span>Preview</span></button>
  </div>
 </header>
 <div className="ds-toolbar flex items-center" role="group" aria-label="Markdown formatting">
  <button className="ds-format" data-format="bold" type="button" aria-label="Bold" title="Bold (Ctrl/Command+B)">B</button>
  <button className="ds-format" data-format="italic" type="button" aria-label="Italic" title="Italic (Ctrl/Command+I)">I</button>
  <button className="ds-format" data-format="heading" type="button" aria-label="Heading" title="Heading">H</button>
  <span className="ds-divider" aria-hidden="true"></span>
  <button className="ds-format" data-format="link" type="button" aria-label="Insert link" title="Insert link"><span className="chain" aria-hidden="true"></span></button>
  <button className="ds-format" data-format="code" type="button" aria-label="Code" title="Inline code or code block">&lt;/&gt;</button>
 </div>
 <div className="ds-writing">
  <textarea id="markdown-source" aria-label="Markdown content" spellCheck="false" placeholder="# Heading\n\nWrite your **markdown** content here..." defaultValue={"# My Project\n\nA small toolkit for building better interfaces.\n\n- Accessible components\n- Clean, reusable code"} />
  <div className="ds-preview" id="markdown-preview" role="region" aria-label="Rendered Markdown preview" hidden></div>
 </div>
 <footer className="ds-footer">
  <span>Markdown</span><span className="ds-footer-count" id="markdown-count">0 words</span>
 </footer>
</section>
    </div>
  );
}

export default MarkdownEditor;
