"""Shared utilities for structure analysis."""

import re
from pathlib import Path

# Common directory patterns
SRC_PATTERNS = ("src", "lib", "source", "app", "packages")
TEST_PATTERNS = ("test", "tests", "__tests__", "spec", "specs", "e2e", "cypress")
DOCS_PATTERNS = ("doc", "docs", "documentation", "wiki")
CI_PATTERNS = (".github", ".gitlab-ci", "azure-pipelines", "jenkins", "circle", "travis")
CONFIG_PATTERNS = ("config", "configs", "configuration", ".config")
SCRIPT_PATTERNS = ("script", "scripts", "bin", "tools")

# File patterns
LICENSE_PATTERNS = ("license", "licence", "copying")
CONTRIB_PATTERNS = ("contributing", "contribute", "contrib")
ENV_EXAMPLE_PATTERNS = (".env.example", ".env.sample", "env.example", "env.sample")
LOCKFILE_PATTERNS = (
    "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "cargo.lock", "poetry.lock"
)
GITIGNORE = ".gitignore"
README_PATTERNS = ("readme", "readme.md", "readme.txt")

# Legacy/deprecated
LEGACY_PATTERNS = ("dist", "build", "out", "tmp", "temp", "vendor", "node_modules")
DEPRECATED_NAMING = ("old", "legacy", "deprecated", "backup", "bak")


def normalize_path(p: str) -> str:
    """Normalize path for comparison."""
    return p.replace("\\", "/").strip("/").lower()


def path_contains_any(path: str, patterns: tuple[str, ...]) -> bool:
    """Check if path contains any of the patterns."""
    norm = normalize_path(path)
    parts = norm.split("/")
    for part in parts:
        for pat in patterns:
            if pat in part or part == pat:
                return True
    return False


def path_matches_any(path: str, patterns: tuple[str, ...]) -> bool:
    """Check if path or filename matches any pattern."""
    norm = normalize_path(path)
    name = Path(path).name.lower()
    for pat in patterns:
        if pat in norm or pat == norm or pat in name:
            return True
    return False


def count_root_files(paths: list[str]) -> int:
    """Count files/dirs at repo root (depth 1)."""
    seen = set()
    for p in paths:
        norm = normalize_path(p)
        parts = norm.split("/")
        if len(parts) == 1:
            seen.add(parts[0])
        elif parts:
            seen.add(parts[0])
    return len(seen)


def get_top_level_dirs(paths: list[str]) -> set[str]:
    """Get top-level directory names."""
    top = set()
    for p in paths:
        norm = normalize_path(p)
        parts = norm.split("/")
        if len(parts) > 1:
            top.add(parts[0])
        elif parts:
            top.add(parts[0])
    return top


def detect_todo_fixme_count(paths: list[str], file_summaries: dict[str, str] | None) -> int:
    """Count TODO/FIXME if file summaries provided. Else return 0."""
    if not file_summaries:
        return 0
    count = 0
    for content in file_summaries.values():
        count += len(re.findall(r"\bTODO\b|\bFIXME\b|\bXXX\b", content, re.I))
    return count


def has_duplicate_config(paths: list[str]) -> bool:
    """Check for duplicated config patterns (e.g. multiple package.json in different dirs)."""
    config_files = ("package.json", "tsconfig.json", "pyproject.toml", "setup.py", "cargo.toml")
    found_in_dirs: dict[str, set[str]] = {}
    for p in paths:
        norm = normalize_path(p)
        name = Path(p).name.lower()
        if name in config_files:
            parent = str(Path(norm).parent) if "/" in norm else "."
            if name not in found_in_dirs:
                found_in_dirs[name] = set()
            found_in_dirs[name].add(parent)
    return any(len(dirs) > 2 for dirs in found_in_dirs.values())


def get_dir_depth_counts(paths: list[str]) -> dict[int, int]:
    """Count paths by depth. Depth 1 = root level."""
    counts: dict[int, int] = {}
    for p in paths:
        norm = normalize_path(p)
        depth = len([x for x in norm.split("/") if x])
        counts[depth] = counts.get(depth, 0) + 1
    return counts


def find_oversized_dirs(paths: list[str], threshold: int = 50) -> list[str]:
    """Find directories with suspiciously many direct children."""
    children: dict[str, int] = {}
    for p in paths:
        norm = normalize_path(p)
        parts = norm.split("/")
        if len(parts) >= 2:
            parent = "/".join(parts[:-1])
            children[parent] = children.get(parent, 0) + 1
    return [d for d, c in children.items() if c >= threshold]
