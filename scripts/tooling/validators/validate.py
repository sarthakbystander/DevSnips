#!/usr/bin/env python3
"""Validate the DevSnips repository after the three-type content migration.

All content is organized into three first-class content types:
  Components/  (reusable UI building blocks)
  Sections/    (larger reusable page sections)
  Templates/   (complete page-level designs)

Checks:
  1. Architecture: each tech only contains allowed content-type dirs
     (Tailwind/Vanilla/React: Components/Sections/Templates).
  2. No standalone Utilities/Resources/Snippets content dirs.
  3. Every component/section/template folder has a valid metadata.json.
  4. No orphaned metadata.json (metadata without its expected sibling files).
  5. No duplicate IDs within one technology + content type + subcategory
     (cross-technology id echoes are expected and reported as a NOTE).
  6. No duplicate variant paths in the index.
  7. Every index variant path exists on disk and has metadata.json.
  8. Every on-disk leaf is present in the index.
  9. No stale Sections/Utilities/Resources path references in the index.
 10. Every metadata.json carries a `type` (component/section/template)
     matching its content-type bucket.
 11. Tailwind component leaves require README.md in addition to code.html +
     preview.html + metadata.json.
 12. No inline `on*=` event handlers in Tailwind HTML markup (outside
     <script> blocks); wiring must use addEventListener.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]  # → repo root
INDEX = ROOT / "snippets-index.json"
REACT = "React"
TAILWIND = "Tailwind CSS"
VANILLA = "Vanilla HTML/CSS/JS"

# Technology name -> content-tree directory name.
TECH_DIRS = ((TAILWIND, "Tailwind"), (VANILLA, "Vanilla"), (REACT, "React"))

problems = []


def _read_meta(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception as e:
        return {"__error__": str(e)}


def _has_child_meta(folder):
    for c in folder.iterdir():
        if c.is_dir() and (c / "metadata.json").exists():
            return True
    return False


def is_leaf(folder, tech):
    if not (folder / "metadata.json").exists():
        return False
    if _has_child_meta(folder):
        return False
    if tech == TAILWIND:
        # Tailwind content folders ship code.html + preview.html (+ metadata).
        # Tailwind Templates are the exception: they have preview.html +
        # metadata.json (no code.html) and are indexed as single-variant
        # families (templates are handled outside this predicate). Either file
        # present makes a Components/Sections folder a content leaf, so a
        # variant missing exactly one of the pair is reported by the
        # required-file checks instead of being silently treated as a grouping
        # folder; folders with metadata.json but neither file (e.g. the
        # Buttons 3-level grouping folders) stay non-leaves.
        return (folder / "code.html").exists() or (folder / "preview.html").exists()
    if tech == REACT:
        # React components and sections ship code.tsx (+ code.jsx parity file
        # for components); React templates ship preview.html (full Vite/Next
        # projects). Any metadata.json-bearing folder without a child metadata
        # folder is a leaf.
        return (folder / "code.tsx").exists() or (folder / "preview.html").exists()
    return True


# Allowed top-level content-type directories per technology.
ALLOWED_DIRS = {
    "Tailwind": {"Components", "Sections", "Templates"},
    "Vanilla": {"Components", "Sections", "Templates"},
    "React": {"Components", "Sections", "Templates"},
}


def check_architecture():
    for tech_dir in ("Vanilla", "Tailwind", "React"):
        td = ROOT / "library" / tech_dir
        if not td.exists():
            continue
        allowed = ALLOWED_DIRS.get(tech_dir, {"Components", "Templates"})
        for child in td.iterdir():
            if child.is_dir() and child.name not in allowed:
                problems.append(
                    "Architecture: unexpected dir %s/%s/ (allowed: %s)"
                    % (tech_dir, child.name, ", ".join(sorted(allowed))))
    # React/Sections/ is a first-class content type (governed by
    # React/Sections/DESIGN_TOKENS.md); the dirs below remain forbidden in
    # every technology.
    for forbidden in ("Utilities", "Resources", "Snippets", "Pages", "Tools"):
        for tech_dir in ("Vanilla", "Tailwind", "React"):
            p = ROOT / "library" / tech_dir / forbidden
            if p.exists():
                problems.append("Architecture: forbidden standalone dir %s" % p)


def check_metadata_validity():
    # IDs are collected per technology. The metadata `id`/`slug` is a
    # descriptive field derived from the folder name (`<section>-<style>` for
    # Tailwind sections, `<family>-<direction>` for React sections), not the
    # canonical registry key — that key is the tech-first *path*, which is
    # checked separately and is globally unique. So React and Tailwind both
    # shipping a `team-minimal` section is expected, not a collision; only a
    # duplicate *within one technology* is a real ambiguity.
    all_ids = {}
    for tech, td in TECH_DIRS:
        # Every technology has three content-type buckets.
        buckets = ["Components", "Sections", "Templates"]
        for bucket in buckets:
            base = ROOT / "library" / td / bucket
            if not base.exists():
                continue
            for mf in base.rglob("metadata.json"):
                leaf = mf.parent
                meta = _read_meta(mf)
                if "__error__" in meta:
                    problems.append("Invalid JSON: %s" % mf)
                    continue
                # Tailwind leaves (components + sections) require code.html +
                # preview.html. Tailwind templates ship preview.html only.
                if tech == TAILWIND and bucket in ("Components", "Sections") \
                        and is_leaf(leaf, tech):
                    for need in ("code.html", "preview.html"):
                        if not (leaf / need).exists():
                            problems.append(
                                "Tailwind %s missing %s: %s" % (bucket.lower(), need, leaf))
                    # Tailwind Components additionally require a useful README.md.
                    if bucket == "Components" and not (leaf / "README.md").exists():
                        problems.append(
                            "Tailwind component missing README.md: %s" % leaf)
                    elif bucket == "Components":
                        readme = leaf / "README.md"
                        if readme.exists() and not readme.read_text(encoding="utf-8").strip():
                            problems.append(
                                "Tailwind component has empty README.md: %s" % leaf)
                # React leaves (components + sections) require code.tsx +
                # preview.html. React templates ship preview.html only.
                if tech == REACT and bucket in ("Components", "Sections") \
                        and is_leaf(leaf, tech):
                    for need in ("code.tsx", "preview.html"):
                        if not (leaf / need).exists():
                            problems.append(
                                "React %s missing %s: %s" % (bucket.lower(), need, leaf))
                # Every item must declare a content `type` matching the bucket
                # the file lives under.
                mtype = meta.get("type")
                if mtype not in ("component", "section", "template"):
                    problems.append(
                        "%s metadata missing/invalid `type`: %s" % (td, mf))
                elif mtype == "component" and bucket != "Components":
                    problems.append(
                        "%s type=component outside Components/: %s" % (td, mf))
                elif mtype == "section" and bucket != "Sections":
                    problems.append(
                        "%s type=section outside Sections/: %s" % (td, mf))
                elif mtype == "template" and bucket != "Templates":
                    problems.append(
                        "%s type=template outside Templates/: %s" % (td, mf))
                # Discovery quality: every leaf must carry a non-empty human
                # `description` and a non-empty `tags` list — they feed
                # search, the browse pages, and agent resource selection.
                # Grouping-folder metadata (family containers) is exempt.
                if is_leaf(leaf, tech):
                    desc = meta.get("description")
                    if not isinstance(desc, str) or not desc.strip():
                        problems.append(
                            "%s metadata missing/empty `description`: %s" % (td, mf))
                    tags = meta.get("tags")
                    if not isinstance(tags, list) or not any(
                            isinstance(t, str) and t.strip() for t in tags):
                        problems.append(
                            "%s metadata missing/empty `tags`: %s" % (td, mf))
                partnership = meta.get("partnership")
                if partnership is not None:
                    if not isinstance(partnership, dict):
                        problems.append(
                            "%s metadata `partnership` must be an object: %s" % (td, mf))
                    else:
                        allowed_p_keys = {"partner", "url", "type", "contract"}
                        for pk in partnership:
                            if pk not in allowed_p_keys:
                                problems.append(
                                    "%s metadata `partnership` unexpected key `%s`: %s"
                                    % (td, pk, mf))
                        partner_name = partnership.get("partner")
                        if not isinstance(partner_name, str) or not partner_name.strip():
                            problems.append(
                                "%s metadata `partnership.partner` must be a non-empty string: %s"
                                % (td, mf))
                        p_url = partnership.get("url")
                        if p_url is not None and (
                            not isinstance(p_url, str) or not re.match(r"^https?://.+", p_url)
                        ):
                            problems.append(
                                "%s metadata `partnership.url` must be an http(s) URL: %s"
                                % (td, mf))
                        p_type = partnership.get("type")
                        if p_type is not None and p_type not in (
                            "co-branded", "integration", "official"
                        ):
                            problems.append(
                                "%s metadata `partnership.type` must be co-branded, integration, or official: %s"
                                % (td, mf))
                mid = meta.get("id") or meta.get("slug")
                if mid:
                    sub = (meta.get("subcategory") or "").lower()
                    all_ids.setdefault(mid, []).append((str(mf), tech, bucket, sub))
    # An id is only a real ambiguity when two leaves under the SAME technology,
    # content type AND subcategory share it — the case a rename within one
    # collection does not disambiguate. Cross-tech echoes are an expected
    # convention (Tailwind/React section id parity), so they are NOTE-level.
    collisions, informational = classify_duplicate_ids(all_ids)
    for mid, entries in sorted(collisions.items()):
        problems.append(
            "Duplicate id within one technology/type: %s (%s)"
            % (mid, ", ".join(sorted(e[0] for e in entries))))
    if informational:
        print("NOTE: %d id(s) shared across technologies/types (path is the "
              "canonical registry key, so these are expected):" % len(informational))
        for mid in sorted(informational):
            print("    - %s (%d files)" % (mid, len(informational[mid])))


def classify_duplicate_ids(all_ids):
    """Split collected ids into true collisions and cross-tech informational echoes.

    `all_ids` maps an id to a list of `(metadata_path, tech, bucket, subcategory)`
    tuples. A collision is two leaves sharing an id under the same
    (tech, bucket, subcategory) — the registry key is the path, so echoes across
    technologies are expected id-parity rather than ambiguity.
    """
    dup_any = {mid: entries for mid, entries in all_ids.items() if len(entries) > 1}
    collisions = {
        mid: entries for mid, entries in dup_any.items()
        if len({(e[1], e[2], (e[3] or "").lower()) for e in entries}) == 1
    }
    informational = {m: e for m, e in dup_any.items() if m not in collisions}
    return collisions, informational


def check_index_vs_disk():
    idx = json.loads(INDEX.read_text(encoding="utf-8"))
    # Duplicate check on VARIANT paths only (a single-variant family's path
    # legitimately equals its variant path).
    variant_paths = []
    for fam in idx["families"]:
        for v in fam.get("variants", []):
            variant_paths.append(v["path"])
            vp = ROOT / "library" / v["path"].rstrip("/")
            if not (vp / "metadata.json").exists():
                problems.append("Index variant missing on disk: %s" % v["path"])
    dup = {p for p in variant_paths if variant_paths.count(p) > 1}
    for d in dup:
        problems.append("Duplicate index variant path: %s" % d)
    # Stale path check. `Tailwind/Sections/`, `Vanilla/Sections/` and
    # `React/Sections/` are first-class content types, so a /Sections/ segment
    # is valid there. It is only stale anywhere else (e.g. under the removed
    # Utilities/ and Resources/ collections).
    valid_sections = ("Tailwind/Sections/", "Vanilla/Sections/", "React/Sections/")
    for fam in idx["families"]:
        for token in ("/Utilities/", "/Resources/"):
            if token in fam["path"]:
                problems.append("Stale path in index family: %s" % fam["path"])
        if "/Sections/" in fam["path"] and not fam["path"].startswith(valid_sections):
            problems.append("Stale path in index family: %s" % fam["path"])
        for v in fam.get("variants", []):
            for token in ("/Utilities/", "/Resources/"):
                if token in v["path"]:
                    problems.append("Stale path in index variant: %s" % v["path"])
            if "/Sections/" in v["path"] and not v["path"].startswith(valid_sections):
                problems.append("Stale path in index variant: %s" % v["path"])
    indexed = {v["path"].rstrip("/") for fam in idx["families"]
               for v in fam.get("variants", [])}
    indexed_families = {fam["path"].rstrip("/") for fam in idx["families"]}
    for tech, td in TECH_DIRS:
        # Components AND sections are both leaf-bearing content trees.
        content_trees = [ROOT / "library" / td / "Components", ROOT / "library" / td / "Sections"]
        for comp in content_trees:
            if not comp.exists():
                continue
            for mf in comp.rglob("metadata.json"):
                leaf = mf.parent
                if is_leaf(leaf, tech):
                    rel = leaf.relative_to(ROOT).as_posix()
                    if rel.startswith("library/"):
                        rel = rel[len("library/"):]
                    if rel not in indexed:
                        problems.append("On-disk content leaf not indexed: %s" % rel)
        tmpl = ROOT / "library" / td / "Templates"
        if tmpl.exists():
            for top in tmpl.iterdir():
                if not top.is_dir():
                    continue
                rel = top.relative_to(ROOT).as_posix()
                if rel.startswith("library/"):
                    rel = rel[len("library/"):]
                # Indexed if it's a family path or any variant path starts with it.
                covered = (rel in indexed_families
                           or rel in indexed
                           or any(vp.startswith(rel + "/") for vp in indexed))
                if not covered:
                    problems.append("On-disk template not indexed: %s" % rel)


def check_template_agents():
    """Every template under `<Tech>/Templates/` must ship an AGENTS.md with
    template-specific instructions for AI coding agents."""
    for tech, td in TECH_DIRS:
        tmpl = ROOT / "library" / td / "Templates"
        if not tmpl.exists():
            continue
        for top in tmpl.iterdir():
            if not top.is_dir():
                continue
            agents = top / "AGENTS.md"
            if not agents.exists():
                problems.append(
                    "ERROR: Template %s is missing AGENTS.md"
                    % (top.relative_to(ROOT)))
            elif not agents.read_text(encoding="utf-8").strip():
                problems.append(
                    "ERROR: Template %s has an empty AGENTS.md"
                    % (top.relative_to(ROOT)))


# Inline event-handler attributes (onclick=, onsubmit=, ...) are not allowed in
# Tailwind markup: wiring must live in a scoped <script> with addEventListener.
# Script *content* is exempt, so code-playground demo strings stay valid.
INLINE_HANDLER_RE = re.compile(
    r"\bon(click|change|input|submit|select|reset|dblclick|contextmenu|keyup|"
    r"keydown|keypress|mouseenter|mouseleave|mouseover|mouseout|focus|blur|"
    r"load|unload|scroll|wheel|toggle|drag|dragstart|dragend|dragover|"
    r"dragenter|dragleave|drop|copy|cut|paste|animationstart|animationend|"
    r"animationiteration|transitionend|error|abort|play|pause|ended)\s*=",
    re.IGNORECASE,
)
SCRIPT_BLOCK_RE = re.compile(
    r"<script\b[^>]*>.*?</script\s*>|<!--.*?-->", re.S | re.IGNORECASE)


def check_inline_handlers():
    """No inline `on*=` event handlers in Tailwind HTML (outside <script>)."""
    for path in sorted((ROOT / "library" / "Tailwind").rglob("*.html")):
        html = SCRIPT_BLOCK_RE.sub("", path.read_text(encoding="utf-8"))
        for m in INLINE_HANDLER_RE.finditer(html):
            line = html[:m.start()].count("\n") + 1
            problems.append(
                "ERROR: Tailwind resource %s uses inline event handler "
                "`%s` at line %d (wire events via a scoped <script> and "
                "addEventListener instead)"
                % (path.relative_to(ROOT), m.group(0).rstrip("= "), line))
            break  # one report per file is enough


def main():
    check_architecture()
    check_metadata_validity()
    check_index_vs_disk()
    check_template_agents()
    check_inline_handlers()
    # Strict per-tech required-file-set checker. Previously a separate
    # `deep_check.py` run; its findings now merge into this single gate so a
    # contributor cannot pass `validate.py` while failing the stricter layer.
    _run_deep_check()
    # Craft & hygiene gates: fail on dangling `related` slugs; warn on missing
    # dark:/reduced-motion outside documented dark-first/custom-CSS allowances.
    _check_craft_quality()
    # Kits manifest, schema, resource-reference, and index freshness checks.
    _run_kits_check()
    # Quality-bar scan (Vanilla components). Non-fatal warnings are fine; only
    # required-check failures fail validation, so the bar is enforced in CI.
    qa_failures = _run_qa()
    if problems:
        print("VALIDATION FAILED - %d problem(s):" % len(problems))
        for p in problems:
            print("  x %s" % p)
        sys.exit(1)
    if qa_failures:
        sys.exit(1)
    print("VALIDATION PASSED - architecture, metadata, and index all consistent.")


def _run_deep_check():
    """Merge the per-tech required-file-set checks into this validator.

    `deep_check.py` lives beside this file; it is imported by path so the
    validator stays a standalone script (no package/__init__ required).
    """
    import importlib.util
    here = Path(__file__).resolve().parent
    deep = here / "deep_check.py"
    if not deep.exists():
        problems.append(
            "Required-file-set checker missing (expected %s)"
            % deep.relative_to(ROOT))
        return
    spec = importlib.util.spec_from_file_location("deep_check", deep)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    dc_problems, dc_warnings = module.collect()
    problems.extend(dc_problems)
    for w in dc_warnings:
        print("  deep-check warning: %s" % w)


def _check_craft_quality():
    """Enforce related-slug hygiene and surface dark-mode / motion-reduce coverage."""
    DARK_FIRST_ALLOWLIST = {
        "Tailwind/Components/Accordions/dark-accordion",
        "Tailwind/Components/Buttons/pixel-prompt-button",
        "Tailwind/Components/Input/otp-6-digit",
        "Tailwind/Components/Input/password-toggle",
        "Tailwind/Components/Input/search-with-autocomplete",
        "Tailwind/Components/Navigation/dock-navigation",
        "Tailwind/Components/Progress/usage-meter",
    }
    if not INDEX.exists():
        return
    idx = json.loads(INDEX.read_text(encoding="utf-8"))
    valid_keys = set()
    for fam in idx.get("families", []):
        fp = fam["path"].rstrip("/")
        valid_keys.add(fp)
        valid_keys.add(fp.split("/")[-1].lower())
        for v in fam.get("variants", []):
            vp = v["path"].rstrip("/")
            valid_keys.add(vp)
            valid_keys.add(vp.split("/")[-1].lower())

    tw_total = tw_dark = motion_warns = 0
    for fam in idx.get("families", []):
        for v in fam.get("variants", []):
            vp = v["path"].rstrip("/")
            leaf = ROOT / "library" / vp
            mf = leaf / "metadata.json"
            if mf.exists():
                meta = _read_meta(mf)
                for r in (meta.get("related") or []):
                    if isinstance(r, str):
                        rk = r.rstrip("/")
                        if rk not in valid_keys and rk.split("/")[-1].lower() not in valid_keys:
                            problems.append(
                                "Metadata dangling `related` slug '%s' in %s" % (r, vp))
            if fam.get("tech") == TAILWIND and fam.get("type") == "component":
                cf = leaf / "code.html"
                if cf.exists():
                    tw_total += 1
                    txt = cf.read_text(encoding="utf-8")
                    if "dark:" in txt:
                        tw_dark += 1
                    elif vp not in DARK_FIRST_ALLOWLIST:
                        print("  craft warning: missing `dark:` variant in %s" % vp)
                    anim = ("requestAnimationFrame" in txt) or ("animate-" in txt)
                    if anim and "prefers-reduced-motion" not in txt and "motion-reduce:" not in txt:
                        motion_warns += 1
                        print("  craft warning: animated Tailwind component missing reduced-motion guard: %s" % vp)
    print("  craft: related slugs OK | tailwind dark: %d/%d | motion-reduce warnings: %d" % (
        tw_dark, tw_total, motion_warns))


def _run_kits_check():
    """Merge kits/ validation into the primary validation gate."""
    import importlib.util
    kits_val = ROOT / "scripts" / "kits" / "validate_kits.py"
    if not kits_val.exists():
        problems.append(
            "Kits validator missing (expected %s)" % kits_val.relative_to(ROOT))
        return
    spec = importlib.util.spec_from_file_location("validate_kits", kits_val)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    k_problems, k_warnings = module.collect()
    problems.extend(k_problems)
    for w in k_warnings:
        print("  kits warning: %s" % w)


def _run_qa():
    """Run the Vanilla quality-bar scanner; return required-failure count.

    Only surfaces the summary line and any FAIL rows (warns are non-fatal and
    # not printed to keep validation output readable).
    """
    import subprocess
    qa = ROOT / "scripts" / "qa" / "resources" / "qa_vanilla.py"
    if not qa.exists():
        # The quality bar is a required gate: a missing scanner must never
        # silently pass validation.
        problems.append(
            "Vanilla quality-bar scanner missing (expected %s)"
            % qa.relative_to(ROOT))
        return 0
    r = subprocess.run(
        [sys.executable, str(qa), "--only-failures"],
        capture_output=True, text=True)
    out = (r.stdout + r.stderr).splitlines()
    for line in out:
        s = line.strip()
        if not s:
            continue
        if s.startswith("Vanilla quality-bar scan") or \
                s.startswith("scanned:") or s.startswith("failing") or \
                s.startswith("required"):
            print("  qa: " + s)
            continue
        if s.startswith("FAIL"):
            print("  qa: " + s)
    return 1 if r.returncode != 0 else 0


if __name__ == "__main__":
    main()
