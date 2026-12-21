"""Decision plugins: named decision models built from System One questions.

Each plugin owns three things:

1. ``build_questions(state, context)`` -> structured questions for the model
2. ``heuristic(state, context)`` -> deterministic answers with zero AI / network
3. ``interpret(answers, state, context)`` -> a stable result payload

The heuristic engine is not a stub: it makes ``devsnips-mcp`` useful with no
model installed, and it also takes over when the configured model is offline.

Plugins can be added without touching this package:

- register an entry point in group ``devsnips_mcp.decision_plugins`` (a plugin
  instance, a class with no required arguments, or a zero-arg factory), or
- drop a ``*.py`` file into the directory named by ``DEVSNIPS_MCP_PLUGINS``
  exposing ``PLUGIN`` / ``PLUGINS`` (same shapes).
"""
from __future__ import annotations

import importlib.util
import logging
import re
from typing import Any, ClassVar, Protocol

from ..config import Settings
from ..errors import (
    DECISION_FAILED,
    INVALID_ARGUMENT,
    PLUGIN_INVALID,
    PLUGIN_NOT_FOUND,
    DevSnipsError,
)
from ..skills import SKILL_BY_NAME, SKILL_NAMES
from .types import QUESTION_TYPES, DecisionQuestion

logger = logging.getLogger("devsnips_mcp")

ENTRY_POINT_GROUP = "devsnips_mcp.decision_plugins"


class DecisionPlugin(Protocol):
    name: str
    title: str
    description: str
    @property
    def use_cases(self) -> tuple[str, ...]: ...

    @property
    def skills(self) -> tuple[str, ...]: ...

    def build_questions(self, state: str, context: dict[str, Any]) -> list[DecisionQuestion]: ...

    def heuristic(self, state: str, context: dict[str, Any]) -> dict[str, Any]: ...

    def interpret(self, answers: dict[str, Any], state: str,
                  context: dict[str, Any]) -> dict[str, Any]: ...


# ----------------------------------------------------------------- helpers --
def _has(text: str, word: str) -> bool:
    return re.search(r"\b" + re.escape(word) + r"s?\b", text, re.IGNORECASE) is not None


def _score_words(text: str, words: tuple[str, ...]) -> int:
    return sum(1 for word in words if _has(text, word))


def _as_bool(value: Any, default: bool = False) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return value >= 0.5
    if isinstance(value, str):
        lowered = value.strip().lower()
        if lowered in ("yes", "true", "y", "1", "on", "no", "false", "n", "0", "off"):
            return lowered in ("yes", "true", "y", "1", "on")
    if isinstance(value, dict):
        for key in ("value", "answer", "choice", "label"):
            if key in value:
                return _as_bool(value[key], default)
    return default


def _as_choice(value: Any, choices: tuple[str, ...], default: str) -> str:
    if isinstance(value, dict):
        for key in ("choice", "value", "label", "answer"):
            if key in value and isinstance(value[key], (str, int, float)):
                value = value[key]
                break
    if value is None:
        return default
    text = str(value).strip().lower()
    if text in choices:
        return text
    for choice in choices:
        if choice.lower() == text:
            return choice
    # tolerate "choice (confidence)" or free-form labels from a model
    for choice in choices:
        if choice.lower() in text:
            return choice
    return default


def _as_number(value: Any, default: float = 0.0) -> float:
    if isinstance(value, dict):
        for key in ("value", "score", "probability", "p"):
            if key in value:
                return _as_number(value[key], default)
    try:
        return max(0.0, min(1.0, float(value)))
    except (TypeError, ValueError):
        return default


