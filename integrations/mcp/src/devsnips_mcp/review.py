"""Static UI review plus measured contrast and horizontal overflow."""
from __future__ import annotations

import math
import re
from typing import Any

from coloraide import Color

from .design import read_styles
from .errors import INVALID_ARGUMENT, DevSnipsError
from .markup import Fragment

Record = dict[str, Any]


def _records(values: list[Record] | None, *, colors: bool) -> list[Record]:
    if values is None:
        return []
    limit = 16 if colors else 24
    if not isinstance(values, list) or len(values) > limit:
        raise DevSnipsError(INVALID_ARGUMENT, f"Expected up to {limit} measurements.")
    strings = {"target", "foreground", "background"} if colors else {"target"}
    numbers = {"fontSizePx", "fontWeight"} if colors else {"viewport", "clientWidth", "scrollWidth"}
    allowed = strings | numbers if colors else strings | numbers | {"intentional"}
    for row in values:
        if not isinstance(row, dict) or row.keys() - allowed:
            raise DevSnipsError(INVALID_ARGUMENT, "Unexpected measurement fields.")
        for key in strings:
            if not isinstance(row.get(key), str) or not 1 <= len(row[key].strip()) <= 100:
                raise DevSnipsError(INVALID_ARGUMENT, f"Provide a short, non-empty {key}.")
        for key in numbers:
            if colors and key not in row:
                continue
            value = row.get(key)
            maximum = 1000 if key == "fontWeight" else 1_000_000
            if (not isinstance(value, (float, int)) or isinstance(value, bool) or not 0 <= value <= maximum or
                    (key in {"viewport", "clientWidth", "fontWeight"} and value == 0)):
                raise DevSnipsError(INVALID_ARGUMENT, f"Invalid {key}.")
        if not isinstance(row.get("intentional", False), bool):
            raise DevSnipsError(INVALID_ARGUMENT, "intentional must be a boolean.")
    return values


def _solid(value: str) -> Color | None:
    try:
        c = Color(value.strip()).convert("srgb")
        if c.alpha() != 1 or not all(math.isfinite(n) for n in c.coords()):
            return None
        return Color(c.clip().to_string(hex=True))
    except (ValueError, ArithmeticError):
        return None


def _repair(fg: Color, bg: Color, threshold: float) -> str:
    dark, light = bg.contrast("black") >= threshold, bg.contrast("white") >= threshold
    end = 0 if dark and (not light or fg.contrast("white") > bg.contrast("white")) else 1

    def tone(t: float) -> str:
        return Color("srgb", [n + (end - n) * t for n in fg.coords()]).to_string(hex=True)

    lo, hi = 0.0, 1.0
    for _ in range(10):
        mid = (lo + hi) / 2
        if bg.contrast(tone(mid)) >= threshold:
            hi = mid
        else:
            lo = mid
    return tone(hi)


def _compare(pair: Record, location: Record, contrast: list[Record], issues: list[Record],
             warnings: list[str]) -> None:
    fg, bg = _solid(pair["foreground"]), _solid(pair["background"])
    if fg is None or bg is None:
        warnings.append(f"Skipped {location['target']}. Supply the effective opaque colors after compositing.")
        return
    size = pair.get("fontSizePx", 0)
    required = 3 if size >= 24 or (size >= 56 / 3 and pair.get("fontWeight", 0) >= 700) else 4.5
    ratio = fg.contrast(bg)
    record = {**location, "ratio": round(ratio, 3), "required": required, "pass": ratio >= required}
    if ratio < required:
        replacement = _repair(fg, bg, required)
        record["suggestedForeground"] = replacement
        issues.append({**location, "code": "text-contrast",
                       "severity": "error" if location["source"] == "measurement" else "review",
                       "evidence": f"{ratio:.3f}:1 against a {required}:1 text target.",
                       "fix": f"Try {replacement} for text. Verify the rendered background, size and both themes."})
    contrast.append(record)


