import { z } from "zod";
import data from "../build/catalog.json" with { type: "json" };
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
const roles = {
  navbar: [/\b(navbar|nav|navigation|header|menu)\b/, /^(navbar\/|navigation\/.*navbar)/, "Keep the current routes and keyboard-accessible mobile menu."],
  sidebar: [/\bsidebar\b/, /^(sidebar\/|navigation\/.*sidebar)/, "Keep selected routes visible and provide a narrow-screen drawer."],
  hero: [/\b(hero|masthead)\b/, /(^hero\/|[-/]hero[-/])/, "Use one H1, a concrete benefit and one primary action."],
  logos: [/\b(logos?|logo cloud|trusted by)\b/, /^(logos\/|logo-cloud\/|saas\/logo-cloud\/)/, "Use only approved customer marks."],
  gallery: [/\b(gallery|projects|work samples)\b/, /^gallery\//, "Pair each project with a caption and destination."],
  features: [/\b(features?|benefits|capabilities)\b/, /^(features\/(?!feature-comparison)|[^/]+\/feature-grid\/)/, "Tie each feature to a user outcome."],
  workflow: [/\b(how it works|workflow|process|steps)\b/, /^(process\/|saas\/product-workflow\/|ai-product\/agent-workflow\/)/, "Show the shortest path to the first useful result."],
  integrations: [/\bintegrations?\b/, /^(integrations\/|products\/product-integrations)/, "List integrations that are currently supported."],
  comparison: [/\bcomparison\b/, /^(comparison\/|features\/feature-comparison)/, "Compare the same attributes in a consistent order."],
  stats: [/\b(stats|metrics|kpis?|statistics)\b/, /^(stats\/|statistics\/|saas\/metrics\/|cards\/dashboard-stat-card)/, "Show a time window and units for each metric."],
  dashboard: [/\b(dashboard|overview)\b/, /^app-ui\/dashboard-overview\//, "Connect metrics to real data and include empty and error states."],
  table: [/\b(table|orders|transactions|invoices)\b/, /^tables\/(?!pricing)/, "Preserve headers, sort controls and access to the final column."],
  kanban: [/\b(kanban|task board)\b/, /^app-ui\/kanban-board\//, "Support moving a card without dragging."],
  chat: [/\b(chat|chatbot)\b/, /^ai-product\/ai-chat-interface\//, "Include pending, cancelled and failed message states."],
  blog: [/\b(blog|articles|posts)\b/, /^(blog\/|content\/content-(blog-grid|featured-articles))/, "Link each title to the article and include a publish date."],
  team: [/\b(team|founders)\b/, /^team\//, "Show names and roles with portrait alternatives."],
  testimonials: [/\b(testimonials?|reviews?|social proof|quotes?)\b/, /^(testimonials\/|saas\/testimonials\/)/, "Use verified quotes and attribution."],
  pricing: [/\b(pricing|plans|prices)\b/, /^(pricing\/|saas\/(usage-)?pricing-)/, "Make billing periods explicit and connect plan actions."],
  faq: [/\b(faqs?|frequently asked questions)\b/, /^faq\//, "Keep answers keyboard accessible and expose disclosure state."],
  newsletter: [/\b(newsletter|subscribe)\b/, /^(newsletter\/|cta\/cta-newsletter)/, "Give the email field a label and show submission feedback."],
  contact: [/\b(contact|get in touch)\b/, /^contact\//, "Connect real contact channels and handle validation errors."],
  cta: [/\b(cta|call to action|trial)\b/, /^(cta\/(?!cta-newsletter)|saas\/trial-cta\/)/, "Repeat the primary action with the same destination."],
  footer: [/\bfooter\b/, /^(footer\/|saas\/enterprise-footer\/)/, "Keep secondary links grouped and avoid duplicating the app footer."],
};
const roleNames = Object.keys(roles);
const patterns = [
  [/\b(kanban|task board)\b/, ["sidebar", "kanban"]],
  [/\b(chat|chatbot)\b/, ["sidebar", "chat"]],
  [/\b(dashboard|admin|analytics console)\b/, ["sidebar", "dashboard", "table"]],
  [/\b(portfolio|gallery)\b/, ["navbar", "hero", "gallery", "contact", "footer"]],
  [/\b(blog|publication|magazine)\b/, ["navbar", "blog", "newsletter", "footer"]],
  [/\bpricing page\b/, ["navbar", "pricing", "faq", "footer"]],
  [/\bcontact page\b/, ["navbar", "contact", "footer"]],
  [/\b(landing|saas|homepage|home page|marketing|product page|website)\b/,
    ["navbar", "hero", "features", "testimonials", "pricing", "faq", "footer"]],
];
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
