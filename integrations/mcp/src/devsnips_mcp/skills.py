"""Built-in DevSnips skill catalog.

The MCP exposes the skills that ship in the repository so an agent can route a
task to the right operating instructions even before it has read the local
filesystem. The catalog is metadata only: the full instructions live in
``agents/skills/<name>/SKILL.md``. Every skill is written to be useful without
an AI model (checklists, commands, deterministic rubrics).
"""
from __future__ import annotations

from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class SkillInfo:
    name: str
    title: str
    category: str
    summary: str
    keywords: tuple[str, ...]
    triggers: tuple[str, ...]
    works_without_ai: bool = True
    version: str = "1.0.0"

    def to_payload(self) -> dict:
        data = asdict(self)
        data["path"] = f"agents/skills/{self.name}/SKILL.md"
        data["install"] = f"npx skills add github.com/sarthakbystander/DevSnips --skill {self.name}"
        return data


SKILLS: tuple[SkillInfo, ...] = (
    SkillInfo(
        name="devsnips",
        title="DevSnips",
        category="core",
        summary=(
            "Discover, select, install, adapt and verify DevSnips marketing UI — "
            "landing pages, sections, templates and supporting components — without "
            "inventing inventory or paths."
        ),
        keywords=("marketing", "landing page", "component", "section", "template", "library", "install", "find ui", "devsnips"),
        triggers=("use DevSnips", "find a component", "install a section", "build this landing page with DevSnips"),
        version="1.0.1",
    ),
    SkillInfo(
        name="devsnips-taste",
        title="Taste",
        category="design",
        summary=(
            "Pick and defend a visual direction from the brief: typography, "
            "colour roles, density, hierarchy and the one deliberate flourish."
        ),
        keywords=(
            "design direction", "visual", "style", "taste", "typography", "color",
            "colour", "brand", "landing page", "redesign", "look and feel",
        ),
        triggers=("make it look better", "choose a visual direction", "design this page", "give it taste"),
    ),
    SkillInfo(
        name="devsnips-motion",
        title="Motion",
        category="design",
        summary=(
            "Design motion that explains state and hierarchy: timing, easing, "
            "choreography, reduced-motion fallbacks and performance budgets."
        ),
        keywords=(
            "motion", "animation", "animate", "transition", "easing", "hover",
            "micro-interaction", "scroll", "keyframes",
        ),
        triggers=("add animation", "make it feel alive", "motion pass", "transition polish"),
    ),
    SkillInfo(
        name="devsnips-audit",
        title="Audit",
        category="quality",
        summary=(
            "Audit an interface for real defects: semantics, keyboard access, "
            "focus, contrast, responsive breakpoints, forms and loading/error states."
        ),
        keywords=(
            "audit", "accessibility", "a11y", "wcag", "keyboard", "contrast",
            "responsive", "bug", "review", "defect", "aria",
        ),
        triggers=("audit this UI", "check accessibility", "interface review", "find UI bugs"),
    ),
    SkillInfo(
        name="devsnips-decide",
        title="Decide",
        category="workflow",
        summary=(
            "Run a structured decision model (choice, noul, score) locally with "
            "Ollama or through the MCP decide tool, with a deterministic offline fallback."
        ),
        keywords=(
            "decision", "decide", "which option", "tradeoff", "choose", "compare",
            "decision model", "system one", "noul", "router",
        ),
        triggers=("help me decide", "run a decision model", "pick the best option", "which approach"),
    ),
    SkillInfo(
        name="devsnips-polish",
        title="Polish",
        category="design",
        summary=(
            "The last 5 percent pass: optical alignment, focus rings, empty and "
            "error states, copy tightening, borders, shadows and spacing rhythm."
        ),
        keywords=(
            "polish", "micro-detail", "spacing", "alignment", "focus ring", "empty state",
            "copy", "details", "finish", "premium",
        ),
        triggers=("polish this", "final details pass", "make it feel premium", "tighten the UI"),
    ),
    SkillInfo(
        name="devsnips-ship",
        title="Ship",
        category="workflow",
        summary=(
            "A pre-ship gate: build, type/lint, links, metadata, performance, "
            "accessibility and rollback checks with a clear go / fix-first verdict."
        ),
        keywords=(
            "ship", "release", "deploy", "preflight", "gate", "checklist",
            "production", "launch", "verify", "qa",
        ),
        triggers=("ready to ship", "run the ship gate", "preflight this release", "launch checklist"),
    ),
    SkillInfo(
        name="match-reference",
        title="Match a reference",
        category="design",
        summary=(
            "Recreate a supplied screenshot, mockup or HTML reference in an existing "
            "interface. Use for visual fidelity work when a reference and target are both "
            "available."
        ),
        keywords=(
            "match the reference", "match this screenshot", "mockup", "reference html", "pixel perfect",
            "match the screenshot", "design fidelity", "recreate this screenshot",
        ),
        triggers=(
            "Match this screenshot in our settings page",
            "Rebuild this card from the reference HTML",
        ),
    ),
    SkillInfo(
        name="fix-overflow",
        title="Fix overflow",
        category="quality",
        summary=(
            "Diagnose clipped controls, horizontal overflow, overlapping content and broken "
            "responsive layouts in web components, grids and embedded previews."
        ),
        keywords=(
            "overflow", "clipped", "clipping", "cut off", "overlap",
            "horizontal scrollbar", "off screen", "breakpoint", "horizontal scroll", "spills out",
            "component overflows", "component is clipped", "navbar is clipped",
        ),
        triggers=(
            "Fix the clipped navbar",
            "The component overflows at tablet width",
        ),
    ),
    SkillInfo(
        name="type-hierarchy",
        title="Type hierarchy",
        category="design",
        summary=(
            "Improve heading hierarchy, reading rhythm, line length and wrapping in "
            "text-heavy screens, cards and dashboards while preserving the existing font "
            "system."
        ),
        keywords=(
            "type scale", "heading", "line height", "line length", "font size",
            "text hierarchy", "line breaks", "typographic hierarchy", "body text", "line-height",
            "type hierarchy", "tabular figures", "numbers jump",
        ),
        triggers=(
            "Fix the heading hierarchy",
            "The dashboard numbers jump when they update",
        ),
    ),
    SkillInfo(
        name="theme-pairs",
        title="Theme pairs",
        category="design",
        summary=(
            "Build or repair light and dark themes by tracing foreground and surface pairs "
            "through tokens, nested surfaces, controls and interactive states."
        ),
        keywords=(
            "dark mode", "light mode", "theme toggle", "theme switching", "dark theme",
            "light theme", "washed out", "theme contrast", "theme switch", "theme tokens",
        ),
        triggers=(
            "Fix the theme toggle in this preview",
            "Text disappears in dark mode",
        ),
    ),
    SkillInfo(
        name="async-ui",
        title="Async UI",
        category="workflow",
        summary=(
            "Design and implement loading, empty, stale, retry and failure behavior for "
            "searches, lists, forms and optimistic updates. Use for UI that depends on "
            "asynchronous work."
        ),
        keywords=(
            "loading state", "empty state", "error state", "retry", "stale results",
            "optimistic update", "race condition", "skeleton", "slow network", "double submit",
            "out of order", "no results",
        ),
        triggers=(
            "Keep search results correct when responses arrive out of order",
            "Add loading and retry states to this form",
        ),
    ),
)

SKILL_BY_NAME: dict[str, SkillInfo] = {skill.name: skill for skill in SKILLS}
SKILL_NAMES: tuple[str, ...] = tuple(SKILL_BY_NAME)
