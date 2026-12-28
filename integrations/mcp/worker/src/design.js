import { parse as parseCss } from "css-tree";
import { parse as color } from "culori";
import { z } from "zod";

export const designSchema = z.strictObject({
  css: z.string().trim().min(1).max(18000).describe("Sanitized CSS including :root, theme overrides and component rules. Omit secrets and private URLs."),
});

const groups = [
  ["radius", /radius|rounded/],
  ["shadow", /shadow|elevation/],
  ["typography", /font|line-height|letter-spacing|tracking|leading|text-size|^--(ff|fs|fw|lh)(-|$)/],
  ["spacing", /space|spacing|gap|padding|margin|inset|gutter/],
  ["motion", /transition|animation|duration|easing/],
  ["color", /color|background|surface|foreground|accent|primary|muted|border|fill|stroke/],
];

function group(prop, value) {
  if (color(value)) return "color";
  return groups.find(([, pattern]) => pattern.test(prop.toLowerCase()))?.[0] ?? "other";
}

// Keep the exact selector and at-rule stack. Equal names in separate themes are distinct.
export function readStyles(css) {
  let ast;
  const warnings = [];
  try {
    ast = parseCss(css, {
      positions: true, parseRulePrelude: false, parseAtrulePrelude: false, parseValue: false,
      onParseError: err => warnings.push("Skipped unsupported CSS on line " + err.line + "."),
    });
  } catch {
    return { error: { code: "invalid_css", message: "Provide a smaller, complete CSS rule set." } };
  }
  const rules = [];
  let count = 0;
  function visit(block, scope, depth) {
    if (depth > 12) throw new Error("nesting");
    const declarations = [];
    for (const n of block.children) {
      if (n.type === "Declaration") {
        if (++count > 400) throw new Error("count");
        const value = n.value.value?.trim();
        if (!value || value.length > 240 || /url\s*\(|https?:|data:|@import/i.test(value)) continue;
        const property = n.property.startsWith("--") ? n.property : n.property.toLowerCase();
        declarations.push({ property, value, line: n.loc.start.line });
      } else if (n.block) {
        const key = (n.type === "Atrule" ? "@" + n.name + " " : "") + (n.prelude?.value ?? "");
        visit(n.block, [...scope, key.trim().slice(0, 140)], depth + 1);
      }
    }
    if (declarations.length) rules.push({ scope: scope.join(" > "), declarations });
  }
  try {
    visit(ast, [], 0);
  } catch {
    return { error: { code: "css_limit", message: "Send up to 400 declarations and 12 nesting levels per call." } };
  }
  if (!rules.length) return { error: { code: "invalid_css", message: "No usable CSS declarations found. Include the selector and braces." } };
  return { rules, warnings: warnings.slice(0, 4) };
}

export function extractDesignSystem({ css }) {
  const parsed = readStyles(css);
  if (parsed.error) return parsed;
  const definitions = [];
  const references = new Map();
  const literals = new Map();
  const names = new Set();
  for (const { scope, declarations } of parsed.rules) {
    for (const { property, value, line } of declarations) {
      for (const [, name] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        references.set(name, (references.get(name) ?? 0) + 1);
      }
      const category = group(property, value);
      if (property.startsWith("--")) {
        definitions.push({ name: property, value, category, scope, line });
        names.add(property);
      } else if (category !== "other" && !/var\(|^(inherit|initial|none|unset|auto|0)$/i.test(value)) {
        const key = category + ":" + value;
        const literal = literals.get(key) ?? { category, value, count: 0, examples: [] };
        literal.count++;
        if (literal.examples.length < 3) literal.examples.push({ property, scope, line });
        literals.set(key, literal);
      }
    }
  }

  const candidates = [...literals.values()].sort((a, b) => b.count - a.count);
  const recommendations = [];
  const serial = new Map();
  for (const literal of candidates) {
    if (literal.count < 2 || recommendations.length === 12) break;
    const { category, value } = literal;
    const match = definitions.find(d => d.category === category && d.value === value);
    if (match) {
      recommendations.push({ ...literal, reuse: "var(" + match.name + ")", verifyScope: match.scope });
    } else {
      let i = serial.get(category) ?? 0;
      while (names.has("--" + category + "-" + ++i)) { /* avoid existing names */ }
      serial.set(category, i);
      recommendations.push({ ...literal, suggestedDeclaration: "--" + category + "-" + i + ": " + value + ";" });
    }
  }

  const designTokens = [...names].filter(n => /^--[\w-]{1,80}$/.test(n))
    .sort((a, b) => (references.get(b) ?? 0) - (references.get(a) ?? 0)).slice(0, 24);
  return {
    designTokens, tokens: definitions.slice(0, 80).map(d => ({ ...d, uses: references.get(d.name) ?? 0 })),
    values: candidates.slice(0, 24), recommendations,
    unresolved: [...references.keys()].filter(name => !names.has(name)).slice(0, 24),
    counts: { definitions: definitions.length, distinctNames: names.size, literals: candidates.length },
    truncated: definitions.length > 80 || candidates.length > 24,
    warnings: parsed.warnings,
    next: "Pass designTokens to plan_page. Keep each definition in its original scope. Verify repeated literals share a purpose before replacing them.",
  };
}