# ----------------------------------------------------------------- plugins --
class UiDirectionPlugin:
    name = "ui-direction"
    title = "UI direction"
    description = (
        "Chooses a visual direction, density and motion stance from a task brief "
        "or raw request. The first call to make before designing a page."
    )
    use_cases = (
        "Turning a vague brief into a concrete art direction",
        "Deciding whether a screen should feel minimal, editorial, bold or technical",
        "Choosing layout density and whether motion should be noticeable",
    )
    skills = ("devsnips-taste", "devsnips-motion", "devsnips-polish")

    DIRECTIONS = ("minimal", "editorial", "bold", "playful", "technical", "luxury")
    DENSITIES = ("airy", "balanced", "compact")

    DIRECTION_WORDS: ClassVar[dict[str, tuple[str, ...]]] = {
        "minimal": ("minimal", "clean", "simple", "quiet", "calm", "whitespace", "restrained", "swiss"),
        "editorial": ("editorial", "magazine", "typography", "serif", "article", "blog", "journal", "portfolio"),
        "bold": ("bold", "loud", "brutalist", "vibrant", "punchy", "dramatic", "statement", "high contrast"),
        "playful": ("playful", "fun", "colorful", "colourful", "rounded", "friendly", "whimsical", "cute"),
        "technical": ("dashboard", "developer", "technical", "data", "dense", "api", "code", "analytics", "admin"),
        "luxury": ("luxury", "premium", "elegant", "refined", "fashion", "high-end", "exclusive", "bespoke"),
    }
    MOTION_WORDS = ("animate", "animated", "animation", "motion", "transition", "scroll", "delight", "alive", "micro-interaction")
    STATIC_WORDS = ("static", "print", "email", "pdf", "accessible", "reduced-motion", "no animation")

    def build_questions(self, state: str, context: dict[str, Any]) -> list[DecisionQuestion]:
        return [
            DecisionQuestion(
                "direction", "choice",
                "Which visual direction best fits this brief?",
                self.DIRECTIONS,
            ),
            DecisionQuestion(
                "density", "choice",
                "How dense should the layout feel?",
                self.DENSITIES,
            ),
            DecisionQuestion(
                "motion", "noul",
                "Should the interface use noticeable, state-explaining motion?",
            ),
        ]

    def heuristic(self, state: str, context: dict[str, Any]) -> dict[str, Any]:
        text = state.lower()
        scores = {name: _score_words(text, words) for name, words in self.DIRECTION_WORDS.items()}
        direction = max(self.DIRECTIONS, key=lambda name: (scores[name], -self.DIRECTIONS.index(name)))
        if _has(text, "landing") or _has(text, "hero") or direction == "luxury":
            density = "airy"
        elif direction == "technical" or _has(text, "table") or _has(text, "dense"):
            density = "compact"
        else:
            density = "balanced"
        motion = _score_words(text, self.MOTION_WORDS) > 0 and _score_words(text, self.STATIC_WORDS) == 0
        return {"direction": direction, "density": density, "motion": motion}

    def interpret(self, answers: dict[str, Any], state: str,
                  context: dict[str, Any]) -> dict[str, Any]:
        direction = _as_choice(answers.get("direction"), self.DIRECTIONS, "minimal")
        density = _as_choice(answers.get("density"), self.DENSITIES, "balanced")
        motion = _as_bool(answers.get("motion"), False)
        next_skills = ["devsnips-taste", "devsnips-polish"]
        if motion:
            next_skills.append("devsnips-motion")
        return {
            "direction": direction,
            "density": density,
            "motion": motion,
            "summary": (
                f"Go {direction} at {density} density"
                f"{' with noticeable, purposeful motion' if motion else ' with restrained motion'}."
            ),
            "next_skills": next_skills,
        }


