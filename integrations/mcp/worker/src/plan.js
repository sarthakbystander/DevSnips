import { z } from "zod";
import data from "../build/catalog.json" with { type: "json" };
import pagePatterns from "../../src/devsnips_mcp/page_patterns.json" with { type: "json" };
import { technology, tokens } from "./catalog.js";

const slots = z.array(z.string().trim().min(1).max(60)).max(12);
export const planSchema = z.strictObject({
  brief: z.string().trim().min(1).max(1200).describe("Page goal, audience and visual direction."),
  technology: z.string().trim().min(1).max(60).describe("React, Tailwind CSS or Vanilla HTML/CSS/JS."),
  sections: slots.min(1).optional().describe("Exact ordered roles, e.g. navbar, hero, pricing, FAQ, footer. Omit to infer a page."),
  exclude: slots.optional().describe("Omit these roles, e.g. navbar and footer if the app shell already provides them."),
  style: z.string().trim().min(1).max(60).optional().describe("Preferred visual direction. Overrides style inferred from the brief."),
  designTokens: z.array(z.string().regex(/^--[a-zA-Z0-9_-]{1,80}$/)).max(24).optional()
    .describe("Optional reuse list from extract_design_system. Pass variable names only."),
});

// Separate the vocabulary of briefs from evidence that a resource actually serves a role.
// Family-level tags can describe sibling resources, so only canonical paths qualify a match.
const roles = Object.fromEntries(Object.entries(pagePatterns.roles).map(([role, [brief, path, action]]) =>
  [role, [new RegExp(brief), new RegExp(path), action]]));
const roleNames = Object.keys(roles);
const patterns = pagePatterns.patterns.map(([pattern, slots]) => [new RegExp(pattern), slots]);
const lower = value => value.toLowerCase().replace(/[-_]/g, " ");
const identify = value => roleNames.find(role => roles[role][0].test(lower(value))) ?? lower(value);
const rows = data.items.flatMap(item => {
  if (!item.installable || item.type === "template") return [];
  const path = item.id.split("/").slice(2).join("/").toLowerCase();
  const file = item.files.find(name => /^code\.(tsx|jsx|html)$/.test(name));
  if (!file) return [];
  const words = new Set(tokens([path, item.name, ...item.tags, ...item.styles].join(" ")));
  return [{ item, file, path, words, identity: new Set(tokens(path)) }];
});

function outline(args, text) {
  const omitted = new Set((args.exclude ?? []).map(identify));
  const wants = new Set();
  for (const phrase of text.matchAll(/\b(?:no|without|skip|omit|exclude|remove|avoid|keep|preserve)\s+([^.;\n]+)/g)) {
    const parts = phrase[1].split(/\s*(?:,|\band\b|\bor\b|&)\s*/);
    for (const part of parts) {
      const subject = part.replace(/^(?:(?:the|our|my|a|an|current|existing|site)\s+)*/, "");
      const role = roleNames.find(r => roles[r][0].exec(subject)?.index === 0);
      if (!role) break;
      omitted.add(role);
    }
  }
  for (const role of roleNames) {
    const match = roles[role][0].exec(text);
    if (!match) continue;
    const before = text.slice(0, match.index);
    if (/\b(no|without|skip|omit|exclude|remove|avoid|existing|keep|preserve)\s+(?:(?:the|our|my|a|an|current|existing|site)\s+)*$/.test(before)) {
      omitted.add(role);
    } else wants.add(role);
  }
  const preset = patterns.find(([pattern]) => pattern.test(text))?.[1];
  const defaults = preset ?? (wants.size ? [] : ["navbar", "hero", "features", "cta", "footer"]);
  const ordered = args.sections?.map(identify) ?? roleNames.filter(r => wants.has(r) || defaults.includes(r));
  return { ordered: [...new Set(ordered)].filter(r => !omitted.has(r)), omitted: [...omitted] };
}

export function planPage(args) {
  const tech = technology(args.technology);
  if (!data.stats.technologies.includes(tech)) {
    return { error: { code: "unsupported_technology", message: "Choose a supported stack.", choices: data.stats.technologies } };
  }
  const text = lower(args.brief);
  const style = lower(args.style ?? text.match(/\b(minimal|bento|editorial|dark premium|dark|neo brutal\w*|vercel|glassmorphism|clean)\b/)?.[0] ?? "minimal");
  const preferred = tokens(style.replace(/neo brutal\w*/, "neo").replace("clean", "minimal"));
  const keywords = tokens(text).slice(0, 48);
  const { ordered, omitted } = outline(args, text);
  const sections = ordered.map(role => {
    const spec = Object.hasOwn(roles, role) ? roles[role] : undefined;
    const candidates = spec ? rows.filter(r => r.item.tech === tech && spec[1].test(r.path)) : [];
    const ranked = candidates.map(row => {
      const matches = preferred.filter(t => row.words.has(t));
      const hints = keywords.filter(t => row.words.has(t));
      const specific = hints.filter(t => row.identity.has(t) && t !== role && t !== "saas");
      const neutral = preferred.includes("minimal") && ["simple", "monochrome", "grid"].some(t => row.words.has(t)) &&
        !/bento|mega-menu/.test(row.path);
      const styleWeight = matches.reduce((n, t) => n + (row.identity.has(t) ? 12 : 3), 0);
      const conflicts = preferred.includes("minimal") &&
        ["neo", "brutalist", "glassmorphism", "aurora", "mega"].some(t => row.identity.has(t));
      const weight = styleWeight + specific.length * 6 + hints.length - (conflicts ? 12 : 0) +
        (neutral ? 4 : 0) + (row.item.type === "section" ? 3 : 0);
      return { ...row, weight, matches };
    }).sort((a, b) => b.weight - a.weight || (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0));
    if (!ranked.length) return { role, status: "custom", reason: spec ? "No matching resource in this stack." : "Unrecognized section role.",
      action: spec?.[2] ?? "Use an existing project component or implement this section separately." };
    const { item, file, matches } = ranked[0];
    return { role, status: "matched", id: item.id, name: item.name, install: item.install,
      source: { id: item.id, file }, alternative: ranked[1]?.item.id ?? null,
      styleMatch: matches.length > 0, action: spec[2] };
  });
  return {
    technology: tech, style, omitted, sections,
    missing: sections.filter(s => s.status === "custom").map(s => s.role),
    reuse: [...new Set(args.designTokens ?? [])].map(name => "var(" + name + ")"),
    assembly: [
      "Read each matched source with get_resource_file using its source object. Keep existing routing and data.",
      tech === "React" ? "Compose sections in order. Resolve imports once and share state between related controls." :
        "Merge section markup into one document. Deduplicate imports, IDs and script initializers.",
      "Use the project's spacing and theme variables throughout. Restyle sections where styleMatch is false.",
      "Check 320, 375 and 768 px, keyboard access and both themes. Pass rendered markup and measurements to review_ui.",
    ],
    registry: data.registry,
  };
}
