"""Page composition using the same ordered role patterns and ranking as the Worker."""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from .config import DEFAULT_BASE_URL, DEFAULT_REF
from .errors import REGISTRY_UNAVAILABLE, DevSnipsError
from .models import Registry, Variant, parse_registry
from .search.engine import TECH_ALIASES
from .search.tokenizer import tokenize
from .tools.context import AppContext

PACKAGE = Path(__file__).parent
_RULES = json.loads((PACKAGE / "page_patterns.json").read_text(encoding="utf-8"))
ROLES = {name: (re.compile(words), re.compile(path), action)
         for name, (words, path, action) in _RULES["roles"].items()}
PATTERNS = [(re.compile(pattern), slots) for pattern, slots in _RULES["patterns"]]
STYLE = re.compile(r"\b(minimal|bento|editorial|dark premium|dark|neo brutal\w*|vercel|glassmorphism|clean)\b")
OMIT = r"\b(?:no|without|skip|omit|exclude|remove|avoid|keep|preserve)"
PREFIX = r"(?:(?:the|our|my|a|an|current|existing|site)\s+)*"


def _registry(app: AppContext) -> tuple[Registry, dict[str, Any]]:
    try:
        return app.registry_with_provenance()
    except DevSnipsError as exc:
        settings = app.settings
        # Never replace a pinned ref, custom provider or malformed registry silently.
        if (exc.code != REGISTRY_UNAVAILABLE or settings.source != "auto"
                or settings.base_url != DEFAULT_BASE_URL or settings.ref != DEFAULT_REF
                or app.provider.describe().source != "github"):
            raise
        snapshot = PACKAGE / "bundled" / "snippets-index.json"
        if not snapshot.exists():
            raise
        registry = parse_registry(json.loads(snapshot.read_text(encoding="utf-8")))
        return registry, {
            "source": "snapshot", "origin": "devsnips-mcp", "stale": True,
            "schema_version": registry.schema_version, "last_updated": registry.last_updated,
            "variant_count": len(registry.by_id),
            "warnings": ["Offline planning snapshot. Source reads require a checkout, cache or connection."],
        }


def _lower(text: str) -> str:
    return re.sub("[-_]", " ", text.lower())


def _identify(text: str) -> str:
    value = _lower(text)
    return next((key for key, (pattern, _, _) in ROLES.items() if pattern.search(value)), value)


def _outline(text: str, sections: list[str], exclude: list[str]) -> tuple[list[str], list[str]]:
    omitted = dict.fromkeys(map(_identify, exclude))
    wants = set()
    for phrase in re.findall(OMIT + r"\s+([^.;\n]+)", text):
        for part in re.split(r"\s*(?:,|\band\b|\bor\b|&)\s*", phrase):
            subject = re.sub("^" + PREFIX, "", part)
            found = next((k for k, (words, _, _) in ROLES.items() if words.match(subject)), None)
            if not found:
                break
            omitted[found] = None
    for role, (pattern, _, _) in ROLES.items():
        match = pattern.search(text)
        if match:
            if re.search(r"(?:" + OMIT + r"|\bexisting)\s+" + PREFIX + "$", text[:match.start()]):
                omitted[role] = None
            else:
                wants.add(role)
    defaults = next((slots for pattern, slots in PATTERNS if pattern.search(text)),
                    [] if wants else ["navbar", "hero", "features", "cta", "footer"])
    ordered = (list(map(_identify, sections)) if sections else
               [role for role in ROLES if role in wants or role in defaults])
    return [role for role in dict.fromkeys(ordered) if role not in omitted], list(omitted)


def _choose(role: str, candidates: list[tuple[Variant, str, str]], preferred: set[str],
            keywords: set[str]) -> dict[str, Any]:
    spec = ROLES.get(role)
    ranked = []
    if spec:
        for item, path, file in candidates:
            if not spec[1].search(path):
                continue
            identity = set(tokenize(path))
            words = set(tokenize(" ".join((path, item.name, *item.tags, *item.styles))))
            matches = preferred & words
            hints = keywords & words
            specific = hints & identity - {role, "saas"}
            score = sum(12 if word in identity else 3 for word in matches) + 6 * len(specific) + len(hints)
            if "minimal" in preferred:
                if words & {"simple", "monochrome", "grid"} and not re.search("bento|mega-menu", path):
                    score += 4
                if identity & {"neo", "brutalist", "glassmorphism", "aurora", "mega"}:
                    score -= 12
            score += 3 if item.type == "section" else 0
            ranked.append((score, item, file, bool(matches)))
    if not spec or not ranked:
        return {"role": role, "status": "custom",
                "reason": "No matching resource in this stack." if spec else "Unrecognized section role.",
                "action": spec[2] if spec else "Use an existing project component or implement this section separately."}
    ranked.sort(key=lambda row: (-row[0], row[1].id))
    _, item, file, style_match = ranked[0]
    return {"role": role, "status": "matched", "name": item.name, "id": item.id,
            "install": item.install, "source": {"id": item.id, "file": file},
            "alternative": ranked[1][1].id if len(ranked) > 1 else None,
            "styleMatch": style_match, "action": spec[2]}


def plan(app: AppContext, brief: str, technology: str, sections: list[str], exclude: list[str],
         style: str | None, design_tokens: list[str]) -> dict[str, Any]:
    registry, provenance = _registry(app)
    alias = re.sub(r"[\s/-]", "", technology.lower())
    tech = next(iter(TECH_ALIASES.get(alias, (technology,))))
    choices = list(dict.fromkeys(f.tech for f in registry.families))
    if tech not in choices:
        return {"error": {"code": "unsupported_technology", "message": "Choose a supported stack.",
                          "choices": choices}}
    text = _lower(brief)
    match = STYLE.search(text)
    direction = _lower(style or (match[0] if match else "minimal"))
    preferred = set(tokenize(re.sub(r"neo brutal\w*", "neo", direction).replace("clean", "minimal")))
    keywords = set(tokenize(text)[:48])
    ordered, omitted = _outline(text, sections, exclude)
    candidates = []
    for variant in registry.by_id.values():
        if variant.tech != tech or not variant.installable or variant.type == "template":
            continue
        file = next((f for f in variant.files if f in ("code.tsx", "code.jsx", "code.html")), None)
        if file:
            candidates.append((variant, "/".join(variant.id.split("/")[2:]).lower(), file))
    result = [_choose(role, candidates, preferred, keywords) for role in ordered]
    return {
        "technology": tech, "style": direction, "omitted": omitted, "sections": result,
        "missing": [s["role"] for s in result if s["status"] == "custom"],
        "reuse": [f"var({name})" for name in dict.fromkeys(design_tokens)],
        "assembly": [
            "Read each matched source with get_resource_file using its source object. Keep existing routing and data.",
            "Compose sections in order. Resolve imports once and share state between related controls."
            if tech == "React" else
            "Merge section markup into one document. Deduplicate imports, IDs and script initializers.",
            "Use the project's spacing and theme variables throughout. Restyle sections where styleMatch is false.",
            "Check 320, 375 and 768 px, keyboard access and both themes. Pass rendered markup and measurements to review_ui.",
        ],
        "registry": provenance,
    }
