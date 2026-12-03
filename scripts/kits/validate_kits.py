#!/usr/bin/env python3
"""Validate kits/, kits/_schema.json, kits-index.json, and zip tracking rules.

Designed to run standalone (`python scripts/kits/validate_kits.py`) or be
imported by `scripts/tooling/validators/validate.py` via `collect()`.
"""
from __future__ import annotations

import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KITS_DIR = ROOT / "kits"
SCHEMA_PATH = KITS_DIR / "_schema.json"
KITS_INDEX = ROOT / "kits-index.json"
SNIPPETS_INDEX = ROOT / "snippets-index.json"
LIBRARY_DIR = ROOT / "library"

TECH_PREFIX_MAP = {
    "react": "React/",
    "tailwind": "Tailwind/",
    "vanilla": "Vanilla/",
}


def _load_build_kits():
    build_path = Path(__file__).resolve().parent / "build_kits.py"
    spec = importlib.util.spec_from_file_location("build_kits", build_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _load_snippet_paths(problems: list[str]) -> set[str]:
    if not SNIPPETS_INDEX.exists():
        problems.append("kits: snippets-index.json missing at repo root")
        return set()
    try:
        data = json.loads(SNIPPETS_INDEX.read_text(encoding="utf-8"))
    except Exception as exc:
        problems.append(f"kits: failed to parse snippets-index.json: {exc}")
        return set()

    paths: set[str] = set()
    for fam in data.get("families", []):
        for var in fam.get("variants", []):
            p = var.get("path", "").rstrip("/")
            if p:
                paths.add(p)
    return paths


def _validate_against_schema(
    kit: dict, schema: dict, kit_file: str, kit_id: str, problems: list[str]
) -> None:
    """Validate a kit manifest against kits/_schema.json using Python stdlib."""
    if not isinstance(kit, dict):
        problems.append(f"{kit_file} ({kit_id}): root must be a JSON object")
        return

    props = schema.get("properties", {})
    required = schema.get("required", [])
    for req in required:
        if req not in kit:
            problems.append(f"{kit_file} ({kit_id}): missing required field '{req}'")

    if schema.get("additionalProperties") is False:
        for key in kit:
            if key not in props:
                problems.append(f"{kit_file} ({kit_id}): unexpected field '{key}'")

    for field, val in kit.items():
        if field not in props:
            continue
        spec = props[field]
        expected_type = spec.get("type")
        if expected_type == "string":
            if not isinstance(val, str):
                problems.append(f"{kit_file} ({kit_id}): '{field}' must be a string")
                continue
            if "minLength" in spec and len(val) < spec["minLength"]:
                problems.append(f"{kit_file} ({kit_id}): '{field}' must not be empty")
            if "pattern" in spec and not re.match(spec["pattern"], val):
                problems.append(
                    f"{kit_file} ({kit_id}): '{field}' value {val!r} does not match pattern"
                )
            if "const" in spec and val != spec["const"]:
                problems.append(
                    f"{kit_file} ({kit_id}): '{field}' must be {spec['const']!r} (got {val!r})"
                )
            if "enum" in spec and val not in spec["enum"]:
                problems.append(
                    f"{kit_file} ({kit_id}): '{field}' must be one of {spec['enum']} (got {val!r})"
                )
        elif expected_type == "object":
            if not isinstance(val, dict):
                problems.append(f"{kit_file} ({kit_id}): '{field}' must be an object")
                continue
            o_props = spec.get("properties", {})
            for req in spec.get("required", []):
                if req not in val:
                    problems.append(f"{kit_file} ({kit_id}): '{field}' missing '{req}'")
            if spec.get("additionalProperties") is False:
                for ok in val:
                    if ok not in o_props:
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}' unexpected field '{ok}'"
                        )
            for ok, ov in val.items():
                if ok not in o_props:
                    continue
                ospec = o_props[ok]
                if ospec.get("type") == "string":
                    if not isinstance(ov, str):
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}.{ok}' must be a string"
                        )
                        continue
                    if "minLength" in ospec and len(ov) < ospec["minLength"]:
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}.{ok}' must not be empty"
                        )
                    if "pattern" in ospec and not re.match(ospec["pattern"], ov):
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}.{ok}' value {ov!r} invalid"
                        )
                    if "enum" in ospec and ov not in ospec["enum"]:
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}.{ok}' must be one of {ospec['enum']}"
                        )
        elif expected_type == "array":
            if not isinstance(val, list):
                problems.append(f"{kit_file} ({kit_id}): '{field}' must be an array")
                continue
            if "minItems" in spec and len(val) < spec["minItems"]:
                problems.append(
                    f"{kit_file} ({kit_id}): '{field}' must have at least {spec['minItems']} item(s)"
                )
            item_spec = spec.get("items", {})
            if item_spec.get("type") == "string":
                for idx, item in enumerate(val):
                    if not isinstance(item, str):
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}[{idx}]' must be a string"
                        )
                        continue
                    if "minLength" in item_spec and len(item) < item_spec["minLength"]:
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}[{idx}]' must not be empty"
                        )
                    if "pattern" in item_spec and not re.match(item_spec["pattern"], item):
                        problems.append(
                            f"{kit_file} ({kit_id}): '{field}[{idx}]' value {item!r} invalid"
                        )
            elif item_spec.get("type") == "object":
                g_props = item_spec.get("properties", {})
                g_req = item_spec.get("required", [])
                for idx, grp in enumerate(val):
                    if not isinstance(grp, dict):
                        problems.append(
                            f"{kit_file} ({kit_id}): 'groups[{idx}]' must be an object"
                        )
                        continue
                    for req in g_req:
                        if req not in grp:
                            problems.append(
                                f"{kit_file} ({kit_id}): 'groups[{idx}]' missing '{req}'"
                            )
                    if item_spec.get("additionalProperties") is False:
                        for gk in grp:
                            if gk not in g_props:
                                problems.append(
                                    f"{kit_file} ({kit_id}): 'groups[{idx}]' unexpected field '{gk}'"
                                )
                    res = grp.get("resources")
                    if res is not None:
                        if not isinstance(res, list) or len(res) < 1:
                            problems.append(
                                f"{kit_file} ({kit_id}): 'groups[{idx}].resources' must be a non-empty array"
                            )
                        else:
                            pat = g_props["resources"]["items"]["pattern"]
                            for r_idx, r_val in enumerate(res):
                                if not isinstance(r_val, str) or not re.match(pat, r_val):
                                    problems.append(
                                        f"{kit_file} ({kit_id}): 'groups[{idx}].resources[{r_idx}]' "
                                        f"invalid id {r_val!r}"
                                    )


