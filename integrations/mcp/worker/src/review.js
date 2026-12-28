import { z } from "zod";
import { parseDocument } from "htmlparser2";
import { converter, formatHex, wcagContrast } from "culori";
import { readStyles } from "./design.js";

const target = z.string().trim().min(1).max(100);
const pixels = z.number().nonnegative().max(1e6);
export const reviewSchema = z.strictObject({
  html: z.string().trim().min(1).max(18000).optional().describe("Sanitized rendered HTML fragment, not JSX. Strip private text, scripts and form values."),
  css: z.string().trim().min(1).max(12000).optional().describe("Optional related CSS rules. Send styles separately from markup."),
  contrastPairs: z.array(z.strictObject({
    target, foreground: target, background: target, fontSizePx: pixels.optional(),
    fontWeight: z.number().min(1).max(1000).optional(),
  })).max(16).optional().describe("Effective opaque text and background colors measured in the browser. Identify the theme in target."),
  measurements: z.array(z.strictObject({
    target, viewport: pixels.positive(), clientWidth: pixels.positive(), scrollWidth: pixels, intentional: z.boolean().optional(),
  })).max(24).optional().describe("Browser widths in CSS px. Mark intentional scroll regions such as code panes."),
});

const rgb = converter("rgb");
function solid(value) {
  const c = rgb(value);
  if (!c || (c.alpha ?? 1) !== 1 || ![c.r, c.g, c.b].every(Number.isFinite)) return null;
  return rgb(formatHex(c));
}

// Prefer the closest passing tone, and verify the rounded, copyable hex value.
function repair(text, background, threshold) {
  const dark = wcagContrast("#000", background) >= threshold;
  const light = wcagContrast("#fff", background) >= threshold;
  const end = dark && (!light || wcagContrast(text, "#fff") > wcagContrast(background, "#fff")) ? 0 : 1;
  let lo = 0;
  let hi = 1;
  const tone = t => formatHex({ mode: "rgb", r: text.r + (end - text.r) * t,
    g: text.g + (end - text.g) * t, b: text.b + (end - text.b) * t });
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    if (wcagContrast(tone(mid), background) >= threshold) hi = mid;
    else lo = mid;
  }
  return tone(hi);
}

function inspectMarkup(html, report, warnings) {
  const doc = parseDocument(html, { withStartIndices: true });
  const elements = [];
  const ids = new Map();
  const labels = new Set();
  const pending = [...doc.children].reverse();
  let line = 1, cursor = 0;
  while (pending.length) {
    const node = pending.pop();
    if (node.type !== "tag" || node.name === "template") continue;
    if (elements.length >= 500) {
      warnings.push("Stopped after 500 elements. Review a smaller fragment for full coverage.");
      break;
    }
    const a = node.attribs;
    while (cursor < node.startIndex) if (html[cursor++] === "\n") line++;
    const target = (node.name + (a.id ? "#" + a.id : "")).slice(0, 100);
    const location = { target, source: "html", line };
    if (a.id) {
      if (ids.has(a.id)) report("duplicate-id", "error", location, "ID already used on line " + ids.get(a.id).line + ".", "Give each instance a unique ID and update its label and ARIA references.");
      else ids.set(a.id, { node, line });
    }
    if ("hidden" in a || "inert" in a) continue;
    if (node.name === "label" && a.for && hasContent(node)) labels.add(a.for);
    elements.push({ node, location });
    for (let i = node.children.length - 1; i >= 0; i--) pending.push(node.children[i]);
  }

  let heading = 0;
  for (const { node, location } of elements) {
    const { name, attribs: a } = node;
    const issue = (code, severity, evidence, fix) => report(code, severity, location, evidence, fix);
    const type = (a.type ?? "").toLowerCase();
    if (name === "input" && type === "hidden") continue;
    const refs = a["aria-labelledby"]?.trim().split(/\s+/).filter(Boolean) ?? [];
    const referenced = refs.some(id => ids.has(id) && hasContent(ids.get(id).node));
    if (refs.some(id => !ids.has(id))) issue("label-reference", "review", "Label target missing in this fragment.", "Verify the referenced ID exists in the rendered document.");
    const named = a["aria-label"]?.trim() || a.title?.trim() || referenced;
    if (name === "img" && !("alt" in a) && a["aria-hidden"] !== "true" && !["none", "presentation"].includes(a.role)) {
      issue("image-alt", "review", "Image has no alt attribute.", 'Describe its purpose or use alt="" for a decorative image.');
    }
    if (/^h[1-6]$/.test(name)) {
      const level = Number(name[1]);
      if (heading && level > heading + 1) issue("heading-order", "review", "Heading jumps from h" + heading + " to " + name + ".", "Use the next heading level and style it independently.");
      heading = level;
    }
    if (["div", "span"].includes(name) && "onclick" in a && !("tabindex" in a)) {
      issue("keyboard-action", "error", "Click handler on a non-focusable element.", "Use a native button for an action or a link for navigation.");
    }
    if (Number(a.tabindex) > 0) issue("tab-order", "review", "Positive tabindex changes focus order.", "Arrange controls in reading order and remove the positive tabindex.");
    if (named || refs.length) continue;
    const isAction = name === "button" || (name === "a" && "href" in a) || ["button", "link"].includes(a.role);
    if (isAction && !hasContent(node)) issue("action-name", "error", "No visible text or name found.", "Give the control a visible action label or aria-label for an icon-only control.");
    if (["input", "select", "textarea"].includes(name)) {
      if (name === "input" && (["reset", "submit"].includes(type) || (type === "button" && a.value?.trim()) ||
        (type === "image" && a.alt?.trim()))) continue;
      let ancestor = node.parent;
      while (ancestor && ancestor.name !== "label") ancestor = ancestor.parent;
      if (!labels.has(a.id) && !(ancestor && hasContent(ancestor))) {
        issue("field-label", "error", "No associated label found in the fragment.", "Add a visible label with for matching the field ID, or wrap the field in a label.");
      }
    }
  }
  return elements.length;
}