class SkillRouterPlugin:
    name = "skill-router"
    title = "Skill router"
    description = (
        "Picks the best DevSnips skill (and an optional supporting skill) for a task, "
        "so agents load the right operating instructions before acting."
    )
    use_cases = (
        "Routing a vague UI request to the right DevSnips skill",
        "Deciding whether a task needs the decision-model MCP tools",
        "Choosing a primary and supporting workflow for a multi-part request",
    )
    skills = SKILL_NAMES

    def build_questions(self, state: str, context: dict[str, Any]) -> list[DecisionQuestion]:
        return [
            DecisionQuestion(
                "primary_skill", "choice",
                "Which single DevSnips skill should lead this task?",
                SKILL_NAMES,
            ),
            DecisionQuestion(
                "supporting_skill", "choice",
                "Which second skill, if any, should support it?",
                SKILL_NAMES + ("none",),
            ),
            DecisionQuestion(
                "needs_mcp", "noul",
                "Does the task benefit from calling the DevSnips MCP tools or decision models?",
            ),
        ]

    def _rank(self, text: str) -> list[tuple[int, str]]:
        ranks: list[tuple[int, str]] = []
        for name in SKILL_NAMES:
            info = SKILL_BY_NAME[name]
            # Specific phrases such as "dark mode" outweigh a generic "contrast" match.
            score = sum(2 if " " in word else 1 for word in info.keywords if _has(text, word))
            if _has(text, name) or _has(text, info.title) or any(_has(text, t) for t in info.triggers):
                score += 4
            if name == "devsnips" and any(_has(text, w) for w in ("find", "install", "library")):
                score += 1
            ranks.append((score, name))
        ranks.sort(key=lambda item: (-item[0], SKILL_NAMES.index(item[1])))
        return ranks

    def heuristic(self, state: str, context: dict[str, Any]) -> dict[str, Any]:
        text = state.lower()
        ranks = self._rank(text)
        primary = ranks[0][1] if ranks[0][0] > 0 else "devsnips-taste"
        supporting = "none"
        for score, name in ranks:
            if name != primary and score > 0:
                supporting = name
                break
        needs_mcp = any(
            _has(text, word)
            for word in ("mcp", "decision", "decide", "choose", "option", "tradeoff", "which")
        )
        return {
            "primary_skill": primary,
            "supporting_skill": supporting,
            "needs_mcp": needs_mcp,
        }

    def interpret(self, answers: dict[str, Any], state: str,
                  context: dict[str, Any]) -> dict[str, Any]:
        primary = _as_choice(answers.get("primary_skill"), SKILL_NAMES, "devsnips")
        supporting = _as_choice(answers.get("supporting_skill"), SKILL_NAMES + ("none",), "none")
        if supporting == primary:
            supporting = "none"
        needs_mcp = _as_bool(answers.get("needs_mcp"), False)
        skills = [primary] + ([supporting] if supporting != "none" else [])
        return {
            "primary_skill": primary,
            "supporting_skill": supporting,
            "needs_mcp": needs_mcp,
            "skills": skills,
            "summary": (
                f"Load {primary}"
                + (f" with {supporting} as support" if supporting != "none" else "")
                + ("; use the MCP tools where they help." if needs_mcp else ".")
            ),
        }


class ShipGatePlugin:
    name = "ship-gate"
    title = "Ship gate"
    description = (
        "A pre-release decision: ship, fix first, or block, with a risk level and "
        "the checks that should gate the call. Pair with the devsnips-ship skill."
    )
    use_cases = (
        "Deciding whether a UI change is ready to ship",
        "Triaging a release with some failing or unverified checks",
        "Producing a clear go / fix-first / block verdict",
    )
    skills = ("devsnips-ship", "devsnips-audit")

    ACTIONS = ("ship", "fix_first", "block")
    RISKS = ("low", "medium", "high")
    BLOCK_WORDS = (
        "data loss", "security", "secret leaked", "broken build", "cannot build",
        "accessibility blocker", "payment broken", "production down",
    )
    FIX_WORDS = (
        "failing", "failed", "bug", "error", "unverified", "todo", "missing",
        "blocked", "not tested", "untested", "broken", "regression", "flaky",
    )
    SHIP_WORDS = ("verified", "passing", "green", "ready", "done", "tested", "all checks")

    def build_questions(self, state: str, context: dict[str, Any]) -> list[DecisionQuestion]:
        return [
            DecisionQuestion(
                "action", "choice",
                "What is the correct release verdict for this state?",
                self.ACTIONS,
            ),
            DecisionQuestion(
                "risk", "choice",
                "What is the residual risk if this ships now?",
                self.RISKS,
            ),
            DecisionQuestion(
                "ready", "noul",
                "Have the critical build, accessibility and behaviour checks passed?",
            ),
        ]

    def heuristic(self, state: str, context: dict[str, Any]) -> dict[str, Any]:
        text = state.lower()
        if _score_words(text, self.BLOCK_WORDS) > 0:
            return {"action": "block", "risk": "high", "ready": False}
        if _score_words(text, self.FIX_WORDS) > 0:
            return {"action": "fix_first", "risk": "medium", "ready": False}
        if _score_words(text, self.SHIP_WORDS) > 0:
            return {"action": "ship", "risk": "low", "ready": True}
        return {"action": "fix_first", "risk": "medium", "ready": False}

    def interpret(self, answers: dict[str, Any], state: str,
                  context: dict[str, Any]) -> dict[str, Any]:
        action = _as_choice(answers.get("action"), self.ACTIONS, "fix_first")
        risk = _as_choice(answers.get("risk"), self.RISKS, "medium")
        ready = _as_bool(answers.get("ready"), action == "ship")
        if action == "ship" and not ready:
            action = "fix_first"
        next_skills = ["devsnips-ship"] + (["devsnips-audit"] if action != "ship" else [])
        summary = {
            "ship": "Ship it: checks are green and residual risk is low.",
            "fix_first": "Fix first: close the named gaps, re-run the gate, then ship.",
            "block": "Block: stop the release and resolve the blocking issue before anything else.",
        }[action]
        return {
            "action": action,
            "risk": risk,
            "ready": ready,
            "summary": summary,
            "next_skills": next_skills,
        }


