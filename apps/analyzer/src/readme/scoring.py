"""
Rule-based scoring engine for README quality.

Transparent, deterministic scoring. Designed for easy extension with AI-assisted scoring later.
"""

import re
from dataclasses import dataclass

from src.readme.models import SectionCoverage


@dataclass
class ScoringContext:
    """Context extracted from README for scoring."""

    content: str
    content_lower: str
    content_stripped: str
    lines: list[str]
    headings: list[str]
    heading_levels: dict[str, int]
    word_count: int
    has_badges: bool
    has_code_blocks: bool
    has_links: bool
    has_images: bool


def _extract_context(content: str) -> ScoringContext:
    """Extract scoring context from raw README content."""
    content_stripped = content.strip()
    content_lower = content_stripped.lower()
    lines = [line.strip() for line in content_stripped.splitlines() if line.strip()]

    headings: list[str] = []
    heading_levels: dict[str, int] = {}
    for line in lines:
        match = re.match(r"^(#{1,6})\s+(.+)$", line)
        if match:
            level = len(match.group(1))
            title = match.group(2).strip().lower()
            headings.append(title)
            heading_levels[title] = level

    word_count = len(content_stripped.split())

    has_badges = bool(
        re.search(r"!\[.*?\]\(.*?\)", content)
        or "[!" in content
        or "badge" in content_lower
        or "shields.io" in content
    )
    has_code_blocks = "```" in content
    has_links = "](http" in content or "](https://" in content or "](" in content
    has_images = "![" in content

    return ScoringContext(
        content=content,
        content_lower=content_lower,
        content_stripped=content_stripped,
        lines=lines,
        headings=headings,
        heading_levels=heading_levels,
        word_count=word_count,
        has_badges=has_badges,
        has_code_blocks=has_code_blocks,
        has_links=has_links,
        has_images=has_images,
    )


def _has_section(ctx: ScoringContext, *keywords: str) -> bool:
    """Check if any heading or content suggests a section."""
    for kw in keywords:
        for h in ctx.headings:
            if kw in h:
                return True
        if kw in ctx.content_lower:
            return True
    return False


def _has_project_purpose(ctx: ScoringContext) -> bool:
    """Detect project purpose: explicit section or intro paragraph after title."""
    if _has_section(ctx, "about", "description", "overview", "intro", "purpose"):
        return True
    # Common pattern: title + short descriptive paragraph before first ##
    if not ctx.lines:
        return False
    intro_word_count = 0
    for line in ctx.lines:
        stripped = line.strip()
        if stripped.startswith("##"):
            break
        if not stripped.startswith("#") and stripped:
            intro_word_count += len(stripped.split())
    return intro_word_count >= 5


def _score_section_coverage(ctx: ScoringContext) -> SectionCoverage:
    """Detect which sections are present."""
    has_title = bool(ctx.lines and ctx.lines[0] and not ctx.lines[0].startswith("#"))
    if not has_title and ctx.headings:
        has_title = True
    return SectionCoverage(
        title_present=has_title,
        project_purpose=_has_project_purpose(ctx),
        installation=_has_section(ctx, "install", "setup", "getting started", "quick start"),
        usage_examples=_has_section(ctx, "usage", "example", "quick start", "how to"),
        configuration=_has_section(ctx, "config", "configuration", "options", "env", ".env"),
        contribution=_has_section(ctx, "contribut", "develop", "hack"),
        license_mention=_has_section(ctx, "license", "licence", "copyright"),
        troubleshooting=_has_section(ctx, "troubleshoot", "faq", "problem", "issue", "q&a"),
        badges=ctx.has_badges,
        architecture=_has_section(ctx, "architect", "structure", "design", "overview"),
    )


def _score_clarity(ctx: ScoringContext) -> int:
    """Score 0-100: clarity of writing (length, structure)."""
    score = 0
    if ctx.word_count >= 50:
        score += 25
    elif ctx.word_count >= 20:
        score += 15
    if ctx.word_count <= 2000:
        score += 15
    if len(ctx.headings) >= 3:
        score += 25
    elif len(ctx.headings) >= 1:
        score += 15
    if ctx.has_code_blocks:
        score += 20
    if ctx.has_links:
        score += 15
    return min(100, score)


def _score_onboarding(sections: SectionCoverage, ctx: ScoringContext) -> int:
    """Score 0-100: how easy to get started."""
    score = 0
    if sections.installation:
        score += 40
    if sections.usage_examples:
        score += 30
    if sections.configuration:
        score += 15
    if ctx.has_code_blocks:
        score += 15
    return min(100, score)


def _score_usage_examples(sections: SectionCoverage, ctx: ScoringContext) -> int:
    """Score 0-100: quality of usage documentation."""
    score = 0
    if sections.usage_examples:
        score += 50
    if ctx.has_code_blocks:
        score += 40
    if sections.configuration:
        score += 10
    return min(100, score)


def _score_contribution_guidance(sections: SectionCoverage) -> int:
    """Score 0-100: contribution and community guidance."""
    score = 0
    if sections.contribution:
        score += 70
    if sections.license_mention:
        score += 30
    return min(100, score)


def _score_maintenance_signals(sections: SectionCoverage, ctx: ScoringContext) -> int:
    """Score 0-100: maintenance and project health signals."""
    score = 0
    if sections.badges:
        score += 25
    if sections.troubleshooting:
        score += 35
    if sections.architecture:
        score += 25
    if ctx.has_links:
        score += 15
    return min(100, score)


def _missing_sections(sections: SectionCoverage) -> list[str]:
    """List expected sections that are missing."""
    missing = []
    if not sections.project_purpose:
        missing.append("project_purpose")
    if not sections.installation:
        missing.append("installation")
    if not sections.usage_examples:
        missing.append("usage_examples")
    if not sections.configuration:
        missing.append("configuration")
    if not sections.contribution:
        missing.append("contribution")
    if not sections.license_mention:
        missing.append("license")
    if not sections.troubleshooting:
        missing.append("troubleshooting")
    if not sections.badges:
        missing.append("badges")
    if not sections.architecture:
        missing.append("architecture")
    return missing


def _compute_overall(
    section_coverage: SectionCoverage,
    clarity: int,
    onboarding: int,
    usage: int,
    contribution: int,
    maintenance: int,
) -> int:
    """Weighted overall score 0-100."""
    section_score = (
        sum(
            [
                section_coverage.title_present,
                section_coverage.project_purpose,
                section_coverage.installation,
                section_coverage.usage_examples,
                section_coverage.configuration,
                section_coverage.contribution,
                section_coverage.license_mention,
                section_coverage.troubleshooting,
                section_coverage.badges,
                section_coverage.architecture,
            ]
        )
        * 10
    )
    weighted = (
        section_score * 0.25
        + clarity * 0.15
        + onboarding * 0.25
        + usage * 0.15
        + contribution * 0.10
        + maintenance * 0.10
    )
    return round(min(100, max(0, weighted)))


def _compute_confidence(ctx: ScoringContext) -> float:
    """Confidence 0-1 based on content quality for scoring."""
    if ctx.word_count < 10:
        return 0.3
    if ctx.word_count < 50:
        return 0.6
    if ctx.word_count < 200:
        return 0.8
    return 1.0
