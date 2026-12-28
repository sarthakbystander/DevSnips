/**
 * CheckboxStyled — DevSnips Monochrome ASCII Material
 * Tactile monochrome checkbox group built with the DevSnips button material tokens — beveled checked/indeterminate faces, recessed wells, procedural ASCII dither texture, dual light/dark themes, live parent/child sync, and accessible error state.
 */
import { useEffect, useRef } from 'react';

export interface CheckboxStyledProps {
  className?: string;
}

const COMPONENT_CSS = `.ds-cb-group{
  --ds-btn-font:'Space Grotesk',ui-sans-serif,system-ui,-apple-system,sans-serif;
  --ds-font-mono:'DM Mono',ui-monospace,SFMono-Regular,Menlo,monospace;
  --ds-btn-height:49px;
  --ds-btn-radius:9px;
  --ds-btn-border-width:1px;
  --ds-btn-duration:240ms;
  --ds-btn-ease:cubic-bezier(.22,.8,.28,1.06);

  /* Light theme — mirrors DevSnips button tokens */
  --ds-cb-bg:#f5f5f5;
  --ds-cb-panel:#f9f9f9;
  --ds-cb-panel-border:rgba(0,0,0,.11);
  --ds-cb-panel-top:#ffffff;
  --ds-cb-panel-bottom:#efefef;
  --ds-cb-panel-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 10px 26px -14px rgba(0,0,0,.22),0 2px 6px rgba(0,0,0,.06);
  --ds-cb-divider:rgba(0,0,0,.075);
  --ds-cb-row-hover:rgba(0,0,0,.032);
  --ds-cb-fg:#1a1a1a;
  --ds-cb-muted:#5f5f5f;
  --ds-cb-chip-bg:rgba(0,0,0,.05);
  --ds-cb-chip-border:rgba(0,0,0,.10);
  --ds-cb-chip-fg:#3a3a3a;

  /* Unchecked machined well */
  --ds-cb-well-top:#e8e8e8;
  --ds-cb-well-bottom:#f7f7f7;
  --ds-cb-well-border:#bcbcbc;
  --ds-cb-well-hover-border:#7c7c7c;
  --ds-cb-well-shadow:inset 0 1.5px 2.5px rgba(0,0,0,.14),0 1px 0 rgba(255,255,255,.9);

  /* Checked / indeterminate face (exact button primary light surface #222222) */
  --ds-btn-surface:#222222;
  --ds-btn-top:#363636;
  --ds-btn-bottom:#111111;
  --ds-btn-fg:#f4f4f4;
  --ds-btn-rim:#202020;
  --ds-btn-highlight:#585858;
  --ds-btn-shadow:rgba(0,0,0,.24);
  --ds-btn-inset:rgba(255,255,255,.12);
  --ds-btn-focus:#242424;
  --ds-cb-tex:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='24'%20height='24'%3E%3Cg%20fill='%23c3c3c3'%3E%3Crect%20x='0'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.23'/%3E%3Crect%20x='6'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.28'/%3E%3Crect%20x='12'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.22'/%3E%3Crect%20x='18'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.10'/%3E%3Crect%20x='0'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.15'/%3E%3Crect%20x='6'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.22'/%3E%3Crect%20x='12'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.15'/%3E%3Crect%20x='18'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='0'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.22'/%3E%3Crect%20x='6'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.16'/%3E%3Crect%20x='12'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='18'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='0'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.24'/%3E%3Crect%20x='6'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.18'/%3E%3Crect%20x='12'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.08'/%3E%3Crect%20x='18'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.16'/%3E%3C/g%3E%3Cg%20fill='%23e8e8e8'%20font-family='monospace'%20font-size='5.2'%20text-anchor='middle'%20dominant-baseline='central'%3E%3Ctext%20x='3'%20y='3'%20opacity='0.31'%3E8%3C/text%3E%3Ctext%20x='9'%20y='3'%20opacity='0.41'%3E8%3C/text%3E%3Ctext%20x='15'%20y='3'%20opacity='0.34'%3E0%3C/text%3E%3Ctext%20x='21'%20y='3'%20opacity='0.16'%3E8%3C/text%3E%3Ctext%20x='3'%20y='9'%20opacity='0.21'%3EX%3C/text%3E%3Ctext%20x='9'%20y='9'%20opacity='0.33'%3E1%3C/text%3E%3Ctext%20x='15'%20y='9'%20opacity='0.24'%3E0%3C/text%3E%3Ctext%20x='21'%20y='9'%20opacity='0.15'%3ES%3C/text%3E%3Ctext%20x='3'%20y='15'%20opacity='0.33'%3E0%3C/text%3E%3Ctext%20x='9'%20y='15'%20opacity='0.25'%3E%2B%3C/text%3E%3Ctext%20x='15'%20y='15'%20opacity='0.33'%3E0%3C/text%3E%3Ctext%20x='21'%20y='15'%20opacity='0.17'%3E8%3C/text%3E%3Ctext%20x='3'%20y='21'%20opacity='0.37'%3E8%3C/text%3E%3Ctext%20x='9'%20y='21'%20opacity='0.29'%3E%2B%3C/text%3E%3Ctext%20x='15'%20y='21'%20opacity='0.15'%3E0%3C/text%3E%3Ctext%20x='21'%20y='21'%20opacity='0.28'%3E8%3C/text%3E%3C/g%3E%3Cpath%20d='M3%200h1v1h-1zM15%200h1v1h-1zM6%206h1v1h-1zM9%206h1v1h-1zM6%209h1v1h-1zM15%209h1v1h-1zM0%2012h1v1h-1zM15%2012h1v1h-1zM3%2015h1v1h-1zM9%2015h1v1h-1zM21%2015h1v1h-1zM6%2018h1v1h-1zM12%2018h1v1h-1zM9%2021h1v1h-1zM12%2021h1v1h-1z'%20fill='%23e8e8e8'%20opacity='0.08'/%3E%3C/svg%3E");

  /* Semantic error / destructive (#a52736) */
  --ds-btn-danger-surface:#a52736;
  --ds-btn-danger-top:#b83543;
  --ds-btn-danger-bottom:#861925;
  --ds-btn-danger-fg:#fff6f6;
  --ds-btn-danger-rim:#a32a37;
  --ds-btn-danger-highlight:#c94e5b;
  --ds-cb-danger-text:#9b1f2e;
  --ds-cb-danger-well:rgba(165,39,54,.06);
  --ds-cb-tex-danger:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='24'%20height='24'%3E%3Cg%20fill='%23f2949e'%3E%3Crect%20x='0'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.17'/%3E%3Crect%20x='6'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='12'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.24'/%3E%3Crect%20x='18'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='0'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.15'/%3E%3Crect%20x='6'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='12'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='18'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='0'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.25'/%3E%3Crect%20x='6'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.10'/%3E%3Crect%20x='12'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='18'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='0'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='6'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='12'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='18'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.06'/%3E%3C/g%3E%3Cg%20fill='%23ffe2e6'%20font-family='monospace'%20font-size='5.2'%20text-anchor='middle'%20dominant-baseline='central'%3E%3Ctext%20x='3'%20y='3'%20opacity='0.23'%3EX%3C/text%3E%3Ctext%20x='9'%20y='3'%20opacity='0.27'%3ES%3C/text%3E%3Ctext%20x='15'%20y='3'%20opacity='0.36'%3E0%3C/text%3E%3Ctext%20x='21'%20y='3'%20opacity='0.32'%3E0%3C/text%3E%3Ctext%20x='3'%20y='9'%20opacity='0.21'%3E0%3C/text%3E%3Ctext%20x='9'%20y='9'%20opacity='0.29'%3ES%3C/text%3E%3Ctext%20x='15'%20y='9'%20opacity='0.29'%3ES%3C/text%3E%3Ctext%20x='21'%20y='9'%20opacity='0.15'%3EX%3C/text%3E%3Ctext%20x='3'%20y='15'%20opacity='0.38'%3E8%3C/text%3E%3Ctext%20x='9'%20y='15'%20opacity='0.15'%3E0%3C/text%3E%3Ctext%20x='15'%20y='15'%20opacity='0.33'%3E8%3C/text%3E%3Ctext%20x='21'%20y='15'%20opacity='0.17'%3E0%3C/text%3E%3Ctext%20x='3'%20y='21'%20opacity='0.31'%3E8%3C/text%3E%3Ctext%20x='9'%20y='21'%20opacity='0.31'%3E0%3C/text%3E%3Ctext%20x='15'%20y='21'%20opacity='0.17'%3E0%3C/text%3E%3Ctext%20x='21'%20y='21'%20opacity='0.12'%3E8%3C/text%3E%3C/g%3E%3Cpath%20d='M0%203h1v1h-1zM3%203h1v1h-1zM9%203h1v1h-1zM12%203h1v1h-1zM3%206h1v1h-1zM21%206h1v1h-1zM9%209h1v1h-1zM12%209h1v1h-1zM15%209h1v1h-1zM0%2012h1v1h-1zM9%2012h1v1h-1zM18%2012h1v1h-1zM21%2012h1v1h-1zM3%2015h1v1h-1zM9%2015h1v1h-1zM12%2015h1v1h-1zM15%2015h1v1h-1zM21%2015h1v1h-1zM18%2018h1v1h-1zM21%2018h1v1h-1zM15%2021h1v1h-1zM18%2021h1v1h-1z'%20fill='%23ffe2e6'%20opacity='0.08'/%3E%3C/svg%3E");

  color-scheme:light;
  font-family:var(--ds-btn-font);
  color:var(--ds-cb-fg);
  background:linear-gradient(180deg,var(--ds-cb-panel-top),var(--ds-cb-panel-bottom));
  border:var(--ds-btn-border-width) solid var(--ds-cb-panel-border);
  border-radius:12px;
  box-shadow:var(--ds-cb-panel-shadow);
  width:100%;
  max-width:26rem;
  margin:0;
  padding:0;
  overflow:hidden;
  transition:background-color var(--ds-btn-duration) var(--ds-btn-ease),border-color var(--ds-btn-duration) var(--ds-btn-ease),color var(--ds-btn-duration) var(--ds-btn-ease);
}

@media(prefers-color-scheme:dark){
  :where(:root:not(.light):not([data-theme="light"])) .ds-cb-group:not(.light):not([data-theme="light"]){
    --ds-cb-bg:#181818;
    --ds-cb-panel:#1d1d1d;
    --ds-cb-panel-border:rgba(255,255,255,.10);
    --ds-cb-panel-top:#222222;
    --ds-cb-panel-bottom:#191919;
    --ds-cb-panel-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 14px 32px -14px rgba(0,0,0,.68),0 2px 6px rgba(0,0,0,.36);
    --ds-cb-divider:rgba(255,255,255,.07);
    --ds-cb-row-hover:rgba(255,255,255,.038);
    --ds-cb-fg:#f0f0f0;
    --ds-cb-muted:#9b9b9b;
    --ds-cb-chip-bg:rgba(255,255,255,.06);
    --ds-cb-chip-border:rgba(255,255,255,.10);
    --ds-cb-chip-fg:#d0d0d0;
    --ds-cb-well-top:#141414;
    --ds-cb-well-bottom:#202020;
    --ds-cb-well-border:#404040;
    --ds-cb-well-hover-border:#787878;
    --ds-cb-well-shadow:inset 0 1.5px 3px rgba(0,0,0,.62),0 1px 0 rgba(255,255,255,.05);
    --ds-btn-surface:#e5e5e5;
    --ds-btn-top:#fcfcfc;
    --ds-btn-bottom:#c5c5c5;
    --ds-btn-fg:#191919;
    --ds-btn-rim:#d1d1d1;
    --ds-btn-highlight:#ffffff;
    --ds-btn-shadow:rgba(0,0,0,.50);
    --ds-btn-inset:rgba(255,255,255,.82);
    --ds-btn-focus:#d4d4d4;
    --ds-cb-tex:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='24'%20height='24'%3E%3Cg%20fill='%23666666'%3E%3Crect%20x='0'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='6'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.24'/%3E%3Crect%20x='12'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='18'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='0'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.13'/%3E%3Crect%20x='6'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='12'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.13'/%3E%3Crect%20x='18'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.07'/%3E%3Crect%20x='0'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='6'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.14'/%3E%3Crect%20x='12'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.17'/%3E%3Crect%20x='18'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.08'/%3E%3Crect%20x='0'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='6'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.15'/%3E%3Crect%20x='12'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.07'/%3E%3Crect%20x='18'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.14'/%3E%3C/g%3E%3Cg%20fill='%23303030'%20font-family='monospace'%20font-size='5.2'%20text-anchor='middle'%20dominant-baseline='central'%3E%3Ctext%20x='3'%20y='3'%20opacity='0.27'%3E8%3C/text%3E%3Ctext%20x='9'%20y='3'%20opacity='0.35'%3E8%3C/text%3E%3Ctext%20x='15'%20y='3'%20opacity='0.29'%3E0%3C/text%3E%3Ctext%20x='21'%20y='3'%20opacity='0.14'%3E8%3C/text%3E%3Ctext%20x='3'%20y='9'%20opacity='0.18'%3EX%3C/text%3E%3Ctext%20x='9'%20y='9'%20opacity='0.28'%3E1%3C/text%3E%3Ctext%20x='15'%20y='9'%20opacity='0.21'%3E0%3C/text%3E%3Ctext%20x='21'%20y='9'%20opacity='0.13'%3ES%3C/text%3E%3Ctext%20x='3'%20y='15'%20opacity='0.29'%3E0%3C/text%3E%3Ctext%20x='9'%20y='15'%20opacity='0.21'%3E%2B%3C/text%3E%3Ctext%20x='15'%20y='15'%20opacity='0.28'%3E0%3C/text%3E%3Ctext%20x='21'%20y='15'%20opacity='0.15'%3E8%3C/text%3E%3Ctext%20x='3'%20y='21'%20opacity='0.32'%3E8%3C/text%3E%3Ctext%20x='9'%20y='21'%20opacity='0.25'%3E%2B%3C/text%3E%3Ctext%20x='15'%20y='21'%20opacity='0.13'%3E0%3C/text%3E%3Ctext%20x='21'%20y='21'%20opacity='0.24'%3E8%3C/text%3E%3C/g%3E%3Cpath%20d='M3%200h1v1h-1zM15%200h1v1h-1zM6%206h1v1h-1zM9%206h1v1h-1zM6%209h1v1h-1zM15%209h1v1h-1zM0%2012h1v1h-1zM15%2012h1v1h-1zM3%2015h1v1h-1zM9%2015h1v1h-1zM21%2015h1v1h-1zM6%2018h1v1h-1zM12%2018h1v1h-1zM9%2021h1v1h-1zM12%2021h1v1h-1z'%20fill='%23303030'%20opacity='0.07'/%3E%3C/svg%3E");
    --ds-cb-danger-text:#f08895;
    --ds-cb-danger-well:rgba(165,39,54,.14);
    color-scheme:dark;
  }
}

:is(.dark,[data-theme="dark"]) .ds-cb-group,
.ds-cb-group:is(.dark,[data-theme="dark"]){
  --ds-cb-bg:#181818;
  --ds-cb-panel:#1d1d1d;
  --ds-cb-panel-border:rgba(255,255,255,.10);
  --ds-cb-panel-top:#222222;
  --ds-cb-panel-bottom:#191919;
  --ds-cb-panel-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 14px 32px -14px rgba(0,0,0,.68),0 2px 6px rgba(0,0,0,.36);
  --ds-cb-divider:rgba(255,255,255,.07);
  --ds-cb-row-hover:rgba(255,255,255,.038);
  --ds-cb-fg:#f0f0f0;
  --ds-cb-muted:#9b9b9b;
  --ds-cb-chip-bg:rgba(255,255,255,.06);
  --ds-cb-chip-border:rgba(255,255,255,.10);
  --ds-cb-chip-fg:#d0d0d0;
  --ds-cb-well-top:#141414;
  --ds-cb-well-bottom:#202020;
  --ds-cb-well-border:#404040;
  --ds-cb-well-hover-border:#787878;
  --ds-cb-well-shadow:inset 0 1.5px 3px rgba(0,0,0,.62),0 1px 0 rgba(255,255,255,.05);
  --ds-btn-surface:#e5e5e5;
  --ds-btn-top:#fcfcfc;
  --ds-btn-bottom:#c5c5c5;
  --ds-btn-fg:#191919;
  --ds-btn-rim:#d1d1d1;
  --ds-btn-highlight:#ffffff;
  --ds-btn-shadow:rgba(0,0,0,.50);
  --ds-btn-inset:rgba(255,255,255,.82);
  --ds-btn-focus:#d4d4d4;
  --ds-cb-tex:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='24'%20height='24'%3E%3Cg%20fill='%23666666'%3E%3Crect%20x='0'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='6'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.24'/%3E%3Crect%20x='12'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='18'%20y='0'%20width='5.5'%20height='5.5'%20opacity='0.09'/%3E%3Crect%20x='0'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.13'/%3E%3Crect%20x='6'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='12'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.13'/%3E%3Crect%20x='18'%20y='6'%20width='5.5'%20height='5.5'%20opacity='0.07'/%3E%3Crect%20x='0'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.19'/%3E%3Crect%20x='6'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.14'/%3E%3Crect%20x='12'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.17'/%3E%3Crect%20x='18'%20y='12'%20width='5.5'%20height='5.5'%20opacity='0.08'/%3E%3Crect%20x='0'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.20'/%3E%3Crect%20x='6'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.15'/%3E%3Crect%20x='12'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.07'/%3E%3Crect%20x='18'%20y='18'%20width='5.5'%20height='5.5'%20opacity='0.14'/%3E%3C/g%3E%3Cg%20fill='%23303030'%20font-family='monospace'%20font-size='5.2'%20text-anchor='middle'%20dominant-baseline='central'%3E%3Ctext%20x='3'%20y='3'%20opacity='0.27'%3E8%3C/text%3E%3Ctext%20x='9'%20y='3'%20opacity='0.35'%3E8%3C/text%3E%3Ctext%20x='15'%20y='3'%20opacity='0.29'%3E0%3C/text%3E%3Ctext%20x='21'%20y='3'%20opacity='0.14'%3E8%3C/text%3E%3Ctext%20x='3'%20y='9'%20opacity='0.18'%3EX%3C/text%3E%3Ctext%20x='9'%20y='9'%20opacity='0.28'%3E1%3C/text%3E%3Ctext%20x='15'%20y='9'%20opacity='0.21'%3E0%3C/text%3E%3Ctext%20x='21'%20y='9'%20opacity='0.13'%3ES%3C/text%3E%3Ctext%20x='3'%20y='15'%20opacity='0.29'%3E0%3C/text%3E%3Ctext%20x='9'%20y='15'%20opacity='0.21'%3E%2B%3C/text%3E%3Ctext%20x='15'%20y='15'%20opacity='0.28'%3E0%3C/text%3E%3Ctext%20x='21'%20y='15'%20opacity='0.15'%3E8%3C/text%3E%3Ctext%20x='3'%20y='21'%20opacity='0.32'%3E8%3C/text%3E%3Ctext%20x='9'%20y='21'%20opacity='0.25'%3E%2B%3C/text%3E%3Ctext%20x='15'%20y='21'%20opacity='0.13'%3E0%3C/text%3E%3Ctext%20x='21'%20y='21'%20opacity='0.24'%3E8%3C/text%3E%3C/g%3E%3Cpath%20d='M3%200h1v1h-1zM15%200h1v1h-1zM6%206h1v1h-1zM9%206h1v1h-1zM6%209h1v1h-1zM15%209h1v1h-1zM0%2012h1v1h-1zM15%2012h1v1h-1zM3%2015h1v1h-1zM9%2015h1v1h-1zM21%2015h1v1h-1zM6%2018h1v1h-1zM12%2018h1v1h-1zM9%2021h1v1h-1zM12%2021h1v1h-1z'%20fill='%23303030'%20opacity='0.07'/%3E%3C/svg%3E");
  --ds-cb-danger-text:#f08895;
  --ds-cb-danger-well:rgba(165,39,54,.14);
  color-scheme:dark;
}

.ds-cb-group .ds-cb-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:14px 16px;
  border-bottom:1px solid var(--ds-cb-divider);
}
.ds-cb-group .ds-cb-legend{
  font-size:15px;
  font-weight:700;
  letter-spacing:-.025em;
  line-height:1.2;
  margin:0;
  padding:0;
  float:left;
}
.ds-cb-group .ds-cb-count{
  font-family:var(--ds-font-mono);
  font-size:11px;
  font-weight:500;
  letter-spacing:.04em;
  font-variant-numeric:tabular-nums;
  padding:3px 7px;
  border-radius:6px;
  background:var(--ds-cb-chip-bg);
  border:1px solid var(--ds-cb-chip-border);
  color:var(--ds-cb-chip-fg);
  white-space:nowrap;
}
.ds-cb-group .ds-cb-list{
  display:flex;
  flex-direction:column;
}
.ds-cb-group .ds-cb-row{
  position:relative;
  display:flex;
  align-items:flex-start;
  gap:12px;
  min-height:var(--ds-btn-height);
  padding:12px 16px;
  cursor:pointer;
  user-select:none;
  border-bottom:1px solid var(--ds-cb-divider);
  transition:background-color var(--ds-btn-duration) var(--ds-btn-ease);
}
.ds-cb-group .ds-cb-row:last-child{
  border-bottom:0;
}
.ds-cb-group .ds-cb-row:hover:not(.is-disabled){
  background:var(--ds-cb-row-hover);
}
.ds-cb-group .ds-cb-row.is-parent{
  background:var(--ds-cb-chip-bg);
}
.ds-cb-group .ds-cb-row.is-disabled{
  cursor:not-allowed;
  opacity:.58;
}
.ds-cb-group .ds-cb-input{
  position:absolute;
  width:1px;
  height:1px;
  margin:-1px;
  padding:0;
  overflow:hidden;
  clip-path:inset(50%);
  white-space:nowrap;
}
.ds-cb-group .ds-cb-box{
  position:relative;
  flex:0 0 20px;
  width:20px;
  height:20px;
  margin-top:1px;
  border-radius:6px;
  border:var(--ds-btn-border-width) solid var(--ds-cb-well-border);
  background:linear-gradient(180deg,var(--ds-cb-well-top),var(--ds-cb-well-bottom));
  box-shadow:var(--ds-cb-well-shadow);
  display:grid;
  place-items:center;
  color:var(--ds-btn-fg);
  overflow:hidden;
  transform:translateZ(0);
  transition:
    transform var(--ds-btn-duration) var(--ds-btn-ease),
    background var(--ds-btn-duration) var(--ds-btn-ease),
    border-color var(--ds-btn-duration) var(--ds-btn-ease),
    box-shadow var(--ds-btn-duration) var(--ds-btn-ease);
}
.ds-cb-group .ds-cb-box::before{
  content:"";
  position:absolute;
  inset:0;
  background-image:var(--ds-cb-tex);
  background-size:24px 24px;
  background-repeat:repeat;
  opacity:0;
  pointer-events:none;
  transition:opacity var(--ds-btn-duration) var(--ds-btn-ease);
}
.ds-cb-group .ds-cb-row:hover:not(.is-disabled):not(.is-invalid) .ds-cb-input:not(:checked):not(:indeterminate) + .ds-cb-box{
  border-color:var(--ds-cb-well-hover-border);
}
.ds-cb-group .ds-cb-row:active:not(.is-disabled) .ds-cb-box{
  transform:scale(.90);
}

/* Checked & Indeterminate — exact button primary surface + bevel + ASCII texture */
.ds-cb-group .ds-cb-input:checked + .ds-cb-box,
.ds-cb-group .ds-cb-input:indeterminate + .ds-cb-box{
  background:linear-gradient(180deg,var(--ds-btn-top),var(--ds-btn-bottom));
  border-color:var(--ds-btn-rim);
  box-shadow:
    inset 0 1px 0 var(--ds-btn-highlight),
    inset 0 -1px 0 var(--ds-btn-inset),
    0 2px 5px -1px var(--ds-btn-shadow),
    0 1px 1px rgba(0,0,0,.14);
}
.ds-cb-group .ds-cb-input:checked + .ds-cb-box::before,
.ds-cb-group .ds-cb-input:indeterminate + .ds-cb-box::before{
  opacity:1;
}

/* Error semantic state (#a52736) */
.ds-cb-group .ds-cb-row.is-invalid .ds-cb-box{
  border-color:var(--ds-btn-danger-rim);
  background:var(--ds-cb-danger-well);
}
.ds-cb-group .ds-cb-row.is-invalid .ds-cb-input:checked + .ds-cb-box{
  background:linear-gradient(180deg,var(--ds-btn-danger-top),var(--ds-btn-danger-bottom));
  border-color:var(--ds-btn-danger-rim);
  color:var(--ds-btn-danger-fg);
  box-shadow:
    inset 0 1px 0 var(--ds-btn-danger-highlight),
    0 2px 6px -1px rgba(165,39,54,.38);
}
.ds-cb-group .ds-cb-row.is-invalid .ds-cb-input:checked + .ds-cb-box::before{
  background-image:var(--ds-cb-tex-danger);
  opacity:1;
}

/* Keyboard focus ring — matches button focus token */
.ds-cb-group .ds-cb-input:focus-visible + .ds-cb-box{
  outline:2px solid var(--ds-btn-focus);
  outline-offset:2px;
}

/* Crisp check & dash SVG stroke reveal */
.ds-cb-group .ds-cb-svg{
  position:relative;
  z-index:1;
  width:13px;
  height:13px;
  overflow:visible;
}
.ds-cb-group .ds-cb-check,
.ds-cb-group .ds-cb-dash{
  fill:none;
  stroke:currentColor;
  stroke-width:2.35;
  stroke-linecap:round;
  stroke-linejoin:round;
  transition:stroke-dashoffset var(--ds-btn-duration) var(--ds-btn-ease),opacity 140ms ease;
}
.ds-cb-group .ds-cb-check{
  stroke-dasharray:18;
  stroke-dashoffset:18;
  opacity:0;
}
.ds-cb-group .ds-cb-dash{
  stroke-dasharray:10;
  stroke-dashoffset:10;
  opacity:0;
}
.ds-cb-group .ds-cb-input:checked:not(:indeterminate) + .ds-cb-box .ds-cb-check{
  stroke-dashoffset:0;
  opacity:1;
}
.ds-cb-group .ds-cb-input:indeterminate + .ds-cb-box .ds-cb-dash{
  stroke-dashoffset:0;
  opacity:1;
}

.ds-cb-group .ds-cb-copy{
  min-width:0;
  flex:1;
}
.ds-cb-group .ds-cb-title-line{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.ds-cb-group .ds-cb-label{
  font-size:14.5px;
  font-weight:700;
  letter-spacing:-.02em;
  line-height:1.3;
}
.ds-cb-group .ds-cb-tag{
  font-family:var(--ds-font-mono);
  font-size:10px;
  font-weight:500;
  letter-spacing:.06em;
  text-transform:uppercase;
  color:var(--ds-cb-muted);
  border:1px solid var(--ds-cb-chip-border);
  background:var(--ds-cb-chip-bg);
  padding:2px 5px;
  border-radius:5px;
  white-space:nowrap;
}
.ds-cb-group .ds-cb-desc{
  display:block;
  margin-top:2px;
  font-size:12.5px;
  line-height:1.45;
  color:var(--ds-cb-muted);
}
.ds-cb-group .ds-cb-error{
  display:block;
  margin-top:4px;
  font-family:var(--ds-font-mono);
  font-size:11px;
  font-weight:500;
  color:var(--ds-cb-danger-text);
}
.ds-cb-group .ds-cb-error[hidden]{
  display:none;
}

@media(prefers-reduced-motion:reduce){
  .ds-cb-group,
  .ds-cb-group .ds-cb-row,
  .ds-cb-group .ds-cb-box,
  .ds-cb-group .ds-cb-box::before,
  .ds-cb-group .ds-cb-check,
  .ds-cb-group .ds-cb-dash{
    transition:none!important;
  }
}`;