class ComponentChoicePlugin:
    name = "component-choice"
    title = "Component choice"
    description = (
        "Chooses between candidate DevSnips resources supplied in context.candidates "
        "and decides whether to use, adapt or wrap the winner."
    )
    use_cases = (
        "Choosing between several candidate components or sections",
        "Deciding whether to use a resource as-is or adapt it",
        "Documenting why one candidate beats another for a brief",
    )
    skills = ("devsnips", "devsnips-polish")

    APPROACHES = ("use-as-is", "adapt", "wrap")
    MAX_CANDIDATES = 12

    def _candidates(self, context: dict[str, Any]) -> list[str]:
        raw = (context or {}).get("candidates")
        if raw is None:
            raise DevSnipsError(
                INVALID_ARGUMENT,
                "component-choice requires context.candidates",
                {"hint": "Pass candidates as a list of resource ids/names or a comma-separated string."},
            )
        if isinstance(raw, str):
            items = [part.strip() for part in raw.split(",")]
        elif isinstance(raw, (list, tuple)):
            items = []
            for item in raw:
                if isinstance(item, dict):
                    value = item.get("id") or item.get("name") or item.get("path")
                    if value:
                        items.append(str(value))
                elif isinstance(item, (str, int, float)):
                    items.append(str(item))
        else:
            items = []
        items = [item for item in items if item][: self.MAX_CANDIDATES]
        if not items:
            raise DevSnipsError(
                INVALID_ARGUMENT,
                "context.candidates did not contain any usable candidate",
                {"max_candidates": self.MAX_CANDIDATES},
            )
        return items

    def build_questions(self, state: str, context: dict[str, Any]) -> list[DecisionQuestion]:
        candidates = tuple(self._candidates(context))
        return [
            DecisionQuestion(
                "pick", "choice",
                "Which candidate best satisfies the brief?",
                candidates,
            ),
            DecisionQuestion(
                "approach", "choice",
                "How should the chosen candidate be integrated?",
                self.APPROACHES,
            ),
            DecisionQuestion(
                "fits", "noul",
                "Does the chosen candidate meet the brief without changing its core behaviour?",
            ),
        ]

    def heuristic(self, state: str, context: dict[str, Any]) -> dict[str, Any]:
        text = state.lower()
        candidates = self._candidates(context)
        scored: list[tuple[int, int, str]] = []
        for index, candidate in enumerate(candidates):
            tokens = [t for t in re.split(r"[/\s_-]+", candidate.lower()) if len(t) > 2]
            hits = sum(1 for token in tokens if token in text)
            scored.append((hits, -index, candidate))
        scored.sort(reverse=True)
        pick = scored[0][2]
        approach = "use-as-is" if any(_has(text, w) for w in ("as-is", "as is", "exact", "verbatim")) else "adapt"
        fits = scored[0][0] > 0 or len(candidates) == 1
        return {"pick": pick, "approach": approach, "fits": fits}

    def interpret(self, answers: dict[str, Any], state: str,
                  context: dict[str, Any]) -> dict[str, Any]:
        candidates = self._candidates(context)
        pick = _as_choice(answers.get("pick"), tuple(candidates), candidates[0])
        approach = _as_choice(answers.get("approach"), self.APPROACHES, "adapt")
        fits = _as_bool(answers.get("fits"), True)
        next_skills = ["devsnips", "devsnips-polish"] if approach != "adapt" else ["devsnips", "devsnips-audit"]
        return {
            "pick": pick,
            "approach": approach,
            "fits": fits,
            "summary": (
                f"Use {pick} and {approach.replace('-', ' ')} it"
                + ("" if fits else "; it does not fully fit the brief, so check the gap first")
                + "."
            ),
            "next_skills": next_skills,
        }


