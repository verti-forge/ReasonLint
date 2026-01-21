# ReasonLint v0 — Spec

## Purpose
Reveal the structure of reasoning in a text input:
claims, premises, assumptions, value judgments, evidence used, uncertainties, inference gaps.
No advice. No ranking. No persuasion.

## User Story
As a user, I paste an argument or rationale and click "Reveal structure".
I get a clean, structured breakdown I can copy/export.

## Non-goals (v0)
- No "truth" judgments.
- No debate scoring.
- No persuasion or recommendations.
- No user accounts.
- No storage by default (local-only, ephemeral).
- No live meeting mode.

## Inputs
- A single multiline text field (min 1 char; max 10,000 chars).
- Strict mode toggle (default off).
  - When strict mode is on, the system should avoid speculative inference.
  - Prefer placing uncertain content under "uncertainties" or "assumptions" rather than inventing specifics.

## Outputs
A JSON object with:
- claims: string[]
- premises: string[]
- assumptions: string[]
- value_judgments: string[]
- evidence_used: string[]
- uncertainties: string[]
- inference_gaps: string[]
- meta: { model?: string, timestamp: string, strict: boolean }

## Functional Requirements
FR1: User can paste text and click "Reveal structure".
FR2: System outputs structured JSON and a readable tree view.
FR3: User can copy JSON with one click.
FR4: App runs locally with no backend required for core functionality.
FR5: Strict mode reduces speculative inference.

## Acceptance Criteria
AC1: Given a simple argument, output includes at least 1 claim and 1 premise.
AC2: App does not produce advice language ("you should", "do this").
AC3: Output always valid JSON matching schema.
AC4: Empty/whitespace input shows a clear error message and produces no output.
AC5: No network calls required for core functionality.

## UX
- Minimal UI.
- Left: input.
- Right: output (JSON + tree).
- Buttons: Reveal structure, Copy JSON, Clear.
- Include disclaimer: "Structure only, not correctness."

## Safety Constraints
- Do not generate personal attacks or moral judgments.
- If input contains hateful content, return structural elements neutrally (structure extraction only).

## Future Extensions (not in v0)
- Argument graph visualization
- Disagreement axis (values vs facts vs definitions)
- Storage + diffs (“what changed since last time?”)
- IDE / browser extension integration
- Optional AI mode (explicit toggle) with privacy warnings
