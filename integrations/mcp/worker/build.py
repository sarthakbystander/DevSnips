"""Compile the existing Python MCP catalog into a Worker index and private asset packs."""
from __future__ import annotations

import json
import shutil
import sys
from dataclasses import asdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ASSETS = HERE / "build" / "assets"
sys.path.insert(0, str(HERE.parent / "src"))

from devsnips_mcp.files.resolver import canonicalize_id, resolve_file
from devsnips_mcp.models import parse_registry
from devsnips_mcp.search.engine import TECH_ALIASES
from devsnips_mcp.search.scoring import WEIGHTS
from devsnips_mcp.search.tokenizer import STOPWORDS, tokenize
from devsnips_mcp.skills import SKILLS


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def read_text(root: Path, rel: str) -> str:
    path = (root / rel).resolve(strict=True)
    if not path.is_relative_to(root) or not path.is_file():
        raise ValueError(f"Source outside public directory: {rel}")
    return path.read_text(encoding="utf-8")


def main():
    registry = parse_registry(json.loads((ROOT / "snippets-index.json").read_text(encoding="utf-8")))
    if registry.warnings or len(registry.by_id) != registry.stats["totalVariants"]:
        raise ValueError(f"Cannot publish an inconsistent registry: {registry.warnings}")
    if ASSETS.exists():
        shutil.rmtree(ASSETS)
    ASSETS.mkdir(parents=True, exist_ok=True)
    families, items, postings = [], [], {}
    for family in registry.families:
        info = asdict(family)
        del info["variants"]
        families.append(info)
        for v in family.variants:
            if canonicalize_id(v.id) != v.id or v.id != v.path.rstrip("/"):
                raise ValueError(f"Non-canonical resource: {v.id}")
            files = {}
            for name in v.files:
                if resolve_file(v, name) != name:
                    raise ValueError(f"Non-canonical file: {name}")
                # Binary media stays in the manifest, never decoded as source.
                if Path(name).suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".woff", ".woff2"}:
                    continue
                files[name] = read_text(ROOT / "library", f"{v.id}/{name}")
            index = len(items)
            write_json(ASSETS / f"r{index}.json", {"id": v.id, "files": files})
            items.append({**asdict(v), "familyIndex": len(families) - 1})
            # Keep only each token's strongest field per resource. No corpus scan at request time.
            fields = {
                "id": v.id, "name": v.name, "family_name": family.name,
                "family_search_terms": " ".join(family.search_terms),
                "tags": " ".join(v.tags), "styles": " ".join(v.styles),
                "features": " ".join(v.features), "family_tags": " ".join(family.tags),
                "description": v.description, "tech": v.tech, "category_type": v.type,
            }
            best = {}
            for field, text in fields.items():
                for token in tokenize(text):
                    best[token] = max(best.get(token, 0), WEIGHTS[field])
            for token, weight in best.items():
                postings.setdefault(token, []).extend([index, weight])

    skills = [skill.to_payload() for skill in SKILLS]
    for index, skill in enumerate(skills):
        source = read_text(ROOT / "agents" / "skills", f"{skill['name']}/SKILL.md")
        write_json(ASSETS / f"s{index}.json", {"id": skill["name"], "content": source})
    write_json(HERE / "build" / "catalog.json", {
        "registry": {"source": "snapshot", "schema_version": registry.schema_version,
                     "last_updated": registry.last_updated, "variant_count": len(items)},
        "stats": registry.stats, "families": families, "items": items, "skills": skills,
        "postings": postings, "stopwords": sorted(STOPWORDS),
        "aliases": {alias: sorted(names) for alias, names in TECH_ALIASES.items()},
    })
    print(f"Indexed {len(items)} resources across {len(families)} families and {len(skills)} skills.")


if __name__ == "__main__":
    main()
