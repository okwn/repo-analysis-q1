import { aggregateScores } from "./aggregate";
import type { ReadmeAnalysisResult, StructureAnalysisResult } from "../dto";

describe("aggregateScores", () => {
  it("returns baseline when both inputs are null", () => {
    const result = aggregateScores(null, null);
    expect(result.readme).toBe(0);
    expect(result.structure).toBe(0);
    expect(result.docsScore).toBe(0);
    expect(result.overall).toBeGreaterThanOrEqual(0);
    expect(result.overall).toBeLessThanOrEqual(100);
  });

  it("aggregates readme-only input", () => {
    const readme: ReadmeAnalysisResult = {
      overallScore: 80,
      sectionCoverage: {
        titlePresent: true,
        projectPurpose: true,
        installation: true,
        usageExamples: true,
        configuration: false,
        contribution: false,
        licenseMention: true,
        troubleshooting: false,
        badges: false,
        architecture: false,
      },
      clarityScore: 90,
      onboardingScore: 85,
      usageExampleScore: 80,
      maintenanceSignalsScore: 70,
      contributionGuidanceScore: 75,
      missingSections: [],
      findings: [],
      recommendations: [],
      confidence: 0.9,
    };
    const result = aggregateScores(readme, null);
    expect(result.readme).toBe(80);
    expect(result.overall).toBeGreaterThan(0);
    expect(result.overall).toBeLessThanOrEqual(100);
  });

  it("aggregates structure-only input", () => {
    const structure: StructureAnalysisResult = {
      structureScore: 75,
      technicalDebtScore: 70,
      maintainabilityScore: 80,
      organizationScore: 70,
      configHygieneScore: 60,
      testPresenceScore: 50,
      detectedPatterns: ["has_src", "has_tests"],
      findings: [],
      recommendations: [],
      confidence: 0.9,
    };
    const result = aggregateScores(null, structure);
    expect(result.structure).toBe(75);
    expect(result.technicalDebt).toBe(70);
    expect(result.overall).toBeGreaterThan(0);
  });

  it("clamps scores to 0-100", () => {
    const readme: ReadmeAnalysisResult = {
      overallScore: 150,
      sectionCoverage: {
        titlePresent: true,
        projectPurpose: true,
        installation: true,
        usageExamples: true,
        configuration: true,
        contribution: true,
        licenseMention: true,
        troubleshooting: true,
        badges: true,
        architecture: true,
      },
      clarityScore: 100,
      onboardingScore: 100,
      usageExampleScore: 100,
      maintenanceSignalsScore: 100,
      contributionGuidanceScore: 100,
      missingSections: [],
      findings: [],
      recommendations: [],
      confidence: 1,
    };
    const result = aggregateScores(readme, null);
    expect(result.readme).toBe(100);
    expect(result.overall).toBeLessThanOrEqual(100);
  });

  it("computes issuePrHealth from structure signals", () => {
    const structure: StructureAnalysisResult = {
      structureScore: 70,
      technicalDebtScore: 60,
      maintainabilityScore: 70,
      organizationScore: 65,
      configHygieneScore: 60,
      testPresenceScore: 50,
      detectedPatterns: ["has_contributing", "has_src", "has_tests"],
      findings: [],
      recommendations: [],
      confidence: 0.9,
    };
    const result = aggregateScores(null, structure);
    expect(result.issuePrHealth).toBeGreaterThan(50);
    expect(result.issuePrHealth).toBeLessThanOrEqual(100);
  });

  it("increases risk with critical findings", () => {
    const readme: ReadmeAnalysisResult = {
      overallScore: 50,
      sectionCoverage: {
        titlePresent: true,
        projectPurpose: false,
        installation: false,
        usageExamples: false,
        configuration: false,
        contribution: false,
        licenseMention: false,
        troubleshooting: false,
        badges: false,
        architecture: false,
      },
      clarityScore: 50,
      onboardingScore: 50,
      usageExampleScore: 50,
      maintenanceSignalsScore: 50,
      contributionGuidanceScore: 50,
      missingSections: [],
      findings: [
        { id: "1", severity: "critical", title: "X", description: "Y", recommendation: "Z" },
        { id: "2", severity: "critical", title: "A", description: "B", recommendation: "C" },
      ],
      recommendations: [],
      confidence: 0.8,
    };
    const structure: StructureAnalysisResult = {
      structureScore: 50,
      technicalDebtScore: 50,
      maintainabilityScore: 50,
      organizationScore: 50,
      configHygieneScore: 50,
      testPresenceScore: 0,
      detectedPatterns: [],
      findings: [],
      recommendations: [],
      confidence: 0.9,
    };
    const result = aggregateScores(readme, structure);
    expect(result.riskScore).toBeGreaterThan(50);
  });
});
