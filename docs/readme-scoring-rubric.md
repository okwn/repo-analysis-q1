# README Quality Scoring Rubric

## Overview

The README analyzer uses a **deterministic, rule-based** scoring engine. No LLM dependency. Scores are transparent and reproducible.

## Scoring Components

### 1. Section Coverage (25% of overall)

Each criterion is boolean (present/absent). Total section score = (present count / 10) × 100.

| Criterion           | Detection                                                              |
| ------------------- | ---------------------------------------------------------------------- |
| **Title present**   | First line is not empty; or headings exist                             |
| **Project purpose** | Heading/content contains: about, description, overview, intro, purpose |
| **Installation**    | Heading contains: install, setup, getting started, quick start         |
| **Usage examples**  | Heading contains: usage, example, quick start, how to                  |
| **Configuration**   | Heading contains: config, configuration, options, env, .env            |
| **Contribution**    | Heading contains: contribut, develop, hack                             |
| **License mention** | Heading/content contains: license, licence, copyright                  |
| **Troubleshooting** | Heading contains: troubleshoot, faq, problem, issue, q&a               |
| **Badges**          | Markdown image `![...](...)`, shields.io, or "badge" in content        |
| **Architecture**    | Heading contains: architect, structure, design, overview               |

### 2. Clarity Score (15% of overall)

| Factor                              | Points |
| ----------------------------------- | ------ |
| Word count ≥ 50                     | 25     |
| Word count ≥ 20                     | 15     |
| Word count ≤ 2000 (not overly long) | 15     |
| ≥ 3 headings                        | 25     |
| ≥ 1 heading                         | 15     |
| Has code blocks                     | 20     |
| Has links                           | 15     |

Max 100, capped.

### 3. Onboarding Score (25% of overall)

| Factor                 | Points |
| ---------------------- | ------ |
| Installation section   | 40     |
| Usage examples section | 30     |
| Configuration section  | 15     |
| Code blocks present    | 15     |

### 4. Usage Example Score (15% of overall)

| Factor                | Points |
| --------------------- | ------ |
| Usage section         | 50     |
| Code blocks           | 40     |
| Configuration section | 10     |

### 5. Contribution Guidance Score (10% of overall)

| Factor               | Points |
| -------------------- | ------ |
| Contribution section | 70     |
| License mention      | 30     |

### 6. Maintenance Signals Score (10% of overall)

| Factor               | Points |
| -------------------- | ------ |
| Badges               | 25     |
| Troubleshooting/FAQ  | 35     |
| Architecture section | 25     |
| Links                | 15     |

## Overall Score

```
overall = section×0.25 + clarity×0.15 + onboarding×0.25 + usage×0.15 + contribution×0.10 + maintenance×0.10
```

Rounded to integer, clamped 0–100.

## Confidence

| Word count | Confidence |
| ---------- | ---------- |
| < 10       | 0.3        |
| < 50       | 0.6        |
| < 200      | 0.8        |
| ≥ 200      | 1.0        |

## Findings

Findings are generated when:

- No clear title
- Missing installation
- Missing usage examples
- Missing contribution guidelines
- Missing license
- Low clarity (< 50)
- Low onboarding (< 40)
- No badges

Each finding includes: id, severity, title, description, recommendation, evidence.
