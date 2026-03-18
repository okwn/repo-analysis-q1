"""Unit tests for structure scoring engine."""

import pytest

from src.structure import StructureAnalysisRequest, StructureScoringEngine
from src.structure.utils import (
    path_contains_any,
    path_matches_any,
    count_root_files,
    get_top_level_dirs,
    has_duplicate_config,
    find_oversized_dirs,
    normalize_path,
)


class TestUtils:
    def test_normalize_path(self):
        assert normalize_path("src/foo/bar") == "src/foo/bar"
        assert normalize_path("\\src\\foo") == "src/foo"
        assert normalize_path("/src/") == "src"

    def test_path_contains_any(self):
        assert path_contains_any("src/main.py", ("src",)) is True
        assert path_contains_any("tests/unit/test_foo.py", ("test", "tests")) is True
        assert path_contains_any("docs/foo/bar", ("docs",)) is True
        assert path_contains_any("random/file.txt", ("src", "lib")) is False

    def test_path_matches_any(self):
        assert path_matches_any("LICENSE", ("license", "licence")) is True
        assert path_matches_any(".env.example", (".env.example",)) is True
        assert path_matches_any("package.json", ("package.json",)) is True

    def test_count_root_files(self):
        paths = ["src/a", "src/b", "tests/x", "README.md", "package.json"]
        assert count_root_files(paths) == 4  # src, tests, README.md, package.json

    def test_get_top_level_dirs(self):
        paths = ["src/a/b", "src/c", "tests/x", "docs/y"]
        assert get_top_level_dirs(paths) == {"src", "tests", "docs"}

    def test_has_duplicate_config_false(self):
        paths = ["package.json", "src/foo/package.json"]
        assert has_duplicate_config(paths) is False

    def test_has_duplicate_config_true(self):
        paths = [
            "package.json",
            "src/package.json",
            "packages/a/package.json",
            "packages/b/package.json",
        ]
        assert has_duplicate_config(paths) is True

    def test_find_oversized_dirs_empty(self):
        paths = [f"src/a{i}" for i in range(10)]
        assert find_oversized_dirs(paths, threshold=50) == []

    def test_find_oversized_dirs_empty_low_threshold(self):
        paths = [f"src/a{i}" for i in range(60)]
        assert "src" in find_oversized_dirs(paths, threshold=50)


class TestStructureScoringEngine:
    def test_empty_file_tree(self):
        engine = StructureScoringEngine()
        request = StructureAnalysisRequest(file_tree=[])
        result = engine.analyze(request)
        assert result.structure_score >= 0
        assert result.confidence > 0
        assert isinstance(result.findings, list)
        assert isinstance(result.recommendations, list)
        assert isinstance(result.detected_patterns, list)

    def test_well_structured_repo(self):
        engine = StructureScoringEngine()
        paths = [
            "src/main.py",
            "src/utils.py",
            "tests/test_main.py",
            "docs/README.md",
            ".github/workflows/ci.yml",
            "CONTRIBUTING.md",
            "LICENSE",
            ".env.example",
            ".gitignore",
            "package.json",
            "package-lock.json",
        ]
        request = StructureAnalysisRequest(file_tree=paths)
        result = engine.analyze(request)
        assert result.structure_score >= 70
        assert result.test_presence_score >= 60
        assert result.maintainability_score >= 50
        assert result.technical_debt_score >= 50
        assert "has_src_directory" in result.detected_patterns
        assert "has_tests" in result.detected_patterns

    def test_bare_minimum_repo(self):
        engine = StructureScoringEngine()
        paths = ["main.py", "foo.py", "bar.py"]
        request = StructureAnalysisRequest(file_tree=paths)
        result = engine.analyze(request)
        assert result.structure_score < 70
        assert result.test_presence_score == 0
        assert any("No tests" in f.title for f in result.findings)

    def test_no_tests_finding(self):
        engine = StructureScoringEngine()
        paths = ["src/a.py", "src/b.py", "docs/readme.md"]
        request = StructureAnalysisRequest(file_tree=paths)
        result = engine.analyze(request)
        assert any(f.title == "No tests directory" for f in result.findings)

    def test_no_ci_finding(self):
        engine = StructureScoringEngine()
        paths = ["src/a.py", "tests/b.py"]
        request = StructureAnalysisRequest(file_tree=paths)
        result = engine.analyze(request)
        assert any("CI" in f.title for f in result.findings)

    def test_too_many_root_files(self):
        engine = StructureScoringEngine()
        paths = [f"file{i}.txt" for i in range(25)]
        request = StructureAnalysisRequest(file_tree=paths)
        result = engine.analyze(request)
        assert any("root" in f.title.lower() for f in result.findings)

    def test_scores_in_range(self):
        engine = StructureScoringEngine()
        request = StructureAnalysisRequest(
            file_tree=["src/a", "tests/b", "docs/c", ".github/workflows/ci.yml"]
        )
        result = engine.analyze(request)
        for attr in [
            "structure_score",
            "maintainability_score",
            "organization_score",
            "test_presence_score",
            "config_hygiene_score",
            "technical_debt_score",
        ]:
            score = getattr(result, attr)
            assert 0 <= score <= 100, f"{attr} out of range: {score}"

    def test_merge_key_filenames(self):
        engine = StructureScoringEngine()
        request = StructureAnalysisRequest(
            file_tree=["src/a.py"],
            key_filenames=["LICENSE", "CONTRIBUTING.md"],
        )
        result = engine.analyze(request)
        assert "has_license" in result.detected_patterns or "has_contributing" in result.detected_patterns

    def test_deterministic_repeated_calls(self):
        engine = StructureScoringEngine()
        request = StructureAnalysisRequest(
            file_tree=["src/a", "tests/b", "docs/c", "LICENSE", ".gitignore"]
        )
        r1 = engine.analyze(request)
        r2 = engine.analyze(request)
        assert r1.structure_score == r2.structure_score
        assert r1.technical_debt_score == r2.technical_debt_score
        assert r1.detected_patterns == r2.detected_patterns