export function CheckboxStyled({ className = '' }: CheckboxStyledProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    // Guard against React 18 StrictMode double-mount binding duplicate listeners.
    if (rootEl.dataset.dsMounted === '1') return;
    rootEl.dataset.dsMounted = '1';
    (() => {
    (function(){
      const root = rootEl;
    
      var parent = root.querySelector('[data-ds-cb-parent]');
      var children = Array.prototype.slice.call(root.querySelectorAll('[data-ds-cb-child]'));
      var countEl = root.querySelector('[data-ds-cb-count]');
      var stateEl = root.querySelector('[data-ds-cb-state]');
      var reqInput = root.querySelector('[data-ds-cb-required]');
      var reqRow = root.querySelector('[data-ds-cb-required-row]');
      var reqErr = root.querySelector('[data-ds-cb-error]');
    
      function syncGroup() {
        var on = children.filter(function (el) { return el.checked; }).length;
        var total = children.length;
        if (parent) {
          parent.checked = on === total;
          parent.indeterminate = on > 0 && on < total;
          parent.setAttribute('aria-checked', on === total ? 'true' : on > 0 ? 'mixed' : 'false');
        }
        if (countEl) countEl.textContent = on + ' / ' + total + ' ON';
        if (stateEl) stateEl.textContent = on === total ? 'All' : on === 0 ? 'None' : 'Mixed';
      }
    
      if (parent) {
        parent.addEventListener('change', function () {
          var target = parent.checked;
          children.forEach(function (el) { el.checked = target; });
          syncGroup();
        });
      }
      children.forEach(function (el) {
        el.addEventListener('change', syncGroup);
      });
    
      if (reqInput && reqRow && reqErr) {
        var syncReq = function () {
          var invalid = !reqInput.checked;
          reqRow.classList.toggle('is-invalid', invalid);
          reqInput.setAttribute('aria-invalid', invalid ? 'true' : 'false');
          reqErr.hidden = !invalid;
        };
        reqInput.addEventListener('change', syncReq);
        syncReq();
      }
    
      syncGroup();
    })();
    })();
  }, []);

  return (
    <div ref={rootRef} className={`ds-react-host ${className}`.trim()}>
      <style>{COMPONENT_CSS}</style>
      <fieldset className="ds-cb-group" data-ds-checkbox-root>
  <div className="ds-cb-head">
    <legend className="ds-cb-legend">Notification preferences</legend>
    <span className="ds-cb-count" data-ds-cb-count aria-live="polite">2 / 3 ON</span>
  </div>

  <div className="ds-cb-list">
    
    <label className="ds-cb-row is-parent">
      <input type="checkbox" className="ds-cb-input" data-ds-cb-parent aria-controls="ds-cb-mentions ds-cb-releases ds-cb-weekly" />
      <span className="ds-cb-box" aria-hidden="true">
        <svg className="ds-cb-svg" viewBox="0 0 14 14"><path className="ds-cb-check" d="M2.5 7.4L5.6 10.5L11.5 3.8" /><path className="ds-cb-dash" d="M3 7H11" /></svg>
      </span>
      <span className="ds-cb-copy">
        <span className="ds-cb-title-line">
          <span className="ds-cb-label">All optional alerts</span>
          <span className="ds-cb-tag" data-ds-cb-state>Mixed</span>
        </span>
        <span className="ds-cb-desc">Toggle every non-required notification channel together.</span>
      </span>
    </label>

    
    <label className="ds-cb-row">
      <input id="ds-cb-mentions" type="checkbox" name="updates" defaultValue="mentions" defaultChecked className="ds-cb-input" data-ds-cb-child aria-describedby="ds-cb-mentions-desc" />
      <span className="ds-cb-box" aria-hidden="true">
        <svg className="ds-cb-svg" viewBox="0 0 14 14"><path className="ds-cb-check" d="M2.5 7.4L5.6 10.5L11.5 3.8" /></svg>
      </span>
      <span className="ds-cb-copy">
        <span className="ds-cb-label">Mentions &amp; reviews</span>
        <span id="ds-cb-mentions-desc" className="ds-cb-desc">Ping when a teammate requests review or tags you in a PR.</span>
      </span>
    </label>

    
    <label className="ds-cb-row">
      <input id="ds-cb-releases" type="checkbox" name="updates" defaultValue="releases" defaultChecked className="ds-cb-input" data-ds-cb-child aria-describedby="ds-cb-releases-desc" />
      <span className="ds-cb-box" aria-hidden="true">
        <svg className="ds-cb-svg" viewBox="0 0 14 14"><path className="ds-cb-check" d="M2.5 7.4L5.6 10.5L11.5 3.8" /></svg>
      </span>
      <span className="ds-cb-copy">
        <span className="ds-cb-label">Deploy &amp; release notes</span>
        <span id="ds-cb-releases-desc" className="ds-cb-desc">Status summaries when production builds succeed or fail.</span>
      </span>
    </label>

    
    <label className="ds-cb-row">
      <input id="ds-cb-weekly" type="checkbox" name="updates" defaultValue="weekly" className="ds-cb-input" data-ds-cb-child aria-describedby="ds-cb-weekly-desc" />
      <span className="ds-cb-box" aria-hidden="true">
        <svg className="ds-cb-svg" viewBox="0 0 14 14"><path className="ds-cb-check" d="M2.5 7.4L5.6 10.5L11.5 3.8" /></svg>
      </span>
      <span className="ds-cb-copy">
        <span className="ds-cb-label">Weekly digest</span>
        <span id="ds-cb-weekly-desc" className="ds-cb-desc">Single Monday snapshot of open issues and quota trends.</span>
      </span>
    </label>

    
    <label className="ds-cb-row is-disabled">
      <input type="checkbox" name="updates" defaultValue="billing" defaultChecked disabled className="ds-cb-input" aria-describedby="ds-cb-billing-desc" />
      <span className="ds-cb-box" aria-hidden="true">
        <svg className="ds-cb-svg" viewBox="0 0 14 14"><path className="ds-cb-check" d="M2.5 7.4L5.6 10.5L11.5 3.8" /></svg>
      </span>
      <span className="ds-cb-copy">
        <span className="ds-cb-title-line">
          <span className="ds-cb-label">Security &amp; billing alerts</span>
          <span className="ds-cb-tag">Required</span>
        </span>
        <span id="ds-cb-billing-desc" className="ds-cb-desc">Mandatory audit notices cannot be muted for this workspace.</span>
      </span>
    </label>

    
    <label className="ds-cb-row is-invalid" data-ds-cb-required-row>
      <input type="checkbox" name="ack" defaultValue="accepted" className="ds-cb-input" data-ds-cb-required aria-invalid="true" aria-describedby="ds-cb-ack-error" />
      <span className="ds-cb-box" aria-hidden="true">
        <svg className="ds-cb-svg" viewBox="0 0 14 14"><path className="ds-cb-check" d="M2.5 7.4L5.6 10.5L11.5 3.8" /></svg>
      </span>
      <span className="ds-cb-copy">
        <span className="ds-cb-label">Accept data retention policy</span>
        <span id="ds-cb-ack-error" className="ds-cb-error" role="alert" data-ds-cb-error>ERROR: Confirmation required before saving.</span>
      </span>
    </label>
  </div>
</fieldset>
    </div>
  );
}

export default CheckboxStyled;
