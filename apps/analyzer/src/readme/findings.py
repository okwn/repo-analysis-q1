"""Generate findings from README analysis."""

import uuid
from src.readme.models import ReadmeFinding, SectionCoverage


def _make_id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


def generate_findings(
    sections: SectionCoverage,
    missing_sections: list[str],
    clarity_score: int,
    onboarding_score: int,
) -> list[ReadmeFinding]:
    """Generate findings based on analysis results."""
    findings: list[ReadmeFinding] = []

    if not sections.title_present:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="info",
                title="No clear title",
                description="The README does not start with a clear project title.",
                recommendation="Add a prominent title at the top (e.g. # ProjectName).",
                evidence="First line does not appear to be a title.",
            )
        )

    if "installation" in missing_sections:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="warning",
                title="Missing installation instructions",
                description="No installation or setup section was detected.",
                recommendation="Add an Installation or Getting Started section with step-by-step setup.",
                evidence="No heading matching 'install', 'setup', or 'getting started'.",
            )
        )

    if "usage_examples" in missing_sections:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="warning",
                title="Missing usage examples",
                description="No usage or example section was detected.",
                recommendation="Add a Usage or Examples section with code snippets.",
                evidence="No heading matching 'usage', 'example', or 'quick start'.",
            )
        )

    if "contribution" in missing_sections:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="info",
                title="No contribution guidelines",
                description="No contributing or development section was detected.",
                recommendation="Add a CONTRIBUTING section or link to contribution guidelines.",
                evidence="No heading matching 'contribut' or 'develop'.",
            )
        )

    if "license" in missing_sections:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="warning",
                title="No license mention",
                description="License is not mentioned in the README.",
                recommendation="Add a License section or badge.",
                evidence="No heading or text matching 'license'.",
            )
        )

    if clarity_score < 50:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="info",
                title="README could be more detailed",
                description="The README is brief and may benefit from more structure.",
                recommendation="Add headings, code examples, and expand key sections.",
                evidence=f"Clarity score: {clarity_score}/100.",
            )
        )

    if onboarding_score < 40:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="critical",
                title="Difficult to onboard",
                description="Installation and usage guidance is minimal.",
                recommendation="Add clear installation steps and a minimal usage example.",
                evidence=f"Onboarding score: {onboarding_score}/100.",
            )
        )

    if not sections.badges:
        findings.append(
            ReadmeFinding(
                id=_make_id("readme"),
                severity="info",
                title="No status badges",
                description="No build, coverage, or version badges were found.",
                recommendation="Consider adding badges (e.g. from shields.io) for build status.",
                evidence="No badge-style markdown images detected.",
            )
        )

    return findings


def generate_recommendations(
    missing_sections: list[str],
    overall_score: int,
) -> list[str]:
    """Generate high-level recommendations."""
    recs: list[str] = []

    if "installation" in missing_sections:
        recs.append("Add installation or setup instructions.")
    if "usage_examples" in missing_sections:
        recs.append("Add usage examples with code snippets.")
    if "contribution" in missing_sections:
        recs.append("Document how contributors can get involved.")
    if "license" in missing_sections:
        recs.append("Mention the project license.")
    if "troubleshooting" in missing_sections:
        recs.append("Consider adding a FAQ or troubleshooting section.")
    if overall_score < 60:
        recs.append("Review README structure and completeness.")
    if not recs:
        recs.append("README structure looks solid. Consider adding architecture overview if applicable.")

    return recs
