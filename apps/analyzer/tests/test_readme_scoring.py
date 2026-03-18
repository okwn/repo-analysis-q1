"""Unit tests for README scoring engine."""

import pytest

from src.readme import ReadmeAnalysisRequest, ReadmeScoringEngine
from src.readme.scoring import (
    _extract_context,
    _has_section,
    _score_section_coverage,
    _score_clarity,
    _score_onboarding,
    _missing_sections,
    _compute_overall,
)


class TestExtractContext:
    def test_empty_content(self):
        ctx = _extract_context("")
        assert ctx.word_count == 0
        assert ctx.headings == []
        assert ctx.lines == []

    def test_headings_extracted(self):
        content = "# Title\n\n## Installation\n\n## Usage"
        ctx = _extract_context(content)
        assert "title" in ctx.headings
        assert "installation" in ctx.headings
        assert "usage" in ctx.headings

    def test_badges_detected(self):
        ctx = _extract_context("![build](https://img.shields.io/badge/build-passing-green)")
        assert ctx.has_badges is True

    def test_code_blocks_detected(self):
        ctx = _extract_context("```bash\nnpm install\n```")
        assert ctx.has_code_blocks is True


class TestHasSection:
    def test_finds_heading(self):
        ctx = _extract_context("# About\nThis project is great.")
        assert _has_section(ctx, "about") is True

    def test_finds_content(self):
        ctx = _extract_context("Here is the installation guide for you.")
        assert _has_section(ctx, "install") is True

    def test_missing_section(self):
        ctx = _extract_context("# Intro\nJust a short intro.")
        assert _has_section(ctx, "license", "contribut") is False


class TestSectionCoverage:
    def test_full_readme(self):
        content = """
# My Project

A great tool for developers.

## Installation

```bash
npm install my-project
```

## Usage

```javascript
import { foo } from 'my-project';
```

## Configuration

Set `API_KEY` in your environment.

## Contributing

See CONTRIBUTING.md

## License

MIT

## FAQ

Q: How do I X? A: You do Y.

![build](https://img.shields.io/badge/build-passing-green)

## Architecture

The project uses a modular design.
"""
        ctx = _extract_context(content)
        sections = _score_section_coverage(ctx)
        assert sections.title_present is True
        assert sections.project_purpose is True
        assert sections.installation is True
        assert sections.usage_examples is True
        assert sections.configuration is True
        assert sections.contribution is True
        assert sections.license_mention is True
        assert sections.troubleshooting is True
        assert sections.badges is True
        assert sections.architecture is True

    def test_minimal_readme(self):
        content = "Just a line."
        ctx = _extract_context(content)
        sections = _score_section_coverage(ctx)
        assert sections.installation is False
        assert sections.usage_examples is False
        assert sections.license_mention is False


class TestClarityScore:
    def test_short_content_low_score(self):
        ctx = _extract_context("Hi.")
        assert _score_clarity(ctx) < 50

    def test_structured_content_higher_score(self):
        content = "# Title\n\n## Section 1\n\nContent here.\n\n## Section 2\n\nMore content.\n\n## Section 3\n\n```code```"
        ctx = _extract_context(content)
        assert _score_clarity(ctx) >= 50


class TestOnboardingScore:
    def test_has_installation_high_score(self):
        ctx = _extract_context("# Install\n\n```bash\nnpm i\n```\n\n## Usage\n\nExample")
        sections = _score_section_coverage(ctx)
        score = _score_onboarding(sections, ctx)
        assert score >= 70


class TestMissingSections:
    def test_all_missing(self):
        sections = _score_section_coverage(_extract_context("x"))
        missing = _missing_sections(sections)
        assert "installation" in missing
        assert "usage_examples" in missing
        assert "license" in missing


class TestComputeOverall:
    def test_overall_in_range(self):
        from src.readme.models import SectionCoverage

        sections = SectionCoverage(
            title_present=True,
            project_purpose=True,
            installation=True,
            usage_examples=True,
            configuration=True,
            contribution=True,
            license_mention=True,
            troubleshooting=True,
            badges=True,
            architecture=True,
        )
        overall = _compute_overall(sections, 80, 90, 85, 70, 75)
        assert 0 <= overall <= 100
        assert overall >= 70


class TestFullEngine:
    def test_analyze_returns_result(self):
        engine = ReadmeScoringEngine()
        request = ReadmeAnalysisRequest(content="# My App\n\nA great app.\n\n## Install\n\nnpm i\n\n## Usage\n\n```js\nfoo()\n```")
        result = engine.analyze(request)
        assert 0 <= result.overall_score <= 100
        assert result.confidence > 0
        assert isinstance(result.findings, list)
        assert isinstance(result.recommendations, list)
        assert isinstance(result.missing_sections, list)

    def test_analyze_empty_content(self):
        engine = ReadmeScoringEngine()
        request = ReadmeAnalysisRequest(content="")
        result = engine.analyze(request)
        assert result.overall_score < 50
        assert result.confidence < 1.0
