import assert from "node:assert/strict";
import test from "node:test";
import { wcagContrast } from "culori";
import data from "../build/catalog.json" with { type: "json" };
import { planPage } from "../src/plan.js";
import { extractDesignSystem } from "../src/design.js";
import { reviewUI } from "../src/review.js";

const brief = "Minimal SaaS landing page. Keep our navbar. No pricing.";
for (const technology of ["React", "Tailwind", "Vanilla"]) {
  test(technology + " plans preserve stack, exclusions, source manifests and CLI parity", () => {
    const args = { brief, technology };
    const plan = planPage(args);
    assert.deepEqual(plan, planPage(args));
    assert.deepEqual(plan.omitted.sort(), ["navbar", "pricing"]);
    if (technology === "Tailwind") {
      assert.ok(plan.sections.every(s => !/neo-brutalism|glassmorphism|aurora/.test(s.id)));
    }
    assert.deepEqual(plan.sections.map(s => s.role), ["hero", "features", "testimonials", "faq", "footer"]);
    for (const chosen of plan.sections) {
      if (chosen.status === "custom") {
        assert.ok(["testimonials", "footer"].includes(chosen.role));
        assert.equal(technology, "React");
        assert.equal(chosen.install, undefined);
        continue;
      }
      const item = data.items.find(v => v.id === chosen.id);
      assert.ok(item.id.startsWith(technology + "/"));
      assert.ok(item.files.includes(chosen.source.file));
      assert.equal(chosen.source.id, item.id);
      assert.equal(chosen.install, item.install);
      if (chosen.alternative) assert.ok(chosen.alternative.startsWith(technology + "/"));
    }
  });
}

test("explicit roles keep order and do not substitute a marketing hero for dashboard UI", () => {
  const p = planPage({ brief: "Dashboard for invoices", technology: "Tailwind CSS",
    sections: ["sidebar", "dashboard", "table", "weather radar", "footer"], exclude: ["footer"] });
  assert.deepEqual(p.sections.map(s => s.role), ["sidebar", "dashboard", "table", "weather radar"]);
  assert.match(p.sections[1].id, /dashboard-overview/);
  assert.match(p.sections[2].id, /Tables\/expandable-table/);
  assert.deepEqual(p.missing, ["weather radar"]);
  assert.equal(planPage({ brief, technology: "unknown" }).error.code, "unsupported_technology");
  const existing = planPage({ brief: "Keep our navbar and footer. Build a landing page without pricing or FAQ.", technology: "React" });
  assert.deepEqual(existing.sections.map(s => s.role), ["hero", "features", "testimonials"]);
});

test("reuse scoped tokens, honor aliases and propose names only for repeated values", () => {
  const css = [
    ":root { --paper: #fff; --card: var(--paper); --spacing-1: 8px; }",
    "@media (prefers-color-scheme: dark) { :root { --paper: #101010; } }",
    ".card { background: var(--card); color: var(--missing); gap: 16px; border-radius: 4px; }",
    ".panel { color: #fff; padding: 16px; } .action { color: #fff; }",
  ].join("\n");
  const extracted = extractDesignSystem({ css });
  const paper = extracted.tokens.filter(t => t.name === "--paper");
  assert.equal(paper.length, 2);
  assert.match(paper[1].scope, /prefers-color-scheme: dark/);
  assert.equal(paper[1].line, 2);
  assert.equal(extracted.tokens.find(t => t.name === "--card").value, "var(--paper)");
  assert.deepEqual(extracted.unresolved, ["--missing"]);
  assert.ok(extracted.recommendations.some(r => r.suggestedDeclaration === "--spacing-2: 16px;"));
  assert.ok(extracted.recommendations.some(r => r.reuse === "var(--paper)"));
  assert.equal(extracted.recommendations.length, 2);
  const plan = planPage({ brief, technology: "React", designTokens: extracted.designTokens });
  assert.ok(plan.reuse.includes("var(--paper)"));
  assert.ok(!plan.reuse.includes("var(--spacing-2)"));
});

test("theme rules and repeated CSS literals without variables are supported", () => {
  assert.equal(extractDesignSystem({ css: "@theme {--radius-sm: 4px}" }).tokens[0].scope, "@theme");
  const res = extractDesignSystem({ css: ".a{margin:2rem}.b{margin:2rem; background:url(https://example.org)}" });
  assert.deepEqual(res.designTokens, []);
  assert.equal(res.recommendations[0].count, 2);
  assert.ok(!JSON.stringify(res).includes("example.org"));
  assert.equal(extractDesignSystem({ css: "not css" }).error.code, "invalid_css");
  assert.equal(extractDesignSystem({ css: ".x{" + "gap:0;".repeat(401) + "}" }).error.code, "css_limit");
});

test("markup audit returns source lines, practical fixes and correct labels", () => {
  const broken = reviewUI({ html: '<h1>Account</h1>\n<h3>Team</h3>\n<input id="x" placeholder="email">\n' +
    '<button id="x"><svg aria-hidden="true"></svg></button><img src="a"><div onclick="go()">Go</div>' });
  assert.equal(broken.findings.find(f => f.code === "field-label").line, 3);
  assert.deepEqual(broken.findings.map(f => f.code).sort(), [
    "action-name", "duplicate-id", "field-label", "heading-order", "image-alt", "keyboard-action",
  ]);
  const fixed = reviewUI({ html: '<h1>Account</h1><h2>Team</h2><label for="a">Email</label><input id="a">' +
    '<label>Team<select></select></label><input type="hidden"><img alt=""><button aria-label="Edit"><svg></svg></button>' +
    '<a href="/"><img alt="Home"></a><span id="save">Save</span><button aria-labelledby="save"></button>' });
  assert.deepEqual(fixed.findings, []);
  assert.deepEqual(fixed.unmeasuredWidths, [320, 375, 768]);
});

test("measured contrast uses unrounded cutoffs, suggests passing foregrounds and skips transparency", () => {
  const pair = { target: "body", background: "white", foreground: "#777" };
  const result = reviewUI({ contrastPairs: [pair, { ...pair, fontSizePx: 24 },
    { ...pair, fontSizePx: 19, fontWeight: 700 }, { ...pair, foreground: "rgba(0,0,0,0.3)" },
    { ...pair, background: "#121212", foreground: "#222" }] });
  assert.equal(result.contrast.length, 4);
  assert.equal(result.warnings.length, 1);
  assert.deepEqual(result.contrast.map(c => c.pass), [false, true, true, false]);
  assert.ok(wcagContrast(result.contrast[0].suggestedForeground, "#fff") >= 4.5);
  assert.ok(wcagContrast(result.contrast[3].suggestedForeground, "#121212") >= 4.5);
  assert.equal(result.summary.errors, 2);
});

test("static risks are distinguished from actual overflow at supplied mobile widths", () => {
  const report = reviewUI({ css: ".box { width: 630px; outline: none; color: #ccc; background: white; }",
    measurements: [320, 375, 768].map(viewport => ({
      target: "root", viewport, clientWidth: viewport, scrollWidth: 400, intentional: viewport === 375,
    })) });
  assert.deepEqual(report.unmeasuredWidths, []);
  assert.equal(report.summary.review, 3);
  assert.equal(report.summary.errors, 1);
  assert.equal(report.findings[0].viewport, 320);
  assert.match(report.findings[0].evidence, /80 px/);
  assert.ok(report.skills.includes("fix-overflow"));
  assert.equal(reviewUI({}).error.code, "missing_evidence");
});
