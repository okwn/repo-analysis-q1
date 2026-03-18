"""Pydantic schemas mirroring @repq1/shared DTOs. Output uses camelCase for API consistency."""

from pydantic import BaseModel, ConfigDict, Field


class Finding(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: str
    category: str
    severity: str
    title: str
    description: str
    suggestion: str | None = None


class ReadmeSections(BaseModel):
    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)
    has_title: bool = Field(alias="hasTitle")
    has_description: bool = Field(alias="hasDescription")
    has_installation: bool = Field(alias="hasInstallation")
    has_usage: bool = Field(alias="hasUsage")
    has_contributing: bool = Field(alias="hasContributing")
    has_license: bool = Field(alias="hasLicense")


class ReadmeMetrics(BaseModel):
    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)
    length: int
    has_badges: bool = Field(alias="hasBadges")
    has_table_of_contents: bool = Field(alias="hasTableOfContents")


class ReadmeAnalyzeRequest(BaseModel):
    content: str
    repo_name: str | None = Field(None, alias="repoName")


class ReadmeAnalysisResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)
    score: int
    max_score: int = Field(alias="maxScore")
    sections: ReadmeSections
    metrics: ReadmeMetrics
    findings: list[Finding] = []


class StructureAnalyzeRequest(BaseModel):
    paths: list[str]
    repo_name: str | None = Field(None, alias="repoName")


class StructureAnalysisResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)
    score: int
    max_score: int = Field(alias="maxScore")
    has_src_dir: bool = Field(alias="hasSrcDir")
    has_config_dir: bool = Field(alias="hasConfigDir")
    has_tests_dir: bool = Field(alias="hasTestsDir")
    has_docs_dir: bool = Field(alias="hasDocsDir")
    has_readme: bool = Field(alias="hasReadme")
    has_license: bool = Field(alias="hasLicense")
    has_gitignore: bool = Field(alias="hasGitignore")
    findings: list[Finding] = []


class ScoreRequest(BaseModel):
    owner: str
    repo: str
    branch: str | None = None


class ScoreResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)
    overall: int
    readme: int
    structure: int
    issue_pr_health: int = Field(alias="issuePrHealth")
    technical_debt: int = Field(alias="technicalDebt")
    analyzed_at: str = Field(alias="analyzedAt")
    findings: list[Finding] = []
