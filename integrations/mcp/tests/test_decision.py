"""Decision layer tests: config, response extraction, plugins and MCP tools."""
from __future__ import annotations

import asyncio
import json
import shutil
import tempfile
import unittest
from pathlib import Path

import support  # noqa: F401  (bootstrap: puts src/ on sys.path)

from devsnips_mcp.config import Settings
from devsnips_mcp.decision import (
    BUILTIN_PLUGINS,
    PluginRegistry,
    SystemOneClient,
    extract_answers,
    run_plugin,
)
from devsnips_mcp.errors import DECISION_UNAVAILABLE, DevSnipsError
from devsnips_mcp.tools import register_all, set_context
from devsnips_mcp.tools.context import AppContext


class FakeMCP:
    def __init__(self):
        self.tools = {}

    def tool(self):
        def decorator(fn):
            self.tools[fn.__name__] = fn
            return fn
        return decorator


def call(fn, **kwargs):
    return json.loads(asyncio.run(fn(**kwargs)))


class DecisionConfigTests(unittest.TestCase):
    def test_defaults_to_local_ollama(self):
        settings = Settings.from_env({})
        self.assertEqual(settings.decision_base_url, "http://localhost:11434")
        self.assertEqual(settings.decision_api_key, "ollama")
        self.assertEqual(settings.decision_model, "nimble")

    def test_typesafe_env_aliases(self):
        settings = Settings.from_env({
            "TYPESAFE_BASE_URL": "https://decision.example.com/",
            "TYPESAFE_API_KEY": "secret",
            "TYPESAFE_DEFAULT_MODEL": "s1-fast",
        })
        self.assertEqual(settings.decision_base_url, "https://decision.example.com")
        self.assertEqual(settings.decision_api_key, "secret")
        self.assertEqual(settings.decision_model, "s1-fast")

    def test_off_disables_endpoint_and_drops_key(self):
        settings = Settings.from_env({"DEVSNIPS_DECISION_BASE_URL": "off"})
        self.assertIsNone(settings.decision_base_url)
        self.assertIsNone(settings.decision_api_key)


class ExtractAnswersTests(unittest.TestCase):
    def test_flat_map_and_envelopes(self):
        names = ["direction", "motion"]
        self.assertEqual(
            extract_answers({"direction": "bold", "motion": True}, names),
            {"direction": "bold", "motion": True},
        )
        self.assertEqual(
            extract_answers({"answers": {"direction": "minimal", "motion": False}}, names),
            {"direction": "minimal", "motion": False},
        )

    def test_list_items_and_single_shorthand(self):
        names = ["direction", "motion"]
        payload = {"results": [
            {"name": "direction", "choice": "editorial", "confidence": 0.8},
            {"name": "motion", "answer": "no"},
        ]}
        self.assertEqual(
            extract_answers(payload, names),
            {"direction": "editorial", "motion": "no"},
        )
        self.assertEqual(
            extract_answers({"choice": "technical", "confidence": 0.7}, ["direction"]),
            {"direction": "technical"},
        )

    def test_unrecognized_shape_returns_empty(self):
        self.assertEqual(extract_answers({"unexpected": 1}, ["direction"]), {})


class HeuristicPluginTests(unittest.TestCase):
    def test_ui_direction_reads_brief(self):
        registry = PluginRegistry()
        plugin = registry.get("ui-direction")
        result = run_plugin(plugin, "Bold vibrant landing page for a street-art school with scroll animation",
                            {}, client=None, use_model=False)
        self.assertEqual(result["engine"], "heuristic")
        self.assertEqual(result["result"]["direction"], "bold")
        self.assertEqual(result["result"]["density"], "airy")
        self.assertTrue(result["result"]["motion"])
        self.assertIn("devsnips-motion", result["result"]["next_skills"])

    def test_skill_router_picks_audit_and_support(self):
        plugin = PluginRegistry().get("skill-router")
        payload = run_plugin(plugin, "Audit this checkout for accessibility and keyboard bugs before we ship the release", {},
                             client=None, use_model=False)
        self.assertEqual(payload["result"]["primary_skill"], "devsnips-audit")
        self.assertEqual(payload["result"]["supporting_skill"], "devsnips-ship")

    def test_ship_gate_verdicts(self):
        plugin = PluginRegistry().get("ship-gate")
        blocked = run_plugin(plugin, "security issue: secret leaked in the build", {},
                             client=None, use_model=False)
        self.assertEqual(blocked["result"]["action"], "block")
        self.assertFalse(blocked["result"]["ready"])

        fix = run_plugin(plugin, "tests failing and keyboard focus unverified", {},
                         client=None, use_model=False)
        self.assertEqual(fix["result"]["action"], "fix_first")

        ship = run_plugin(plugin, "Build passing, accessibility verified, all checks green", {},
                          client=None, use_model=False)
        self.assertEqual(ship["result"]["action"], "ship")
        self.assertEqual(ship["result"]["risk"], "low")

    def test_component_choice_uses_candidates(self):
        plugin = PluginRegistry().get("component-choice")
        payload = run_plugin(
            plugin,
            "Need a pricing table for a SaaS page",
            {"candidates": ["Buttons/primary", "Tables/pricing-table", "Cards/glass-card"]},
            client=None,
            use_model=False,
        )
        self.assertEqual(payload["answers"]["pick"], "Tables/pricing-table")
        self.assertEqual(payload["result"]["approach"], "adapt")

    def test_component_choice_requires_candidates(self):
        plugin = PluginRegistry().get("component-choice")
        with self.assertRaises(DevSnipsError) as ctx:
            run_plugin(plugin, "pick one", {}, client=None, use_model=False)
        self.assertEqual(ctx.exception.code, "invalid_argument")


