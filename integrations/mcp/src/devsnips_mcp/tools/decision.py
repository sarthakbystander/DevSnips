"""Decision-model tools + skill catalog over MCP.

`list_decision_plugins` describes the plugins and the active engine config.
`decide` runs one plugin: questions -> System One model (free local Ollama or
cloud) -> interpreted result, with a deterministic heuristic fallback when no
model is reachable. `list_skills` exposes the DevSnips skill catalog.
"""

from typing import Any

from ..decision import QUESTION_TYPES, run_plugin
from ..errors import INVALID_ARGUMENT, DevSnipsError
from ..skills import SKILL_BY_NAME, SKILLS
from . import get_context, run_guarded

MAX_STATE_CHARS = 8000
MAX_CONTEXT_CANDIDATES = 12


def register(mcp: Any) -> None:
    @mcp.tool()
    async def list_decision_plugins() -> str:
        """List the decision plugins available to `decide`, the active decision
        engine (free local Ollama by default, or any System One compatible
        endpoint), and how to add custom plugins.

        Use this first when you need a structured choice: visual direction,
        skill routing, a ship gate, or choosing between candidate resources.
        """
        def run():
            app = get_context()
            registry = app.decision_registry()
            client = app.decision_client()
            return {
                "plugins": registry.list(),
                "question_types": list(QUESTION_TYPES),
                "engine": client.describe(),
                "settings": {
                    "base_url_env": ["DEVSNIPS_DECISION_BASE_URL", "TYPESAFE_BASE_URL"],
                    "api_key_env": ["DEVSNIPS_DECISION_API_KEY", "TYPESAFE_API_KEY"],
                    "model_env": ["DEVSNIPS_DECISION_MODEL", "TYPESAFE_DEFAULT_MODEL"],
                    "local_setup": ["ollama pull nimble", "TYPESAFE_BASE_URL=http://localhost:11434"],
                },
                "plugin_loading": {
                    "entry_point_group": "devsnips_mcp.decision_plugins",
                    "directory_env": "DEVSNIPS_MCP_PLUGINS",
                    "load_errors": list(registry.load_errors),
                },
            }

        return run_guarded("list_decision_plugins", run)

    @mcp.tool()
    async def decide(
        plugin: str,
        state: str,
        context: dict[str, Any] | None = None,
        useModel: bool = True,
    ) -> str:
        """Run a structured decision plugin over a task brief or state.

        The plugin asks typed questions (choice / noul / score) of a System One
        decision model. With no model configured or reachable it answers with
        the plugin's deterministic heuristic and says so in `fallback`. Output
        is stable JSON: `engine`, `answers`, and an interpreted `result` with
        a summary and recommended `next_skills`.

        Args:
            plugin: Plugin name from list_decision_plugins (ui-direction,
                skill-router, ship-gate, component-choice, or a custom plugin).
            state: Plain-text brief, task or current release state.
            context: Optional object; component-choice requires `candidates`
                (list of resource ids/names or a comma-separated string).
            useModel: Set false to force the deterministic heuristic engine.
        """
        def run():
            text = (state or "").strip() if isinstance(state, str) else ""
            if not text:
                raise DevSnipsError(INVALID_ARGUMENT, "state must be a non-empty string")
            if len(text) > MAX_STATE_CHARS:
                raise DevSnipsError(
                    INVALID_ARGUMENT,
                    f"state is too long (max {MAX_STATE_CHARS} characters)",
                    {"received_chars": len(text), "max_chars": MAX_STATE_CHARS},
                )
            ctx: dict[str, Any] = {}
            if isinstance(context, dict):
                ctx = dict(context)
            elif context is not None:
                raise DevSnipsError(INVALID_ARGUMENT, "context must be an object when provided")
            candidates = ctx.get("candidates")
            if isinstance(candidates, (list, tuple)) and len(candidates) > MAX_CONTEXT_CANDIDATES:
                raise DevSnipsError(
                    INVALID_ARGUMENT,
                    f"context.candidates accepts at most {MAX_CONTEXT_CANDIDATES} items",
                    {"received": len(candidates)},
                )

            app = get_context()
            registry = app.decision_registry()
            decision_plugin = registry.get(plugin)
            payload = run_plugin(
                decision_plugin,
                text,
                ctx,
                app.decision_client(),
                use_model=bool(useModel),
            )
            payload["state_chars"] = len(text)
            return payload

        return run_guarded("decide", run)

    @mcp.tool()
    async def list_skills(category: str | None = None, query: str | None = None) -> str:
        """List the DevSnips skills shipped in this repository, with install
        commands, triggers and the tasks each skill is designed for. Every
        skill works without AI; the decision layer can route to them.

        Args:
            category: Optional filter: core | design | quality | workflow.
            query: Optional case-insensitive text match over name, title, summary
                and keywords.
        """
        def run():
            items = [skill.to_payload() for skill in SKILLS]
            if category:
                wanted = category.strip().lower()
                valid = sorted({skill.category for skill in SKILLS})
                if wanted not in valid:
                    raise DevSnipsError(
                        INVALID_ARGUMENT,
                        f"category must be one of {', '.join(valid)}",
                        {"received": category},
                    )
                items = [item for item in items if item["category"] == wanted]
            if query:
                needle = query.strip().lower()
                items = [
                    item for item in items
                    if needle in item["name"].lower()
                    or needle in item["title"].lower()
                    or needle in item["summary"].lower()
                    or any(needle in keyword.lower() for keyword in item["keywords"])
                ]
            return {
                "count": len(items),
                "total": len(SKILL_BY_NAME),
                "skills": items,
                "install_all": "npx skills add github.com/sarthakbystander/DevSnips",
                "path_template": "agents/skills/{name}/SKILL.md",
            }

        return run_guarded("list_skills", run)
