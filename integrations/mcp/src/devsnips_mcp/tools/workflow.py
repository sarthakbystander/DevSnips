"""Read-only local design tools. No client input is ever used as a file path."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from ..errors import FILE_NOT_FOUND, INVALID_ARGUMENT, DevSnipsError
from ..skills import SKILL_BY_NAME
from . import get_context, run_guarded


def _text(value: str, maximum: int) -> str:
    if not isinstance(value, str) or not 1 <= len(value.strip()) <= maximum:
        raise DevSnipsError(INVALID_ARGUMENT, f"Expected 1–{maximum} characters.")
    return value.strip()


def _list(items: list[str] | None, count: int, length: int) -> list[str]:
    if items is None:
        return []
    if not isinstance(items, list) or len(items) > count:
        raise DevSnipsError(INVALID_ARGUMENT, f"Expected a list of at most {count} items.")
    return [_text(item, length) for item in items]


def _guide(name: str) -> dict[str, Any]:
    skill = SKILL_BY_NAME.get(_text(name, 100).lower())
    if not skill:
        raise DevSnipsError("skill_not_found", "Use list_skills to find a skill name.")
    package = Path(__file__).resolve().parents[1]
    guide = package / "bundled" / (skill.name + ".md")
    if package.parent.name == "src" and len(package.parents) >= 4 and not guide.exists():
        # Editable install from the upstream repository.
        guide = package.parents[3] / "agents" / "skills" / skill.name / "SKILL.md"
    if not guide.is_file() or guide.is_symlink():
        raise DevSnipsError(FILE_NOT_FOUND, "This package is missing the requested skill guide.")
    return {**skill.to_payload(), "content": guide.read_text(encoding="utf-8")}


def register(mcp: Any) -> None:
    @mcp.tool()
    async def get_skill(name: str) -> str:
        """Read the full bundled SKILL.md for a name from list_skills. Works offline."""
        return run_guarded("get_skill", lambda: _guide(name))

    @mcp.tool()
    async def plan_page(
        brief: str, technology: str, sections: list[str] | None = None,
        exclude: list[str] | None = None, style: str | None = None,
        designTokens: list[str] | None = None,
    ) -> str:
        """Plan a page from a brief using real React, Tailwind CSS or Vanilla resources.

        Supply ordered roles in sections, or omit them to infer a layout. Use exclude
        for existing parts of your app. Pass variable names from extract_design_system
        in designTokens. Each matched source object can be sent to get_resource_file.
        """
        def run():
            from ..planning import plan
            names = _list(designTokens, 24, 82)
            if any(not re.fullmatch(r"--[a-zA-Z0-9_-]{1,80}", name) for name in names):
                raise DevSnipsError(INVALID_ARGUMENT, "designTokens must contain CSS variable names.")
            if sections == []:
                raise DevSnipsError(INVALID_ARGUMENT, "Specify at least one role or omit sections.")
            return plan(get_context(), _text(brief, 1200), _text(technology, 60),
                        _list(sections, 12, 60), _list(exclude, 12, 60),
                        _text(style, 60) if style is not None else None, names)
        return run_guarded("plan_page", run)

    @mcp.tool()
    async def extract_design_system(css: str) -> str:
        """Inspect up to 18,000 characters of local CSS for scoped tokens and repeated literals.

        Includes light/dark overrides, aliases and reuse suggestions. Send designTokens
        to plan_page. No project code is executed or sent over the network.
        """
        def run():
            from ..design import extract
            return extract(_text(css, 18000))
        return run_guarded("extract_design_system", run)

    @mcp.tool()
    async def review_ui(
        html: str | None = None, css: str | None = None,
        contrastPairs: list[dict[str, Any]] | None = None, measurements: list[dict[str, Any]] | None = None,
    ) -> str:
        """Check rendered HTML, CSS and browser measurements locally. Supply at least one.

        contrastPairs: target, foreground, background and optional fontSizePx, fontWeight.
        measurements: target, viewport, clientWidth, scrollWidth and optional intentional
        for scroll regions. Use 320, 375 and 768 px. Scripts are never run.
        """
        def run():
            from ..review import review
            return review(_text(html, 18000) if html is not None else None,
                          _text(css, 12000) if css is not None else None,
                          contrastPairs, measurements)
        return run_guarded("review_ui", run)