class FakeClient:
    def __init__(self, answers=None, error=None):
        self.answers = answers or {}
        self.error = error
        self.calls = []

    def decide(self, state, questions):
        self.calls.append([q.name for q in questions])
        if self.error:
            raise self.error
        return {"answers": self.answers, "model": "nimble"}


class ModelFallbackTests(unittest.TestCase):
    def test_model_answers_are_interpreted(self):
        plugin = PluginRegistry().get("ui-direction")
        client = FakeClient({"direction": "luxury", "density": "airy", "motion": True})
        payload = run_plugin(plugin, "fashion house", {}, client=client)
        self.assertEqual(payload["engine"], "systemone")
        self.assertEqual(payload["model"], "nimble")
        self.assertEqual(payload["result"]["direction"], "luxury")
        self.assertTrue(payload["result"]["motion"])
        self.assertNotIn("fallback", payload)

    def test_unreachable_model_falls_back_to_heuristic(self):
        plugin = PluginRegistry().get("ui-direction")
        client = FakeClient(error=DevSnipsError(DECISION_UNAVAILABLE, "offline"))
        payload = run_plugin(plugin, "clean minimal docs page", {}, client=client)
        self.assertEqual(payload["engine"], "heuristic")
        self.assertEqual(payload["fallback"]["code"], DECISION_UNAVAILABLE)
        self.assertEqual(payload["result"]["direction"], "minimal")


class PluginLoadingTests(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp(prefix="devsnips-plugins-"))
        self.addCleanup(shutil.rmtree, self.dir, ignore_errors=True)

    def test_directory_plugin_is_registered_and_runnable(self):
        (self.dir / "pick_letter.py").write_text(
            "from devsnips_mcp.decision.types import DecisionQuestion\n"
            "class LetterPlugin:\n"
            "    name = 'letter-pick'\n"
            "    title = 'Letter pick'\n"
            "    description = 'test plugin'\n"
            "    def build_questions(self, state, context):\n"
            "        return [DecisionQuestion('letter', 'choice', 'Pick a letter', ('a', 'b'))]\n"
            "    def heuristic(self, state, context):\n"
            "        return {'letter': 'a'}\n"
            "    def interpret(self, answers, state, context):\n"
            "        return {'letter': answers['letter'], 'summary': 'picked ' + answers['letter']}\n"
            "PLUGIN = LetterPlugin()\n",
            encoding="utf-8",
        )
        settings = Settings.from_env({"DEVSNIPS_MCP_PLUGINS": str(self.dir)})
        registry = PluginRegistry(settings)
        self.assertIn("letter-pick", [item["name"] for item in registry.list()])
        payload = run_plugin(registry.get("letter-pick"), "anything", {}, client=None, use_model=False)
        self.assertEqual(payload["result"]["letter"], "a")
        self.assertEqual(registry.load_errors, [])

    def test_broken_plugin_file_is_reported_not_fatal(self):
        (self.dir / "broken.py").write_text("raise RuntimeError('boom')\n", encoding="utf-8")
        settings = Settings.from_env({"DEVSNIPS_MCP_PLUGINS": str(self.dir)})
        registry = PluginRegistry(settings)
        self.assertEqual(len(registry.list()), len(BUILTIN_PLUGINS))
        self.assertTrue(any("broken.py" in item["origin"] for item in registry.load_errors))

    def test_unknown_plugin_is_structured_error(self):
        with self.assertRaises(DevSnipsError) as ctx:
            PluginRegistry().get("does-not-exist")
        self.assertEqual(ctx.exception.code, "plugin_not_found")


