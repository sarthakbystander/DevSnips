"""Keep public skill guides and planning metadata available outside a checkout."""
import sys
from pathlib import Path
from shutil import copyfile

from setuptools import setup
from setuptools.command.build_py import build_py
from setuptools.command.sdist import sdist

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE / "src"))


def bundle(package):
    from devsnips_mcp.skills import SKILLS

    dest = package / "bundled"
    dest.mkdir(parents=True, exist_ok=True)
    # A wheel built from an sdist already has a snapshot in its source tree.
    snapshot = HERE / "src" / "devsnips_mcp" / "bundled"
    sources = {"snippets-index.json": ROOT / "snippets-index.json"}
    for skill in SKILLS:
        sources[skill.name + ".md"] = ROOT / "agents" / "skills" / skill.name / "SKILL.md"
    for name, original in sources.items():
        source = snapshot / name if snapshot.is_dir() else original
        if not source.is_file() or source.is_symlink():
            raise ValueError(f"Missing or invalid DevSnips package input: {source}")
        copyfile(source, dest / name)


class BuildPackage(build_py):
    def run(self):
        super().run()
        bundle(Path(self.build_lib) / "devsnips_mcp")


class SourceArchive(sdist):
    def make_release_tree(self, base_dir, files):
        super().make_release_tree(base_dir, files)
        bundle(Path(base_dir) / "src" / "devsnips_mcp")


setup(cmdclass={"build_py": BuildPackage, "sdist": SourceArchive})
