"""Offline contracts shared with the hosted MCP design workflow."""
from __future__ import annotations

import asyncio
import json
import tempfile
import unittest
from importlib.util import find_spec
from pathlib import Path
from unittest.mock import patch

from support import REPO_ROOT
from test_tools import FakeMCP

from devsnips_mcp.config import Settings
from devsnips_mcp.skills import SKILLS
from devsnips_mcp.tools import AppContext, register_all, set_context

HAS_PARSERS = bool(find_spec("tinycss2") and find_spec("coloraide"))


class LocalWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        settings = Settings.from_env({"DEVSNIPS_MCP_CACHE_DIR": self.temp.name,
                                      "DEVSNIPS_MCP_SOURCE": "local",
                                      "DEVSNIPS_MCP_LOCAL_ROOT": str(REPO_ROOT)})
        set_context(AppContext(settings))
        self.addCleanup(set_context, None)
        fake = FakeMCP()
        register_all(fake)
        self.tools = fake.tools

    def call(self, tool, **kwargs):
        return json.loads(asyncio.run(self.tools[tool](**kwargs)))

    def test_all_guides_match_canonical_files(self):
        self.assertEqual(len(self.tools), 11)
        for skill in SKILLS:
            payload = self.call("get_skill", name=skill.name.upper())
            expected = REPO_ROOT / "agents" / "skills" / skill.name / "SKILL.md"
            self.assertEqual(payload["content"], expected.read_text(encoding="utf-8"))
            self.assertEqual(payload["name"], skill.name)
        for name in ("../README.md", "C:/other", "https://invalid", "not-a-skill"):
            self.assertEqual(self.call("get_skill", name=name)["error"]["code"], "skill_not_found")

    def test_plans_resolve_to_same_stack_files(self):
        for technology in ("React", "Tailwind", "Vanilla"):
            with self.subTest(technology=technology):
                args = {"brief": "Minimal SaaS landing page. Keep our navbar and footer. No pricing.",
                        "technology": technology}
                plan = self.call("plan_page", **args)
                self.assertEqual(plan, self.call("plan_page", **args))
                self.assertEqual([s["role"] for s in plan["sections"]],
                                 ["hero", "features", "testimonials", "faq"])
                for section in plan["sections"]:
                    self.assertTrue(section["id"].startswith(technology + "/"))
                    self.assertEqual(section["install"], "npx devsnips add " + section["id"])
                    source = self.call("get_resource_file", **section["source"])
                    self.assertTrue(source["content"])
                    self.assertEqual(source["id"], section["id"])

    def test_custom_slots_and_order(self):
        plan = self.call("plan_page", brief="Dashboard for invoices", technology="Tailwind CSS",
                         sections=["sidebar", "dashboard", "table", "weather radar", "footer"],
                         exclude=["footer"])
        self.assertEqual(plan["missing"], ["weather radar"])
        self.assertIn("invoice-table", plan["sections"][2]["id"])
        self.assertNotIn("install", plan["sections"][3])

    def test_snapshot_only_on_unavailable_default_registry(self):
        from devsnips_mcp.errors import REGISTRY_UNAVAILABLE, DevSnipsError
        from devsnips_mcp.registry import GitHubRawProvider

        bundled = Path(self.temp.name) / "bundled"
        bundled.mkdir()
        (bundled / "snippets-index.json").write_bytes((REPO_ROOT / "snippets-index.json").read_bytes())
        settings = Settings.from_env({"DEVSNIPS_MCP_CACHE_DIR": self.temp.name})
        app = AppContext(settings)
        app.provider = GitHubRawProvider(settings.base_url, settings.ref)
        set_context(app)
        unavailable = DevSnipsError(REGISTRY_UNAVAILABLE, "offline")
        with patch("devsnips_mcp.planning.PACKAGE", bundled.parent), \
                patch.object(app, "registry_with_provenance", side_effect=unavailable):
            args = {"brief": "Hero", "technology": "vanilla"}
            page = self.call("plan_page", **args)
            self.assertEqual(page["registry"]["source"], "snapshot")
            self.assertTrue(page["registry"]["stale"])
            app.settings = Settings.from_env({"DEVSNIPS_MCP_REF": "pinned"})
            self.assertEqual(self.call("plan_page", **args)["error"]["code"], REGISTRY_UNAVAILABLE)

    def test_invalid_plan_inputs(self):
        for extra in ({"brief": " "}, {"sections": []}, {"exclude": ["hero"] * 13},
                      {"designTokens": ["url()"]}, {"style": "a" * 61}):
            payload = self.call("plan_page", **{"brief": "SaaS page", "technology": "React", **extra})
            self.assertEqual(payload["error"]["code"], "invalid_argument")
        self.assertEqual(self.call("plan_page", technology="unknown", brief="hero")["error"]["code"],
                         "unsupported_technology")

    @unittest.skipUnless(HAS_PARSERS, "install MCP CSS and color dependencies")
    def test_theme_scopes_and_reuse(self):
        css = (
            ":root{--paper:#fff;--card:var(--paper);--spacing-1:8px}\n"
            "@media (prefers-color-scheme: dark){:root{--paper:#101010}}\n"
            ".one{background:var(--card);gap:16px;color:var(--missing)}"
            ".two{padding:16px;color:#fff}.three{color:#fff}"
        )
        result = self.call("extract_design_system", css=css)
        paper = [t for t in result["tokens"] if t["name"] == "--paper"]
        self.assertEqual([t["line"] for t in paper], [1, 2])
        self.assertIn("prefers-color-scheme: dark", paper[1]["scope"])
        self.assertEqual(result["unresolved"], ["--missing"])
        self.assertEqual(result["recommendations"][0]["suggestedDeclaration"], "--spacing-2: 16px;")
        self.assertEqual(result["recommendations"][1]["reuse"], "var(--paper)")
        plan = self.call("plan_page", brief="Hero", technology="React", designTokens=result["designTokens"])
        self.assertIn("var(--paper)", plan["reuse"])
        self.assertNotIn("var(--spacing-2)", plan["reuse"])

    @unittest.skipUnless(HAS_PARSERS, "install MCP CSS and color dependencies")
    def test_no_url_fetching_and_input_limits(self):
        css = '@import "https://example.org"; @theme{--radius:4px;--image:url(https://example.org)}'
        result = self.call("extract_design_system", css=css)
        self.assertEqual(result["designTokens"], ["--radius"])
        self.assertNotIn("example.org", json.dumps(result))
        for value, code in [("not css", "invalid_css"), ("x" * 18001, "invalid_argument"),
                            (".x{" + "gap:0;" * 401 + "}", "css_limit")]:
            self.assertEqual(self.call("extract_design_system", css=value)["error"]["code"], code)
        for kwargs in [{}, {"measurements": [{"target": "body"}]}, {"contrastPairs": [{}]},
                       {"measurements": [{"target": "a", "viewport": 320, "clientWidth": 1, "scrollWidth": -1}]}]:
            self.assertIn(self.call("review_ui", **kwargs)["error"]["code"],
                          {"invalid_argument", "missing_evidence"})

    @unittest.skipUnless(HAS_PARSERS, "install MCP CSS and color dependencies")
    def test_actions_labels_and_markup(self):
        html = ('<h1>One</h1>\n<h3>Two</h3>\n<input id="x" placeholder="email">'
                '<button id="x"><svg aria-hidden="true"></svg></button><img><div onclick="go()">Go</div>')
        findings = self.call("review_ui", html=html)["findings"]
        self.assertEqual({f["code"] for f in findings},
                         {"action-name", "duplicate-id", "field-label", "heading-order", "image-alt",
                          "keyboard-action"})
        self.assertEqual(next(f["line"] for f in findings if f["code"] == "field-label"), 3)
        html = ('<label for="a">Email</label><input id="a"><label>Team<select></select></label>'
                '<button aria-label="Edit"><svg></svg></button><a href="/"><img alt="Home"></a>'
                '<span id="n">Save</span><button aria-labelledby="n"></button><img alt="">'
                '<script>document.write("<button>")</script><input type="hidden">')
        self.assertEqual(self.call("review_ui", html=html)["findings"], [])

    @unittest.skipUnless(HAS_PARSERS, "install MCP CSS and color dependencies")
    def test_contrast_fixes_and_overflow(self):
        from coloraide import Color

        pair = {"target": "caption", "foreground": "#777", "background": "white"}
        pairs = [pair, {**pair, "fontSizePx": 24}, {**pair, "fontWeight": 700, "fontSizePx": 19},
                 {**pair, "foreground": "rgba(0,0,0,.4)"}, {**pair, "background": "#121212", "foreground": "#222"}]
        boxes = [{"target": "root", "viewport": w, "clientWidth": w, "scrollWidth": max(w, 416),
                  "intentional": w == 375} for w in [320, 375, 768]]
        report = self.call("review_ui", css=".box{width:640px;outline:none}", contrastPairs=pairs,
                           measurements=boxes)
        self.assertEqual(report["summary"]["errors"], 3)
        self.assertEqual(report["summary"]["review"], 2)
        self.assertEqual(report["unmeasuredWidths"], [])
        self.assertEqual([c["pass"] for c in report["contrast"]], [False, True, True, False])
        self.assertEqual(report["contrast"][0]["suggestedForeground"], "#767676")
        self.assertGreaterEqual(Color(report["contrast"][-1]["suggestedForeground"]).contrast("#121212"), 4.5)
        self.assertIn("fix-overflow", report["skills"])
        self.assertIn("96 px", report["findings"][2]["evidence"])