function hasContent(node) {
  const stack = [...node.children];
  while (stack.length) {
    const el = stack.pop();
    if (el.type === "text" && el.data.trim()) return true;
    if (el.type !== "tag" || "hidden" in el.attribs || el.attribs["aria-hidden"] === "true") continue;
    if (el.attribs.alt?.trim() || el.attribs["aria-label"]?.trim()) return true;
    if (!["select", "textarea", "template"].includes(el.name)) stack.push(...el.children);
  }
  return false;
}

export function reviewUI({ html, css, contrastPairs = [], measurements = [] }) {
  if (!html && !css && !contrastPairs.length && !measurements.length) {
    return { error: { code: "missing_evidence", message: "Provide rendered HTML, CSS, measured color pairs or viewport measurements." } };
  }
  const findings = [], warnings = [], contrast = [];
  const report = (code, severity, location, evidence, fix) => findings.push({ code, severity, ...location, evidence, fix });
  const elements = html ? inspectMarkup(html, report, warnings) : 0;

  function compare(pair, location) {
    const fg = solid(pair.foreground), bg = solid(pair.background);
    if (!fg || !bg) {
      warnings.push("Skipped " + location.target + ". Supply the effective opaque colors after compositing.");
      return;
    }
    const large = pair.fontSizePx >= 24 || (pair.fontWeight >= 700 && pair.fontSizePx >= 56 / 3);
    const required = large ? 3 : 4.5;
    const ratio = wcagContrast(fg, bg);
    const pass = ratio >= required;
    const measured = location.source === "measurement";
    const record = { ...location, ratio: Number(ratio.toFixed(3)), required, pass };
    if (!pass) {
      record.suggestedForeground = repair(fg, bg, required);
      report("text-contrast", measured ? "error" : "review", location,
        record.ratio + ":1 against a " + required + ":1 text target.",
        "Try " + record.suggestedForeground + " for text. Verify the rendered background, size and both themes.");
    }
    contrast.push(record);
  }
  for (const pair of contrastPairs) compare(pair, { source: "measurement", target: pair.target });
  if (css) {
    const parsed = readStyles(css);
    if (parsed.error) return parsed;
    warnings.push(...parsed.warnings);
    for (const { scope, declarations } of parsed.rules) {
      const props = new Map(declarations.map(d => [d.property, d]));
      const loc = d => ({ source: "css", target: scope, line: d.line });
      const width = props.get("min-width") ?? props.get("width");
      if (width && /^\d+(\.\d+)?px$/.test(width.value) && parseFloat(width.value) > 320 &&
          (!props.has("max-width") || width.property === "min-width")) {
        report("fixed-width", "review", loc(width), width.property + " is " + width.value + ".",
          "Check at 320 px. Use a fluid width and a max-width, or isolate deliberate scrolling.");
      }
      const outline = props.get("outline");
      if (outline && /^(none|0(px)?)$/.test(outline.value)) report("focus-visible", "review", loc(outline),
        "The native focus outline is suppressed.", "Verify a visible keyboard focus style in both themes.");
      const fg = props.get("color"), bg = props.get("background-color") ?? props.get("background");
      if (fg && bg && contrast.length < 24) {
        const size = props.get("font-size")?.value;
        const weight = props.get("font-weight")?.value;
        compare({ foreground: fg.value, background: bg.value,
          fontSizePx: /^[\d.]+px$/.test(size) ? parseFloat(size) : undefined,
          fontWeight: weight === "bold" ? 700 : Number(weight) }, loc(fg));
      }
    }
  }
  for (const m of measurements) {
    const excess = m.scrollWidth - m.clientWidth;
    if (!m.intentional && excess > 1) report("horizontal-overflow", "error",
      { source: "measurement", target: m.target, viewport: m.viewport },
      excess + " px of overflow at " + m.viewport + " px.",
      "Inspect the deepest overflowing child. Check flex minimums, grid tracks and unbroken labels before hiding overflow.");
  }
  const errors = findings.filter(f => f.severity === "error");
  const checks = findings.filter(f => f.severity === "review");
  const widths = [...new Set(measurements.map(m => m.viewport))];
  return {
    summary: { errors: errors.length, review: checks.length, elements, widths, contrastPairs: contrast.length },
    findings: [...errors, ...checks].slice(0, 30), truncated: findings.length > 30,
    contrast, warnings: warnings.slice(0, 8),
    unmeasuredWidths: [320, 375, 768].filter(w => !widths.includes(w)),
    scope: "Static fragment checks and supplied measurements only. CSS pairs assume normal text unless size is explicit. Verify computed styles, keyboard interaction, dynamic states and screen reader names in a browser.",
    skills: [...new Set(["devsnips-audit", ...findings.map(f => ({
      "text-contrast": "theme-pairs", "fixed-width": "fix-overflow", "horizontal-overflow": "fix-overflow",
      "heading-order": "type-hierarchy",
    })[f.code]).filter(Boolean)])],
  };
}