BUILTIN_PLUGINS: tuple[DecisionPlugin, ...] = (
    UiDirectionPlugin(),
    SkillRouterPlugin(),
    ShipGatePlugin(),
    ComponentChoicePlugin(),
)


# ---------------------------------------------------------------- registry --
class PluginRegistry:
    def __init__(self, settings: Settings | None = None):
        self._plugins: dict[str, DecisionPlugin] = {}
        self.load_errors: list[dict[str, str]] = []
        for plugin in BUILTIN_PLUGINS:
            self._plugins[plugin.name] = plugin
        self._load_entry_points()
        if settings is not None and settings.decision_plugins_dir is not None:
            self._load_directory(settings.decision_plugins_dir)

    def register(self, plugin: DecisionPlugin) -> None:
        name = getattr(plugin, "name", None)
        for attr in ("name", "title", "description", "build_questions", "heuristic", "interpret"):
            if not hasattr(plugin, attr):
                raise DevSnipsError(
                    PLUGIN_INVALID,
                    f"Plugin is missing required attribute `{attr}`",
                    {"plugin": type(plugin).__name__},
                )
        if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,39}", name):
            raise DevSnipsError(
                PLUGIN_INVALID,
                "Plugin name must be 2-40 lowercase letters, digits or hyphens",
                {"plugin": type(plugin).__name__, "name": name},
            )
        self._plugins[name] = plugin

    def get(self, name: str) -> DecisionPlugin:
        key = (name or "").strip().lower()
        plugin = self._plugins.get(key)
        if plugin is None:
            raise DevSnipsError(
                PLUGIN_NOT_FOUND,
                f"Unknown decision plugin: {name}",
                {"available": sorted(self._plugins)},
            )
        return plugin

    def list(self) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        for name in sorted(self._plugins):
            plugin = self._plugins[name]
            items.append({
                "name": plugin.name,
                "title": plugin.title,
                "description": plugin.description,
                "use_cases": list(getattr(plugin, "use_cases", ())),
                "skills": list(getattr(plugin, "skills", ())),
                "builtin": any(plugin is item for item in BUILTIN_PLUGINS),
            })
        return items

    def _accept(self, obj: Any, origin: str) -> None:
        if callable(obj) and not hasattr(obj, "build_questions"):
            obj = obj()
        if isinstance(obj, (list, tuple)):
            for item in obj:
                self._accept(item, origin)
            return
        try:
            self.register(obj)
        except DevSnipsError as exc:
            self.load_errors.append({"origin": origin, "error": exc.message})
        except Exception as exc:  # noqa: BLE001 - one bad plugin never breaks the server
            self.load_errors.append({"origin": origin, "error": f"{type(exc).__name__}: {exc}"})

    def _load_entry_points(self) -> None:
        try:
            from importlib import metadata
            entries = metadata.entry_points()
            if hasattr(entries, "select"):
                selected = list(entries.select(group=ENTRY_POINT_GROUP))
            else:  # pragma: no cover - older Python importlib.metadata
                selected = list(entries.get(ENTRY_POINT_GROUP, []))
        except Exception as exc:  # noqa: BLE001
            self.load_errors.append({"origin": "entry_points", "error": f"{type(exc).__name__}: {exc}"})
            return
        for entry in selected:
            origin = f"entry_point:{getattr(entry, 'name', '?')}"
            try:
                self._accept(entry.load(), origin)
            except Exception as exc:  # noqa: BLE001
                logger.warning("decision plugin %s failed to load: %s", origin, exc)
                self.load_errors.append({"origin": origin, "error": f"{type(exc).__name__}: {exc}"})

    def _load_directory(self, directory: Any) -> None:
        try:
            paths = sorted(directory.glob("*.py"))
        except OSError as exc:
            self.load_errors.append({"origin": str(directory), "error": f"{type(exc).__name__}: {exc}"})
            return
        for path in paths:
            if path.name.startswith("_"):
                continue
            origin = f"file:{path.name}"
            try:
                module_name = f"devsnips_decision_plugin_{path.stem}"
                spec = importlib.util.spec_from_file_location(module_name, path)
                if spec is None or spec.loader is None:
                    raise ImportError("could not build import spec")
                module = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(module)
                exported = getattr(module, "PLUGINS", None)
                if exported is None:
                    exported = getattr(module, "PLUGIN", None)
                if exported is None:
                    factory = getattr(module, "create_plugin", None)
                    exported = factory() if callable(factory) else None
                if exported is None:
                    raise DevSnipsError(PLUGIN_INVALID, "Plugin module exposes no PLUGIN or PLUGINS")
                self._accept(exported, origin)
            except Exception as exc:  # noqa: BLE001
                logger.warning("decision plugin %s failed to load: %s", origin, exc)
                self.load_errors.append({"origin": origin, "error": f"{type(exc).__name__}: {exc}"})


