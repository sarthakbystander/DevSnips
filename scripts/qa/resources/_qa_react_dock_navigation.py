#!/usr/bin/env python3
"""Browser QA for the installable React DockNavigation (JSX and TSX).

Run with Playwright Chromium. Optional DEVSNIPS_QA_NODE_MODULES points to local
React 18, React DOM 18 and @babel/standalone packages instead of loading the
pinned CDN artifacts. Optional DEVSNIPS_QA_CHROMIUM provides a host browser.
"""

import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
DOCK = ROOT / "library/React/Components/Navigation/dock-navigation"
SCRIPTS = (
    ("react/umd/react.development.js", "react@18.3.1/umd/react.development.js"),
    ("react-dom/umd/react-dom.development.js", "react-dom@18.3.1/umd/react-dom.development.js"),
    ("@babel/standalone/babel.min.js", "@babel/standalone@7.28.4/babel.min.js"),
)
HOST = """<!doctype html>
<html lang="en" data-theme="dark">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body { margin: 13px; display: block; font: 16px Georgia,serif; background: #f2efea; color: #252525; }
  .shell { box-sizing: border-box; max-width: 600px; margin: 36px auto; padding: 22px;
    border: 1px solid #bab5ae; background: #faf8f3; }
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  button { font: 14px monospace; padding: 8px 12px; }
  .ds-item { display: inline-block; min-width: 0; }
  #slot, #other { max-width: 100%; margin-block: 28px; }
  .shell p { color: #393939; font-size: 15px; }
</style>
<div class="shell">
  <header class="bar"><a href="#about" class="ds-item">My app</a><button id="outside">Export</button></header>
  <div id="slot"></div><div id="other"></div>
  <p id="about">Two independently mounted docks, inside your own layout.</p>
</div>
</html>"""
PROBE = r"""
(() => {
  // Track only browser-level registrations owned by the feature. React's
  // unrelated document-selection and delegated DOM listeners are excluded.
  const nativeAdd = EventTarget.prototype.addEventListener;
  const nativeRemove = EventTarget.prototype.removeEventListener;
  const listeners = new Set();
  EventTarget.prototype.addEventListener = function(type, callback, options) {
    const watched = (this === window && ["resize", "hashchange"].includes(type))
      || (this === document && type === "visibilitychange")
      || (this instanceof MediaQueryList && type === "change");
    if (watched) {
      const entry = { target: this, type, callback };
      listeners.add(entry);
      if (options?.signal) nativeAdd.call(
        options.signal, "abort", () => listeners.delete(entry), { once: true }
      );
    }
    return nativeAdd.call(this, type, callback, options);
  };
  EventTarget.prototype.removeEventListener = function(type, callback, options) {
    for (const entry of listeners) {
      if (entry.target === this && entry.type === type && entry.callback === callback) {
        listeners.delete(entry);
      }
    }
    return nativeRemove.call(this, type, callback, options);
  };
  const observers = new Set();
  for (const key of ["ResizeObserver", "MutationObserver"]) {
    const Native = window[key];
    window[key] = class extends Native {
      observe(target, options) {
        super.observe(target, options);
        const tracksDock = key === "ResizeObserver" && target.matches?.("[data-dock]");
        const tracksTheme = key === "MutationObserver" && target === document.documentElement
          && options?.attributeFilter?.includes("data-theme");
        if (tracksDock || tracksTheme) observers.add(this);
      }
      disconnect() { super.disconnect(); observers.delete(this); }
    };
  }
  const nativeFrame = window.requestAnimationFrame.bind(window);
  const nativeCancel = window.cancelAnimationFrame.bind(window);
  const frames = new Set();
  window.requestAnimationFrame = callback => {
    const id = nativeFrame(now => { frames.delete(id); callback(now); });
    frames.add(id);
    return id;
  };
  window.cancelAnimationFrame = id => { frames.delete(id); nativeCancel(id); };
  window.dockResources = () => [listeners.size, observers.size, frames.size];
})();
"""
HARNESS = r"""
window.mountDock = id => {
  const node = document.getElementById(id);
  node.dockRoot = ReactDOM.createRoot(node);
  ReactDOM.flushSync(() => node.dockRoot.render(
    React.createElement(React.StrictMode, null, React.createElement(DockNavigation))
  ));
};
window.unmountDock = id => {
  const node = document.getElementById(id);
  node.dockRoot.unmount();
  delete node.dockRoot;
};
window.hostStyle = () => {
  const body = getComputedStyle(document.body);
  const html = getComputedStyle(document.documentElement);
  const button = getComputedStyle(document.querySelector("#outside"));
  const link = getComputedStyle(document.querySelector(".bar .ds-item"));
  return [body.margin, body.display, body.backgroundColor, body.fontFamily,
    html.colorScheme, button.fontFamily, button.outlineStyle, button.outlineOffset, link.display, link.minWidth];
};
"""


