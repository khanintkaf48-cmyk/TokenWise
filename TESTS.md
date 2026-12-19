# TokenWise – Automated Testing

## 1. Testing Overview

TokenWise uses Node.js built-in test runner (`node:test`) and strict assertions (`node:assert/strict`) for backend testing.

**Current test file:** `server/tests/backend.test.js`

**Current automated tests:** 10

## 2. Test Inventory

| No. | Test | What it verifies |
|---|---|---|
| 1 | Anthropic model/provider parsing | Extracts Claude model, provider and usage values. |
| 2 | K-suffixed token parsing | Parses values such as 12k and 2k. |
| 3 | Safe defaults | Uses default values when optional usage information is absent. |
| 4 | Task and quality classification | Identifies customer support tasks and quality preferences. |
| 5 | Parser output schema | Checks valid parser output against the Zod schema. |
| 6 | Invalid parser output | Rejects invalid provider and negative request values. |
| 7 | Lead validation | Accepts valid email and optional fields; rejects invalid email. |
| 8 | Report validation | Accepts valid report values and rejects negative costs. |
| 9 | Public report privacy | Excludes lead email and company information from public output. |
| 10 | OG image generation | Checks SVG output and savings amount rendering. |

## 3. Test File

All ten tests are currently located in:

```text
server/tests/backend.test.js
```

Related implementation files:

- `server/src/intake.js`
- `server/src/validation.js`
- `server/src/app.js`

## 4. How to Run Tests

From the project root:

```bash
cd server
npm test
```

To run backend syntax checks:

```bash
npm run check
```

## 5. Verified Test Results

The previously executed backend test run reported:

- Tests: 10
- Passed: 10
- Failed: 0

These results describe the existing backend test suite at the time it was executed.

## 6. Coverage Gaps and Next Steps

The current test suite covers backend parsing, validation, privacy projection and SVG generation.

The following assignment requirements still need dedicated tests:

1. At least five cost-engine tests, including a test proving optimization savings are not double-counted.
2. At least two LLM output validation tests.

The current Smart Workload Intake uses deterministic rule-based parsing, not an external LLM. Therefore, LLM output validation tests cannot honestly be claimed as existing functionality. A suitable validation layer and tests must be implemented if this requirement is to be fulfilled.

## 7. Testing Limitations

The current test inventory does not establish complete frontend coverage or comprehensive cost-engine coverage.

Additional automated tests and coverage reporting are required before claiming that all assignment testing requirements are satisfied.