class DecisionToolTests(unittest.TestCase):
    def setUp(self):
        cache = Path(tempfile.mkdtemp(prefix="devsnips-mcp-decision-"))
        self.addCleanup(shutil.rmtree, cache, ignore_errors=True)
        settings = Settings.from_env({
            "DEVSNIPS_MCP_CACHE_DIR": str(cache),
            "DEVSNIPS_DECISION_BASE_URL": "off",
        })
        self.app = AppContext(settings)
        set_context(self.app)
        self.mcp = FakeMCP()
        register_all(self.mcp)
        self.tools = self.mcp.tools

    def tearDown(self):
        set_context(None)

    def test_new_tools_are_registered_alongside_v1(self):
        for name in ("search_resources", "get_resource", "get_resource_file", "list_facets",
                     "list_decision_plugins", "decide", "list_skills"):
            self.assertIn(name, self.tools)

    def test_list_decision_plugins_reports_engine_and_plugins(self):
        payload = call(self.tools["list_decision_plugins"])
        names = [item["name"] for item in payload["plugins"]]
        self.assertEqual(sorted(names), sorted(p.name for p in BUILTIN_PLUGINS))
        self.assertFalse(payload["engine"]["configured"])
        self.assertEqual(payload["question_types"], ["choice", "noul", "score"])

    def test_decide_offline_uses_heuristic_with_fallback_note(self):
        payload = call(self.tools["decide"], plugin="ui-direction",
                       state="Clean minimal dashboard for analytics data")
        self.assertEqual(payload["engine"], "heuristic")
        self.assertEqual(payload["result"]["direction"], "technical")
        self.assertEqual(payload["fallback"]["code"], DECISION_UNAVAILABLE)

    def test_decide_force_heuristic_has_no_fallback(self):
        payload = call(self.tools["decide"], plugin="ship-gate",
                       state="Build passing and accessibility verified", useModel=False)
        self.assertEqual(payload["engine"], "heuristic")
        self.assertEqual(payload["result"]["action"], "ship")
        self.assertNotIn("fallback", payload)

    def test_decide_uses_injected_client(self):
        self.app._decision_client = FakeClient({
            "primary_skill": "devsnips-motion",
            "supporting_skill": "devsnips-polish",
            "needs_mcp": True,
        })
        payload = call(self.tools["decide"], plugin="skill-router",
                       state="Make hover transitions feel deliberate")
        self.assertEqual(payload["engine"], "systemone")
        self.assertEqual(payload["result"]["skills"], ["devsnips-motion", "devsnips-polish"])
        self.assertTrue(payload["result"]["needs_mcp"])

    def test_decide_validation_errors_are_structured(self):
        empty = call(self.tools["decide"], plugin="ui-direction", state="   ")
        self.assertEqual(empty["error"]["code"], "invalid_argument")
        unknown = call(self.tools["decide"], plugin="nope", state="hello")
        self.assertEqual(unknown["error"]["code"], "plugin_not_found")
        missing = call(self.tools["decide"], plugin="component-choice", state="pick")
        self.assertEqual(missing["error"]["code"], "invalid_argument")

    def test_standalone_skill_routing(self):
        router = PluginRegistry().get("skill-router")
        cases = {
            "Match the reference HTML in our app": "match-reference",
            "The navbar is clipped on tablets": "fix-overflow",
            "Improve the heading hierarchy and line length": "type-hierarchy",
            "Fix text contrast in dark mode": "theme-pairs",
            "Audit the component for contrast and accessibility": "devsnips-audit",
            "The component is clipped at tablet width": "fix-overflow",
            "Find a button component": "devsnips",
            "Keep stale results visible on retry": "async-ui",
            "Compare the membership plans": "devsnips-decide",
        }
        for prompt, name in cases.items():
            with self.subTest(prompt=prompt):
                self.assertEqual(router.heuristic(prompt, {})["primary_skill"], name)

    def test_list_skills_filters_and_counts(self):
        payload = call(self.tools["list_skills"])
        folders = {p.parent.name for p in (support.REPO_ROOT / "agents/skills").glob("*/SKILL.md")}
        self.assertCountEqual([item["name"] for item in payload["skills"]], folders)
        self.assertEqual(payload["total"], len(folders))
        self.assertEqual(payload["count"], len(folders))
        design = call(self.tools["list_skills"], category="design")
        names = [item["name"] for item in design["skills"]]
        self.assertCountEqual(names, [
            "devsnips-taste", "devsnips-motion", "devsnips-polish",
            "match-reference", "type-hierarchy", "theme-pairs",
        ])
        query = call(self.tools["list_skills"], query="keyboard")
        self.assertEqual([item["name"] for item in query["skills"]], ["devsnips-audit"])
        bad = call(self.tools["list_skills"], category="bogus")
        self.assertEqual(bad["error"]["code"], "invalid_argument")

    def test_systemone_client_without_endpoint_is_structured_error(self):
        client = SystemOneClient(self.app.settings)
        with self.assertRaises(DevSnipsError) as ctx:
            client.decide("state", [])
        self.assertEqual(ctx.exception.code, DECISION_UNAVAILABLE)


if __name__ == "__main__":
    unittest.main()