def load_component(page, filename):
    deps = os.environ.get("DEVSNIPS_QA_NODE_MODULES")
    for path, cdn in SCRIPTS:
        if deps:
            page.add_script_tag(path=str(Path(deps) / path))
        else:
            page.add_script_tag(url=f"https://unpkg.com/{cdn}")
    source = (DOCK / filename).read_text(encoding="utf-8")
    source = re.sub(
        r"^import \{ useEffect, useRef \} from ['\"]react['\"];",
        "const { useEffect, useRef } = React;",
        source,
        flags=re.M,
    )
    source = re.sub(r"^export (?=(?:function|interface) )", "", source, flags=re.M)
    source = re.sub(r"^export default DockNavigation;\s*$", "", source, flags=re.M)
    compiled = page.evaluate(
        """({source, name}) => Babel.transform(source, {
          filename: name,
          presets: name.endsWith(".tsx") ? ["react", "typescript"] : ["react"],
        }).code""",
        {"source": source, "name": filename},
    )
    page.add_script_tag(content=compiled + "\n" + HARNESS)


def main():
    failures = []

    def check(result, label):
        print(f"  {'ok' if result else 'FAIL'}: {label}")
        if not result:
            failures.append(label)

    proof = os.environ.get("DEVSNIPS_QA_PROOF")
    launch = {}
    if executable := os.environ.get("DEVSNIPS_QA_CHROMIUM"):
        launch["executable_path"] = executable

    with sync_playwright() as p:
        browser = p.chromium.launch(**launch)
        for filename in ("code.jsx", "code.tsx"):
            print(filename)
            page = browser.new_page(viewport={"width": 900, "height": 700}, color_scheme="light")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_content(HOST)
            page.add_script_tag(content=PROBE)
            load_component(page, filename)
            page.evaluate("document.querySelector('#slot').style.width = '250px'")
            page.locator("#outside").focus()
            before = page.evaluate("hostStyle()")
            page.evaluate("mountDock('slot')")
            page.locator("#slot .ds-item").last.wait_for()
            check(page.evaluate("hostStyle()") == before, "host body, focus styles, tokens and link layout stay unchanged")
            check(page.evaluate("""() => {
                const slot = document.querySelector('#slot');
                const nav = slot.querySelector('nav').getBoundingClientRect();
                const box = slot.getBoundingClientRect();
                return nav.left >= box.left - 1 && nav.right <= box.right + 1
                    && [...slot.querySelectorAll('.ds-item')].every(el => {
                      const target = el.getBoundingClientRect();
                      return target.width >= 44 && target.height >= 44;
                    });
            }"""), "250 px embedded dock fits its parent with 44 px targets")
            if proof and filename == "code.jsx":
                page.screenshot(path=str(Path(proof) / "embedded-250.png"))
            page.evaluate("document.querySelector('#slot').style.width = '428px'")
            page.evaluate("mountDock('other')")
            selector = "#slot nav"
            dock = page.locator(selector)
            first = dock.get_by_role("link").first
            first.focus()
            first.press("ArrowRight")
            check(dock.get_by_role("link").nth(1).evaluate("(n) => n === document.activeElement"), "ArrowRight moves focus")
            dock.get_by_role("link").nth(1).press("Enter")
            check(dock.locator('[aria-current="page"]').get_attribute("href") == "#safari", "keyboard activates the native hash link")
            focused_tile = dock.locator(".ds-tile").nth(1)
            page.wait_for_function("""() => {
                const tile = document.querySelector('#slot nav a:focus .ds-tile');
                const transform = tile && getComputedStyle(tile).transform;
                return transform && transform !== "none" && new DOMMatrixReadOnly(transform).a > 1.2
                    && dockResources()[2] === 0;
            }""", timeout=5000)
            page.evaluate("document.querySelector('#slot').style.width = '250px'")
            page.wait_for_function(
                "() => document.querySelector('#slot').getBoundingClientRect().width === 250",
                polling=50, timeout=5000,
            )
            page.wait_for_timeout(180)
            resized = focused_tile.evaluate("""tile => {
                const transform = getComputedStyle(tile).transform;
                const nav = tile.closest('nav');
                const bounds = nav.getBoundingClientRect();
                const slot = nav.closest('#slot').getBoundingClientRect();
                return {
                    identity: transform === "none" || new DOMMatrixReadOnly(transform).isIdentity,
                    fits: bounds.left >= slot.left - 1 && bounds.right <= slot.right + 1,
                    layout: getComputedStyle(nav).display,
                };
            }""")
            check(resized["identity"] and resized["fits"],
                  f"settled keyboard spring clears on host-only shrink ({resized})")
            page.evaluate("document.querySelector('#slot').style.width = '428px'")
            page.locator("#slot").get_by_role("button", name="Pixel").click()
            check(page.locator("#slot [data-dock]").get_attribute("data-skin") == "pixel"
                  and page.locator("#other [data-dock]").get_attribute("data-skin") == "carbon",
                  "skin changes stay inside their own instance")
            surface = page.locator("#slot nav")
            dark_surface = surface.evaluate("(n) => getComputedStyle(n).backgroundImage")
            page.evaluate("document.documentElement.dataset.theme = 'light'")
            check(surface.evaluate("(n) => getComputedStyle(n).backgroundImage") != dark_surface
                  and page.evaluate("getComputedStyle(document.body).backgroundColor") == before[2],
                  "host root theme changes dock material without restyling host")
            page.evaluate("document.documentElement.dataset.theme = 'dark'")
            page.emulate_media(reduced_motion="reduce")
            check(page.locator("#slot .ds-tile").first.evaluate("(e) => getComputedStyle(e).transitionDuration") == "0s",
                  "reduced-motion transition disabled")
            page.emulate_media(reduced_motion="no-preference")
            pending = page.evaluate("""() => {
                const tile = document.querySelector('#slot .ds-tile');
                const rect = tile.getBoundingClientRect();
                tile.parentElement.dispatchEvent(new PointerEvent('pointermove', {
                    bubbles: true, pointerType: 'mouse', clientX: rect.left + rect.width / 2
                }));
                const pendingFrames = dockResources()[2];
                unmountDock('slot');
                unmountDock('other');
                return pendingFrames;
            }""")
            check(pending > 0, "fine-pointer movement schedules the dock spring before teardown")
            resources = page.evaluate("dockResources()")
            check(resources == [0, 0, 0], f"unmount releases listeners, observers and pending frames (live: {resources})")
            page.evaluate("mountDock('slot')")
            page.locator("#slot [data-dock]").evaluate("""node => {
                window.dockEvents = [];
                node.addEventListener('docknavigate', e => dockEvents.push(e.detail.route));
            }""")
            dock.get_by_role("link").last.click()
            check(page.evaluate("dockEvents.length") == 1, "StrictMode remount fires a single docknavigate event")
            check(not errors, f"no browser errors ({errors})")
            if proof and filename == "code.jsx":
                page.screenshot(path=str(Path(proof) / "embedded-desktop.png"))
            page.close()

        for width in (320, 390):
            mobile = browser.new_page(
                viewport={"width": width, "height": 680}, has_touch=True, is_mobile=True,
            )
            mobile.set_content(HOST)
            load_component(mobile, "code.jsx")
            mobile.evaluate("mountDock('slot')")
            mobile.get_by_role("button", name="Pixel").tap()
            check(mobile.evaluate("""() => {
                const dock = document.querySelector('#slot [data-dock]');
                const bounds = document.querySelector('#slot').getBoundingClientRect();
                const nav = dock.querySelector('nav').getBoundingClientRect();
                return dock.dataset.skin === 'pixel' && nav.left >= bounds.left - 1
                    && nav.right <= bounds.right + 1
                    && document.documentElement.scrollWidth <= innerWidth
                    && [...dock.querySelectorAll('.ds-item')].every(el => {
                        const target = el.getBoundingClientRect();
                        return target.width >= 44 && target.height >= 44;
                    });
            }"""), f"{width} px touch layout fits and Pixel is tappable")
            if proof:
                mobile.screenshot(path=str(Path(proof) / f"mobile-{width}.png"))
            mobile.close()
        browser.close()

    print(f"{len(failures)} failing checks.")
    return bool(failures)


if __name__ == "__main__":
    raise SystemExit(main())
