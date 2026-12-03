#!/usr/bin/env python3
"""Build deterministic DevSnips kit archives and generate kits-index.json.

Usage:
  python scripts/kits/build_kits.py [--out-dir build/kits] [--index-only]
                                    [--write-index] [--with-sha256]
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KITS_DIR = ROOT / "kits"
LIBRARY_DIR = ROOT / "library"
SNIPPETS_INDEX = ROOT / "snippets-index.json"
KITS_INDEX = ROOT / "kits-index.json"

RELEASE_BASE_URL = "https://github.com/sarthakbystander/DevSnips/releases/download/kits"
FIXED_ZIP_TIME = (1980, 1, 1, 0, 0, 0)
EXCLUDED_NAMES = {"__pycache__", ".DS_Store", "Thumbs.db"}


def get_library_commit() -> str:
    """Return the current HEAD commit SHA, falling back to .git/HEAD if git fails."""
    try:
        res = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        sha = res.stdout.strip()
        if res.returncode == 0 and len(sha) >= 7:
            return sha
    except OSError:
        pass

    head_file = ROOT / ".git" / "HEAD"
    if head_file.exists():
        head = head_file.read_text(encoding="utf-8").strip()
        if head.startswith("ref: "):
            ref_path = ROOT / ".git" / head[5:].strip()
            if ref_path.exists():
                return ref_path.read_text(encoding="utf-8").strip()
        elif len(head) >= 7:
            return head
    return "unknown"


def load_kit_manifests() -> list[tuple[Path, dict]]:
    """Discover and load all kits/*/kit.json manifests sorted by slug."""
    manifests = []
    if not KITS_DIR.exists():
        return manifests
    for entry in sorted(KITS_DIR.iterdir(), key=lambda p: p.name):
        if not entry.is_dir() or entry.name.startswith((".", "_")):
            continue
        kit_json = entry / "kit.json"
        if kit_json.exists():
            data = json.loads(kit_json.read_text(encoding="utf-8"))
            manifests.append((entry, data))
    return manifests


def flatten_resources(kit: dict) -> list[str]:
    """Return ordered unique resource IDs across all groups of a kit."""
    out: list[str] = []
    seen: set[str] = set()
    for group in kit.get("groups", []):
        for res_id in group.get("resources", []):
            norm = res_id.rstrip("/")
            if norm not in seen:
                seen.add(norm)
                out.append(norm)
    return out


def build_kits_index_data(
    manifests: list[tuple[Path, dict]],
    library_commit: str,
    sha256_by_slug: dict[str, str] | None = None,
    include_library_commit: bool = False,
) -> dict:
    """Build the kits-index.json payload deterministically."""
    existing_sha: dict[str, str] = {}
    if KITS_INDEX.exists():
        try:
            old = json.loads(KITS_INDEX.read_text(encoding="utf-8"))
            for item in old.get("kits", []):
                if isinstance(item, dict) and item.get("slug") and item.get("sha256"):
                    existing_sha[item["slug"]] = item["sha256"]
        except Exception:
            pass

    updated_dates = [k.get("updated", "") for _, k in manifests if k.get("updated")]
    generated_at = f"{max(updated_dates)}T00:00:00Z" if updated_dates else "1980-01-01T00:00:00Z"

    kits_list = []
    for _, kit in manifests:
        slug = kit["slug"]
        resources = flatten_resources(kit)
        if sha256_by_slug and slug in sha256_by_slug:
            sha_val = sha256_by_slug[slug]
        else:
            sha_val = existing_sha.get(slug, "")

        entry = {
            "id": kit["id"],
            "slug": slug,
            "name": kit["name"],
            "version": kit["version"],
            "tier": kit["tier"],
            "technology": kit["technology"],
            "outcome": kit["outcome"],
            "groups": kit["groups"],
            "resources": resources,
            "install": f"npx devsnips add kit {slug}",
            "zip": f"{RELEASE_BASE_URL}/{slug}.zip",
            "sha256": sha_val,
        }
        if kit.get("partnership"):
            entry["partnership"] = kit["partnership"]
        kits_list.append(entry)

    # HEAD is self-referential: a commit cannot contain its own SHA, so the
    # committed index must stay deterministic from kits/ alone. Only the
    # release asset records the commit the archives were built from.
    index: dict = {
        "version": 1,
        "generatedAt": generated_at,
    }
    if include_library_commit:
        index["libraryCommit"] = library_commit
    index["kits"] = kits_list
    return index


def _should_skip(path: Path) -> bool:
    return any(part in EXCLUDED_NAMES for part in path.parts)


def _iter_files_sorted(base_dir: Path) -> list[Path]:
    files = [p for p in base_dir.rglob("*") if p.is_file() and not _should_skip(p)]
    files.sort(key=lambda p: p.relative_to(base_dir).as_posix())
    return files


def _generate_install_md(kit: dict) -> str:
    slug = kit["slug"]
    lines = [
        f"# Installing {kit['name']}",
        "",
        f"Kit ID: `{kit['id']}` (v{kit['version']})",
        "",
        "## Install the entire kit via CLI",
        "",
        "```bash",
        f"npx devsnips add kit {slug}",
        "```",
        "",
        "## Or install individual resources",
        "",
    ]
    for group in kit.get("groups", []):
        lines.append(f"### {group['name']}")
        if group.get("description"):
            lines.append("")
            lines.append(group["description"])
        lines.append("")
        lines.append("```bash")
        for res_id in group.get("resources", []):
            lines.append(f"npx devsnips add {res_id.rstrip('/')}")
        lines.append("```")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def collect_kit_archive_entries(
    kit_dir: Path, kit: dict, library_commit: str
) -> list[tuple[str, bytes]]:
    """Collect deterministic (archive_rel_path, bytes) entries for one kit."""
    entries: dict[str, bytes] = {}

    for doc_name in ("kit.json", "README.md", "AGENTS.md"):
        doc_path = kit_dir / doc_name
        if doc_path.exists():
            entries[doc_name] = doc_path.read_bytes()

    entries["INSTALL.md"] = _generate_install_md(kit).encode("utf-8")

    resources = flatten_resources(kit)
    for res_id in resources:
        res_dir = LIBRARY_DIR / res_id
        if not res_dir.is_dir():
            raise FileNotFoundError(f"Resource directory missing: {res_dir}")
        for file_path in _iter_files_sorted(res_dir):
            rel = file_path.relative_to(res_dir).as_posix()
            entries[f"resources/{res_id}/{rel}"] = file_path.read_bytes()

    extras_dir = kit_dir / "extras"
    for extra_name in kit.get("extras", []):
        extra_path = extras_dir / extra_name
        if extra_path.is_file():
            entries[f"extras/{extra_name}"] = extra_path.read_bytes()
        elif extra_path.is_dir():
            for file_path in _iter_files_sorted(extra_path):
                rel = file_path.relative_to(extra_path).as_posix()
                entries[f"extras/{extra_name}/{rel}"] = file_path.read_bytes()

    file_hashes = {
        path: hashlib.sha256(data).hexdigest()
        for path, data in sorted(entries.items(), key=lambda kv: kv[0])
    }
    manifest = {
        "kitId": kit["id"],
        "slug": kit["slug"],
        "version": kit["version"],
        "libraryCommit": library_commit,
        "resources": resources,
        "files": file_hashes,
    }
    entries["manifest.json"] = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")

    return sorted(entries.items(), key=lambda kv: kv[0])


def write_deterministic_zip(out_path: Path, archive_items: list[tuple[str, bytes]]) -> str:
    """Write a deterministic zip file and return its SHA-256 hex digest."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for arcname, data in sorted(archive_items, key=lambda kv: kv[0]):
            info = zipfile.ZipInfo(filename=arcname, date_time=FIXED_ZIP_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            zf.writestr(info, data)
    raw = buf.getvalue()
    out_path.write_bytes(raw)
    return hashlib.sha256(raw).hexdigest()


def build_all(out_dir: Path, index_only: bool, write_index: bool, with_sha256: bool) -> int:
    manifests = load_kit_manifests()
    if not manifests:
        print("No kits found under kits/", file=sys.stderr)
        return 1

    library_commit = get_library_commit()
    sha256_by_slug: dict[str, str] = {}
    all_kits_entries: list[tuple[str, bytes]] = []

    if not index_only:
        sums_lines: list[str] = []
        for kit_dir, kit in manifests:
            slug = kit["slug"]
            root_folder = f"{slug}-v{kit['version']}"
            rel_entries = collect_kit_archive_entries(kit_dir, kit, library_commit)
            prefixed = [(f"{root_folder}/{rel}", data) for rel, data in rel_entries]
            all_kits_entries.extend(prefixed)

            zip_path = out_dir / f"{slug}.zip"
            digest = write_deterministic_zip(zip_path, prefixed)
            sha256_by_slug[slug] = digest
            sums_lines.append(f"{digest}  {slug}.zip")
            print(f"{slug}.zip  sha256={digest}")

        all_zip_path = out_dir / "all-kits.zip"
        all_digest = write_deterministic_zip(all_zip_path, all_kits_entries)
        sums_lines.append(f"{all_digest}  all-kits.zip")
        print(f"all-kits.zip  sha256={all_digest}")

        sums_path = out_dir / "SHA256SUMS.txt"
        sums_path.write_text("\n".join(sums_lines) + "\n", encoding="utf-8")

    if write_index or index_only:
        index_data = build_kits_index_data(
            manifests,
            library_commit,
            sha256_by_slug if with_sha256 else None,
            include_library_commit=with_sha256,
        )
        KITS_INDEX.write_text(json.dumps(index_data, indent=2) + "\n", encoding="utf-8")
        print(f"Wrote {KITS_INDEX.relative_to(ROOT).as_posix()}")

    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Build DevSnips kit archives and kits-index.json.")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=ROOT / "build" / "kits",
        help="Output directory for generated .zip artifacts (default: build/kits).",
    )
    parser.add_argument(
        "--index-only",
        action="store_true",
        help="Only regenerate kits-index.json without building .zip archives.",
    )
    parser.add_argument(
        "--write-index",
        action="store_true",
        help="Also write kits-index.json when building .zip archives.",
    )
    parser.add_argument(
        "--with-sha256",
        action="store_true",
        help="Populate sha256 digests in kits-index.json from the built zips.",
    )
    args = parser.parse_args()
    out_dir = args.out_dir if args.out_dir.is_absolute() else (ROOT / args.out_dir)
    return build_all(out_dir, args.index_only, args.write_index, args.with_sha256)


if __name__ == "__main__":
    sys.exit(main())
