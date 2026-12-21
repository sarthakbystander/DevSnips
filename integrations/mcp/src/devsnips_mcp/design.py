"""Parse CSS as data, preserving theme scopes. Never resolve imports or URLs."""
from __future__ import annotations

import re
from collections import Counter
from typing import Any

import tinycss2
from coloraide import Color

from .errors import DevSnipsError

GROUPS = {
    "radius": r"radius|rounded",
    "shadow": r"shadow|elevation",
    "typography": r"font|line-height|letter-spacing|tracking|leading|text-size|^--(ff|fs|fw|lh)(-|$)",
    "spacing": r"space|spacing|gap|padding|margin|inset|gutter",
    "motion": r"transition|animation|duration|easing",
    "color": r"color|background|surface|foreground|accent|primary|muted|border|fill|stroke",
}
INVALID_CSS = "No usable CSS declarations found. Include the selector and braces."


def _group(prop: str, value: str) -> str:
    try:
        Color(value)
        return "color"
    except ValueError:
        return next((name for name, pattern in GROUPS.items() if re.search(pattern, prop.lower())), "other")


def read_styles(css: str) -> tuple[list[tuple[str, list[tuple[str, str, int]]]], list[str]]:
    rules = []
    warnings: list[str] = []
    count = 0

    def visit(nodes, scope, depth):
        nonlocal count
        if depth > 12:
            raise DevSnipsError("css_limit", "Send up to 12 nesting levels per call.")
        declarations = []
        for node in nodes:
            if node.type == "declaration":
                count += 1
                if count > 400:
                    raise DevSnipsError("css_limit", "Send up to 400 declarations per call.")
                value = tinycss2.serialize(node.value).strip()
                if not value or len(value) > 240 or re.search(r"url\s*\(|https?:|data:|@import", value, re.IGNORECASE):
                    continue
                key = node.name if node.name.startswith("--") else node.lower_name
                declarations.append((key, value, node.source_line))
            elif node.type in ("qualified-rule", "at-rule") and node.content is not None:
                prefix = "@" + node.at_keyword + " " if node.type == "at-rule" else ""
                key = (prefix + tinycss2.serialize(node.prelude).strip()).strip()[:140]
                contents = tinycss2.parse_blocks_contents(node.content, skip_comments=True, skip_whitespace=True)
                visit(contents, [*scope, key], depth + 1)
            elif node.type == "error" and len(warnings) < 4:
                warnings.append(f"Skipped unsupported CSS on line {node.source_line}.")
        if declarations:
            rules.append((" > ".join(scope), declarations))

    try:
        visit(tinycss2.parse_stylesheet(css, skip_comments=True, skip_whitespace=True), [], 0)
    except (ValueError, RecursionError, TypeError) as exc:
        raise DevSnipsError("invalid_css", "Provide a smaller, complete CSS rule set.") from exc
    if not rules:
        raise DevSnipsError("invalid_css", INVALID_CSS)
    return rules, warnings


def extract(css: str) -> dict[str, Any]:
    rules, warnings = read_styles(css)
    definitions = []
    references: Counter[str] = Counter()
    literals: dict[tuple[str, str], dict[str, Any]] = {}
    names: dict[str, None] = {}
    for scope, declarations in rules:
        for prop, value, line in declarations:
            references.update(re.findall(r"var\(\s*(--[\w-]+)", value, re.ASCII))
            category = _group(prop, value)
            if prop.startswith("--"):
                definitions.append({"name": prop, "value": value, "category": category,
                                    "scope": scope, "line": line})
                names[prop] = None
            elif category != "other" and not re.search(r"var\(|^(inherit|initial|none|unset|auto|0)$", value, re.IGNORECASE):
                literal = literals.setdefault((category, value),
                                              {"category": category, "value": value, "count": 0, "examples": []})
                literal["count"] += 1
                if len(literal["examples"]) < 3:
                    literal["examples"].append({"property": prop, "scope": scope, "line": line})

    candidates = sorted(literals.values(), key=lambda entry: -entry["count"])
    recommendations = []
    serial: Counter[str] = Counter()
    for entry in candidates[:12]:
        if entry["count"] < 2:
            break
        group, value = entry["category"], entry["value"]
        match = next((d for d in definitions if d["category"] == group and d["value"] == value), None)
        if match:
            recommendations.append({**entry, "reuse": f"var({match['name']})", "verifyScope": match["scope"]})
        else:
            serial[group] += 1
            while f"--{group}-{serial[group]}" in names:
                serial[group] += 1
            declaration = f"--{group}-{serial[group]}: {value};"
            recommendations.append({**entry, "suggestedDeclaration": declaration})

    usable = [k for k in names if re.fullmatch(r"--[\w-]{1,80}", k, re.ASCII)]
    usable.sort(key=lambda name: -references[name])
    unresolved = [name for name in references if name not in names]
    return {
        "designTokens": usable[:24],
        "tokens": [{**d, "uses": references[str(d["name"])]} for d in definitions[:80]],
        "values": candidates[:24], "recommendations": recommendations,
        "unresolved": unresolved[:24],
        "counts": {"definitions": len(definitions), "distinctNames": len(names), "literals": len(candidates)},
        "truncated": len(definitions) > 80 or len(candidates) > 24 or len(usable) > 24 or len(unresolved) > 24,
        "warnings": warnings,
        "next": ("Pass designTokens to plan_page. Keep each definition in its original scope. "
                 "Verify repeated literals share a purpose before replacing them."),
    }
