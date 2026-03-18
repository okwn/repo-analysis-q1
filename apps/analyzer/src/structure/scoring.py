"""
Rule-based scoring for repository structure.

Deterministic heuristics. No AST parsing.
"""

from src.structure.utils import (
    SRC_PATTERNS,
    TEST_PATTERNS,
    DOCS_PATTERNS,
    CI_PATTERNS,
    CONFIG_PATTERNS,
    LICENSE_PATTERNS,
    CONTRIB_PATTERNS,
    ENV_EXAMPLE_PATTERNS,
    LOCKFILE_PATTERNS,
    GITIGNORE,
    README_PATTERNS,
    LEGACY_PATTERNS,
    path_contains_any,
    path_matches_any,
    count_root_files,
    get_top_level_dirs,
    has_duplicate_config,
    find_oversized_dirs,
)


def _score_structure(paths: list[str]) -> int:
    """Base structure score: src, tests, docs, separation."""
    score = 0
    has_src = path_contains_any(" ".join(paths), SRC_PATTERNS)
    has_tests = path_contains_any(" ".join(paths), TEST_PATTERNS)
    has_docs = path_contains_any(" ".join(paths), DOCS_PATTERNS)

    if has_src:
        score += 35
    if has_tests:
        score += 35
    if has_docs:
        score += 20
    if has_src and has_tests:
        score += 10
    return min(100, score)


def _score_organization(paths: list[str]) -> int:
    """Organization: not too many root files, clear structure."""
    score = 50
    root_count = count_root_files(paths)
    if root_count > 20:
        score -= 30
    elif root_count > 15:
        score -= 20
    elif root_count > 10:
        score -= 10
    if path_contains_any(" ".join(paths), SRC_PATTERNS):
        score += 25
    if path_contains_any(" ".join(paths), CONFIG_PATTERNS):
        score += 15
    return min(100, max(0, score))


def _score_test_presence(paths: list[str]) -> int:
    """Test presence and structure."""
    if not path_contains_any(" ".join(paths), TEST_PATTERNS):
        return 0
    score = 60
    paths_str = " ".join(p.lower() for p in paths)
    if "test" in paths_str or "spec" in paths_str:
        score += 20
    if "__tests__" in paths_str or "tests/" in paths_str:
        score += 20
    return min(100, score)


def _score_config_hygiene(paths: list[str]) -> int:
    """Config files: env example, lockfile, gitignore, no duplicates."""
    score = 0
    paths_lower = [p.lower() for p in paths]

    if any(path_matches_any(p, (GITIGNORE,)) for p in paths_lower):
        score += 20
    if any(path_matches_any(p, ENV_EXAMPLE_PATTERNS) for p in paths_lower):
        score += 25
    if any(path_matches_any(p, LOCKFILE_PATTERNS) for p in paths_lower):
        score += 25
    if path_contains_any(" ".join(paths), CONFIG_PATTERNS):
        score += 15
    if not has_duplicate_config(paths):
        score += 15
    return min(100, score)


def _score_maintainability(paths: list[str]) -> int:
    """Maintainability: CI, contrib, license, docs."""
    score = 0
    if path_contains_any(" ".join(paths), CI_PATTERNS):
        score += 30
    if any(path_matches_any(p, CONTRIB_PATTERNS) for p in (p.lower() for p in paths)):
        score += 25
    if any(path_matches_any(p, LICENSE_PATTERNS) for p in (p.lower() for p in paths)):
        score += 25
    if path_contains_any(" ".join(paths), DOCS_PATTERNS):
        score += 20
    return min(100, score)


def _score_technical_debt(paths: list[str]) -> int:
    """
    Technical debt: inverse of problems.
    Higher = less debt. 100 = no debt signals.
    """
    debt_signals = 0
    if not path_contains_any(" ".join(paths), TEST_PATTERNS):
        debt_signals += 25
    if not path_contains_any(" ".join(paths), DOCS_PATTERNS):
        debt_signals += 15
    if not path_contains_any(" ".join(paths), CI_PATTERNS):
        debt_signals += 20
    if count_root_files(paths) > 15:
        debt_signals += 15
    if not any(path_matches_any(p, CONTRIB_PATTERNS) for p in (p.lower() for p in paths)):
        debt_signals += 10
    if not any(path_matches_any(p, ENV_EXAMPLE_PATTERNS) for p in (p.lower() for p in paths)):
        debt_signals += 10
    if has_duplicate_config(paths):
        debt_signals += 10
    if find_oversized_dirs(paths):
        debt_signals += 5

    return max(0, 100 - debt_signals)


def _compute_confidence(paths: list[str]) -> float:
    """Confidence based on input quality."""
    if len(paths) < 5:
        return 0.5
    if len(paths) < 20:
        return 0.8
    return 1.0


def _detect_patterns(paths: list[str]) -> list[str]:
    """Detect structural patterns for output."""
    patterns = []
    paths_str = " ".join(p.lower() for p in paths)

    if path_contains_any(paths_str, SRC_PATTERNS):
        patterns.append("has_src_directory")
    if path_contains_any(paths_str, TEST_PATTERNS):
        patterns.append("has_tests")
    if path_contains_any(paths_str, DOCS_PATTERNS):
        patterns.append("has_docs")
    if path_contains_any(paths_str, CI_PATTERNS):
        patterns.append("has_ci")
    if any(path_matches_any(p, LICENSE_PATTERNS) for p in (p.lower() for p in paths)):
        patterns.append("has_license")
    if any(path_matches_any(p, CONTRIB_PATTERNS) for p in (p.lower() for p in paths)):
        patterns.append("has_contributing")
    if any(path_matches_any(p, ENV_EXAMPLE_PATTERNS) for p in (p.lower() for p in paths)):
        patterns.append("has_env_example")
    if any(path_matches_any(p, LOCKFILE_PATTERNS) for p in (p.lower() for p in paths)):
        patterns.append("has_lockfile")
    if count_root_files(paths) > 15:
        patterns.append("many_root_files")
    if find_oversized_dirs(paths):
        patterns.append("oversized_directory")
    if has_duplicate_config(paths):
        patterns.append("duplicate_config")

    return patterns