def _css(css: str, contrast: list[Record], issues: list[Record], warnings: list[str]) -> None:
    rules, notes = read_styles(css)
    warnings.extend(notes)
    for scope, declarations in rules:
        props = {key: value for key, value, line in declarations}
        lines = {key: line for key, value, line in declarations}
        key = "min-width" if "min-width" in props else "width"
        width = props.get(key, "")
        if (re.fullmatch(r"\d+(\.\d+)?px", width) and float(width[:-2]) > 320
                and (key == "min-width" or "max-width" not in props)):
            issues.append({"source": "css", "target": scope, "line": lines[key],
                           "code": "fixed-width", "severity": "review", "evidence": f"{key} is {width}.",
                           "fix": "Check at 320 px. Use fluid sizing or isolate deliberate scrolling."})
        if props.get("outline") in {"none", "0", "0px"}:
            issues.append({"source": "css", "target": scope, "line": lines["outline"],
                           "code": "focus-visible", "severity": "review",
                           "evidence": "The native focus outline is suppressed.",
                           "fix": "Verify a visible keyboard focus style in both themes."})
        bg = props.get("background-color", props.get("background"))
        if bg and "color" in props and len(contrast) < 24:
            size, weight = props.get("font-size", ""), props.get("font-weight", "")
            pair = {"foreground": props["color"], "background": bg,
                    "fontSizePx": float(size[:-2]) if re.fullmatch(r"\d*\.?\d+px", size) else 0,
                    "fontWeight": 700 if weight == "bold" else int(weight) if weight.isdecimal() else 0}
            _compare(pair, {"source": "css", "target": scope, "line": lines["color"]},
                     contrast, issues, warnings)


def review(html: str | None, css: str | None, contrast_pairs: list[Record] | None,
           measurements: list[Record] | None) -> Record:
    pairs = _records(contrast_pairs, colors=True)
    boxes = _records(measurements, colors=False)
    if not (html or css or pairs or boxes):
        raise DevSnipsError("missing_evidence", "Provide rendered HTML, CSS, color pairs or viewport data.")
    issues: list[Record] = []
    warnings: list[str] = []
    contrast: list[Record] = []
    elements = Fragment().audit(html, issues, warnings) if html else 0
    for pair in pairs:
        _compare(pair, {"source": "measurement", "target": pair["target"]}, contrast, issues, warnings)
    if css:
        _css(css, contrast, issues, warnings)
    for box in boxes:
        excess = box["scrollWidth"] - box["clientWidth"]
        if not box.get("intentional") and excess > 1:
            issues.append({"source": "measurement", "target": box["target"], "viewport": box["viewport"],
                           "severity": "error", "code": "horizontal-overflow",
                           "evidence": f"{excess} px of overflow at {box['viewport']} px.",
                           "fix": "Inspect the deepest overflowing child, flex minimums, grid tracks and labels."})
    widths = list(dict.fromkeys(box["viewport"] for box in boxes))
    errors = sum(issue["severity"] == "error" for issue in issues)
    guides = {"text-contrast": "theme-pairs", "fixed-width": "fix-overflow",
              "horizontal-overflow": "fix-overflow", "heading-order": "type-hierarchy"}
    skills = ["devsnips-audit"] + [guides[i["code"]] for i in issues if i["code"] in guides]
    return {
        "summary": {"errors": errors, "review": len(issues) - errors, "elements": elements,
                    "widths": widths, "contrastPairs": len(contrast)},
        "findings": sorted(issues, key=lambda i: i["severity"] != "error")[:30],
        "truncated": len(issues) > 30, "contrast": contrast, "warnings": warnings[:8],
        "unmeasuredWidths": [w for w in (320, 375, 768) if w not in widths],
        "scope": ("Static fragment checks and supplied measurements only. CSS pairs assume normal text "
                  "unless size is explicit. Verify computed styles, keyboard interaction, dynamic states "
                  "and screen reader names in a browser."),
        "skills": list(dict.fromkeys(skills)),
    }
