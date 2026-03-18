"""Generate findings from structure analysis."""

import uuid

from src.structure.models import StructureFinding
from src.structure.utils import (
    SRC_PATTERNS,
    TEST_PATTERNS,
    DOCS_PATTERNS,
    CI_PATTERNS,
    CONTRIB_PATTERNS,
    ENV_EXAMPLE_PATTERNS,
    LICENSE_PATTERNS,
    path_contains_any,
    path_matches_any,
    count_root_files,
    find_oversized_dirs,
    has_duplicate_config,
)


def _make_id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


def generate_findings(
    paths: list[str],
    structure_score: int,
    test_score: int,
    config_score: int,
    tech_debt_score: int,
) -> list[StructureFinding]:
    """Generate findings based on structure analysis."""
    findings: list[StructureFinding] = []
    paths_lower = [p.lower() for p in paths]
    paths_str = " ".join(paths_lower)

    if not path_contains_any(paths_str, SRC_PATTERNS):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="warning",
                title="No source directory",
                description="No src, lib, or app directory detected.",
                recommendation="Organize source code in a dedicated directory (e.g. src/).",
                evidence="No path matching src, lib, source, app, packages.",
            )
        )

    if not path_contains_any(paths_str, TEST_PATTERNS):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="critical",
                title="No tests directory",
                description="No test directory or test files detected.",
                recommendation="Add a tests/ or __tests__/ directory with automated tests.",
                evidence="No path matching test, tests, spec, __tests__.",
            )
        )

    if not path_contains_any(paths_str, DOCS_PATTERNS):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="info",
                title="No docs directory",
                description="No dedicated documentation directory.",
                recommendation="Consider adding a docs/ directory for detailed documentation.",
                evidence="No path matching doc, docs, documentation.",
            )
        )

    if not path_contains_any(paths_str, CI_PATTERNS):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="warning",
                title="No CI configuration",
                description="No CI/CD configuration detected.",
                recommendation="Add GitHub Actions, GitLab CI, or similar for automated checks.",
                evidence="No .github, .gitlab-ci, or other CI config paths.",
            )
        )

    if not any(path_matches_any(p, CONTRIB_PATTERNS) for p in paths_lower):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="info",
                title="Missing contributor guidance",
                description="No CONTRIBUTING file or similar.",
                recommendation="Add CONTRIBUTING.md to guide contributors.",
                evidence="No file matching contributing, contribute, contrib.",
            )
        )

    if not any(path_matches_any(p, LICENSE_PATTERNS) for p in paths_lower):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="warning",
                title="No license file",
                description="No LICENSE or COPYING file detected.",
                recommendation="Add a LICENSE file to clarify usage terms.",
                evidence="No file matching license, licence, copying.",
            )
        )

    if not any(path_matches_any(p, ENV_EXAMPLE_PATTERNS) for p in paths_lower):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="info",
                title="No .env.example",
                description="No environment example file for configuration.",
                recommendation="Add .env.example to document required environment variables.",
                evidence="No .env.example or .env.sample found.",
            )
        )

    root_count = count_root_files(paths)
    if root_count > 20:
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="warning",
                title="Too many root-level files",
                description=f"Found {root_count} items at repository root.",
                recommendation="Group files into subdirectories (src, config, scripts).",
                evidence=f"Root file/dir count: {root_count}.",
            )
        )

    if has_duplicate_config(paths):
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="warning",
                title="Duplicated config patterns",
                description="Multiple package.json, tsconfig, or similar in many directories.",
                recommendation="Consider a monorepo tool or consolidate config.",
                evidence="Config files found in 3+ different directory trees.",
            )
        )

    oversized = find_oversized_dirs(paths)
    if oversized:
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="info",
                title="Oversized directory",
                description=f"Directory(ies) with many direct children: {', '.join(oversized[:3])}.",
                recommendation="Consider splitting into subdirectories.",
                evidence=f"Directories with 50+ children: {oversized}",
            )
        )

    if tech_debt_score < 50:
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="warning",
                title="High technical debt signals",
                description="Multiple maintainability and structure issues detected.",
                recommendation="Address missing tests, CI, docs, and contributor guidance.",
                evidence=f"Technical debt score: {tech_debt_score}/100.",
            )
        )

    # Abandoned-repo-like patterns: very few files, no package manager
    pkg_files = ("package.json", "pyproject.toml", "setup.py", "cargo.toml", "go.mod")
    has_pkg = any(
        path_matches_any(p, pkg_files) for p in paths_lower
    )
    if len(paths) < 5 and not has_pkg:
        findings.append(
            StructureFinding(
                id=_make_id("structure"),
                severity="info",
                title="Sparse repository structure",
                description="Very few files and no package manager detected. May indicate abandoned or minimal repo.",
                recommendation="Add package manifest (package.json, pyproject.toml) if this is a code project.",
                evidence=f"Only {len(paths)} paths, no package.json/pyproject.toml/setup.py.",
            )
        )

    return findings


def generate_recommendations(
    paths: list[str],
    structure_score: int,
    test_score: int,
    config_score: int,
) -> list[str]:
    """Generate high-level recommendations."""
    recs: list[str] = []
    paths_str = " ".join(p.lower() for p in paths)

    if not path_contains_any(paths_str, SRC_PATTERNS):
        recs.append("Add a src/ or lib/ directory for source code.")
    if not path_contains_any(paths_str, TEST_PATTERNS):
        recs.append("Add a tests/ directory with automated tests.")
    if not path_contains_any(paths_str, CI_PATTERNS):
        recs.append("Set up CI (e.g. GitHub Actions) for builds and tests.")
    if not any(path_matches_any(p, CONTRIB_PATTERNS) for p in (p.lower() for p in paths)):
        recs.append("Add CONTRIBUTING.md for contributor guidance.")
    if not any(path_matches_any(p, LICENSE_PATTERNS) for p in (p.lower() for p in paths)):
        recs.append("Add a LICENSE file.")
    if not any(path_matches_any(p, ENV_EXAMPLE_PATTERNS) for p in (p.lower() for p in paths)):
        recs.append("Add .env.example for environment variable documentation.")
    if count_root_files(paths) > 15:
        recs.append("Reduce root-level clutter by organizing into subdirectories.")
    if structure_score < 60:
        recs.append("Improve project structure with clear src/tests/docs separation.")
    if not recs:
        recs.append("Structure looks good. Keep tests and docs up to date.")

    return recs
