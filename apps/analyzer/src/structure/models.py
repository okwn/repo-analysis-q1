"""Pydantic models for structure analysis."""

from pydantic import BaseModel, ConfigDict, Field


class RepositoryMetadata(BaseModel):
    """Minimal repository metadata for context."""

    owner: str | None = None
    name: str | None = None
    full_name: str | None = Field(None, alias="fullName")
    default_branch: str | None = Field(None, alias="defaultBranch")


class StructureFinding(BaseModel):
    """A finding from structure analysis."""

    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    id: str
    severity: str  # info | warning | critical
    title: str
    description: str
    recommendation: str | None = None
    evidence: str | None = None


class StructureAnalysisRequest(BaseModel):
    """Input for structure analysis."""

    model_config = ConfigDict(populate_by_name=True)

    file_tree: list[str] = Field(alias="fileTree", default_factory=list)
    key_filenames: list[str] | None = Field(None, alias="keyFilenames")
    config_filenames: list[str] | None = Field(None, alias="configFilenames")
    repository_metadata: RepositoryMetadata | None = Field(None, alias="repositoryMetadata")
    # Legacy: paths used as file_tree
    paths: list[str] | None = None



class StructureAnalysisResult(BaseModel):
    """Output of structure analysis."""

    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    structure_score: int = Field(alias="structureScore")
    maintainability_score: int = Field(alias="maintainabilityScore")
    organization_score: int = Field(alias="organizationScore")
    test_presence_score: int = Field(alias="testPresenceScore")
    config_hygiene_score: int = Field(alias="configHygieneScore")
    technical_debt_score: int = Field(alias="technicalDebtScore")
    findings: list[StructureFinding] = []
    recommendations: list[str] = []
    detected_patterns: list[str] = Field(alias="detectedPatterns")
    confidence: float = 1.0