def collect() -> tuple[list[str], list[str]]:
    """Run all kit checks and return (problems, warnings)."""
    problems: list[str] = []
    warnings: list[str] = []

    if not KITS_DIR.exists():
        problems.append("kits/: directory missing at repository root")
        return problems, warnings

    if not SCHEMA_PATH.exists():
        problems.append("kits/_schema.json: schema file missing")
        return problems, warnings

    try:
        schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    except Exception as exc:
        problems.append(f"kits/_schema.json: invalid JSON ({exc})")
        return problems, warnings

    snippet_paths = _load_snippet_paths(problems)

    seen_ids: dict[str, str] = {}
    seen_slugs: dict[str, str] = {}
    manifests: list[tuple[Path, dict]] = []

    for entry in sorted(KITS_DIR.iterdir(), key=lambda p: p.name):
        if not entry.is_dir() or entry.name.startswith((".", "_")):
            continue
        kit_json = entry / "kit.json"
        rel_kit = kit_json.relative_to(ROOT).as_posix()

        if not kit_json.exists():
            problems.append(f"{rel_kit} ({entry.name}): missing kit.json")
            continue

        try:
            kit = json.loads(kit_json.read_text(encoding="utf-8"))
        except Exception as exc:
            problems.append(f"{rel_kit} ({entry.name}): invalid JSON ({exc})")
            continue

        kit_id = str(kit.get("id", entry.name)) if isinstance(kit, dict) else entry.name
        _validate_against_schema(kit, schema, rel_kit, kit_id, problems)

        if not isinstance(kit, dict):
            continue

        slug = kit.get("slug")
        if isinstance(slug, str):
            if slug != entry.name:
                problems.append(
                    f"{rel_kit} ({kit_id}): slug {slug!r} does not match directory '{entry.name}'"
                )
            if slug in seen_slugs:
                problems.append(
                    f"{rel_kit} ({kit_id}): duplicate slug {slug!r} (already in {seen_slugs[slug]})"
                )
            else:
                seen_slugs[slug] = rel_kit

        if isinstance(kit.get("id"), str):
            if kit["id"] in seen_ids:
                problems.append(
                    f"{rel_kit} ({kit_id}): duplicate id {kit['id']!r} "
                    f"(already in {seen_ids[kit['id']]})"
                )
            else:
                seen_ids[kit["id"]] = rel_kit

        tech = kit.get("technology")
        expected_prefix = TECH_PREFIX_MAP.get(tech, "")
        seen_resources: set[str] = set()
        for grp in kit.get("groups", []):
            if not isinstance(grp, dict):
                continue
            for res_id in grp.get("resources", []):
                if not isinstance(res_id, str):
                    continue
                norm = res_id.rstrip("/")
                if norm in seen_resources:
                    problems.append(
                        f"{rel_kit} ({kit_id}): duplicate resource id '{norm}' within kit"
                    )
                seen_resources.add(norm)
                if expected_prefix and not norm.startswith(expected_prefix):
                    problems.append(
                        f"{rel_kit} ({kit_id}): resource '{norm}' does not match "
                        f"technology '{tech}' (expected prefix '{expected_prefix}')"
                    )
                if snippet_paths and norm not in snippet_paths:
                    problems.append(
                        f"{rel_kit} ({kit_id}): resource '{norm}' not found in snippets-index.json"
                    )
                if not (LIBRARY_DIR / norm).is_dir():
                    problems.append(
                        f"{rel_kit} ({kit_id}): resource directory 'library/{norm}' missing on disk"
                    )

        for extra_name in kit.get("extras", []) or []:
            extra_path = entry / "extras" / extra_name
            if not extra_path.exists():
                problems.append(
                    f"{rel_kit} ({kit_id}): declared extra '{extra_name}' missing at "
                    f"{extra_path.relative_to(ROOT).as_posix()}"
                )

        for doc_name in ("README.md", "AGENTS.md"):
            doc_path = entry / doc_name
            if not doc_path.exists() or not doc_path.read_text(encoding="utf-8").strip():
                problems.append(
                    f"{doc_path.relative_to(ROOT).as_posix()} ({kit_id}): missing or empty {doc_name}"
                )

        manifests.append((entry, kit))

    # Check kits-index.json freshness
    if not KITS_INDEX.exists():
        problems.append("kits-index.json: file missing (run python scripts/kits/build_kits.py --index-only)")
    else:
        try:
            current_index = json.loads(KITS_INDEX.read_text(encoding="utf-8"))
        except Exception as exc:
            problems.append(f"kits-index.json: invalid JSON ({exc})")
            current_index = None

        if current_index is not None and not problems:
            builder = _load_build_kits()
            expected_index = builder.build_kits_index_data(
                manifests, builder.get_library_commit()
            )
            if current_index != expected_index:
                problems.append(
                    "kits-index.json: stale or out of sync with kits/ "
                    "(run python scripts/kits/build_kits.py --index-only)"
                )

    # Check no .zip files are tracked by git
    try:
        res = subprocess.run(
            ["git", "ls-files", "*.zip"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode == 0:
            tracked_zips = [line.strip() for line in res.stdout.splitlines() if line.strip()]
            if tracked_zips:
                problems.append(
                    "git: tracked .zip files are forbidden: " + ", ".join(tracked_zips)
                )
        else:
            warnings.append("git ls-files '*.zip' could not be run (git exited non-zero)")
    except OSError:
        warnings.append("git ls-files '*.zip' could not be run (git unavailable)")

    return problems, warnings


def main() -> int:
    problems, warnings = collect()
    for w in warnings:
        print(f"  kits warning: {w}")
    if problems:
        print(f"KITS VALIDATION FAILED - {len(problems)} problem(s):")
        for p in problems:
            print(f"  x {p}")
        return 1
    print("KITS VALIDATION PASSED - kits/, schema, and kits-index.json all consistent.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
