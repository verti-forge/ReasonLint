
> ⚠️ **Status: Exploratory / v0**
>
> ReasonLint is an early-stage, structure-first tool for exposing the *shape* of reasoning.
> This repository prioritizes correctness of intent, determinism, and traceability over polish.
>
> Expect rough edges. Expect evolution.


> This document is canonical. Changes require an explicit receipt.


## What this is

ReasonLint takes a piece of text and reveals its internal reasoning structure
(claims, premises, assumptions, value judgments, evidence references, uncertainties).

It does **not** decide who is right.
It does **not** persuade.
It does **not** assign truth or correctness.

It shows structure — nothing more.

## ReasonLint

## Purpose
- Become fluent in “intention → artifact” substrate
- Ship small but real artifacts quickly

## Canonical Spine
- Spec → Agent → Receipt → Pattern
- Weekly Explorer Loop
  - Pick micro-artifact
  - Write spec first
  - Delegate to agents
  - Verify manually
  - Write receipt

## Core promise
> “Building the rails that keep agents honest.”

- Positioning: cartographer of the transition period

## Non-goals / Safety constraints
- Non-goals (goal section)
  - Not building smartest agent
  - Not beating OpenAI/Anthropic
  - Not inventing AGI
- v0 non-goals (ReasonLint v0 spec)
  - No truth judgments
  - No debate scoring
  - No persuasion/recommendations
  - No user accounts
  - No storage by default (local-only, ephemeral)
  - No live meeting mode
- Safety locks
  - No building late-night
  - No existential tools first
  - No recursive self-modification yet
  - Receipts every session
  - Stop when coherence drops
- Overlap note
  - “No persuasion/recommendations” overlaps with ReasonLint v0 constraints

## Canonical Architecture
- Explorer Stack Map (layered system)
  - Intent layer
  - Spec layer
  - Agent layer
  - Receipt layer
  - Pattern layer
  - PatternOS minimal kernel (label)

## Artifact: ReasonLint v0
- Purpose
- Inputs
- Output (structured)
- v0 Constraints
- v0 UI
- Timebox
- v0 Spec (detailed run sequence items)

## Repo structure
- README.md
- receipts/
- spec/
- prompts/
- app/

## Agent roles
- Planner
- Executor
- Reviewer
- Verifier
- Overlap note

## Receipt schema / workflow
- Canonical receipt schema (v0)
- Receipt template (session 001)
- Workflow loop

## Roadmap
- 12-week explorer roadmap
- v0 completion criteria (stop condition)
- Post-v0 expansion (ordered)

## Industry signals (optional appendix)
- Leading explorers / signals
- Ignore list

## v0 scope vs later scope
- v0 scope (explicit)
- Later scope (explicit)

## Open Questions / Undefined
- spec_hash method not defined
- Strict mode behavior details beyond “reduce speculative inference”
- v0 core logic choice (heuristic vs AI) noted but not fixed
- Pattern Vault / CIS ingestion definitions not provided
- “Intent → Spec compiler (lite)” definition not provided
- “Existential Clarifier” definition not provided