def run_plugin(plugin: DecisionPlugin, state: str, context: dict[str, Any],
               client: Any, use_model: bool = True) -> dict[str, Any]:
    """Execute a plugin with the model when available, else the heuristic."""
    questions = plugin.build_questions(state, context)
    for question in questions:
        if question.type not in QUESTION_TYPES:
            raise DevSnipsError(PLUGIN_INVALID, f"Unsupported question type `{question.type}`")
        if question.type == "choice" and len(question.choices) < 2:
            raise DevSnipsError(PLUGIN_INVALID, f"Choice question `{question.name}` needs 2+ choices")

    engine = "heuristic"
    model: str | None = None
    fallback: dict[str, Any] | None = None
    answers: dict[str, Any] = {}

    if use_model and client is not None:
        try:
            model_result = client.decide(state, questions)
            answers = model_result.get("answers") or {}
            if not answers:
                raise DevSnipsError(DECISION_FAILED, "Decision model returned no answers")
            engine = "systemone"
            model = model_result.get("model")
        except DevSnipsError as exc:
            if exc.code == INVALID_ARGUMENT:
                raise
            fallback = {"code": exc.code, "reason": exc.message}
            if exc.details:
                fallback["details"] = exc.details
            answers = {}
        except Exception as exc:  # noqa: BLE001 - never let a model failure break the tool
            fallback = {"code": "decision_failed", "reason": f"{type(exc).__name__}: {exc}"}
            answers = {}
    elif use_model and client is None:
        fallback = {"code": "decision_unavailable", "reason": "No decision client configured"}

    if engine == "heuristic":
        answers = plugin.heuristic(state, context)

    result = plugin.interpret(answers, state, context)
    payload: dict[str, Any] = {
        "plugin": plugin.name,
        "title": plugin.title,
        "engine": engine,
        "model": model,
        "answers": answers,
        "result": result,
    }
    if fallback:
        payload["fallback"] = fallback
        payload["fallback"]["hint"] = (
            "Deterministic heuristic answers were used. Run `ollama pull nimble` or configure "
            "DEVSNIPS_DECISION_BASE_URL for model-backed decisions."
        )
    return payload
