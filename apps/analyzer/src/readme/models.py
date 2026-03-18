"""Pydantic models for README analysis."""

from pydantic import BaseModel, ConfigDict, Field


class RepositoryMetadata(BaseModel):
    """Minimal repository metadata for context."""

    owner: str | None = None
    name: str | None = None
    full_name: str | None = Field(None, alias="fullName")
    default_branch: str | None = Field(None, alias="defaultBranch")
    description: str | None = None


class ReadmeFinding(BaseModel):
    """A finding from README analysis."""

    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    id: str
    severity: str  # info | warning | critical
    title: str
    description: str
    recommendation: str | None = None
    evidence: str | None = None


class ReadmeAnalysisRequest(BaseModel):
    """Input for README analysis."""

    model_config = ConfigDict(populate_by_name=True)

    content: str
    repository_metadata: RepositoryMetadata | None = Field(None, alias="repositoryMetadata")
    file_list: list[str] | None = Field(None, alias="fileList")


class SectionCoverage(BaseModel):
    """Section presence and quality."""

    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    title_present: bool = Field(alias="titlePresent")
    project_purpose: bool = Field(alias="projectPurpose")
    installation: bool = True
    usage_examples: bool = Field(alias="usageExamples")
    configuration: bool = True
    contribution: bool = True
    license_mention: bool = Field(alias="licenseMention")
    troubleshooting: bool = True
    badges: bool = True
    architecture: bool = True


class ReadmeAnalysisResult(BaseModel):
    """Output of README analysis."""

    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    overall_score: int = Field(alias="overallScore")
    section_coverage: SectionCoverage = Field(alias="sectionCoverage")
    clarity_score: int = Field(alias="clarityScore")
    onboarding_score: int = Field(alias="onboardingScore")
    usage_example_score: int = Field(alias="usageExampleScore")
    contribution_guidance_score: int = Field(alias="contributionGuidanceScore")
    maintenance_signals_score: int = Field(alias="maintenanceSignalsScore")
    missing_sections: list[str] = Field(alias="missingSections")
    findings: list[ReadmeFinding] = []
    recommendations: list[str] = []
    confidence: float = 1.0
