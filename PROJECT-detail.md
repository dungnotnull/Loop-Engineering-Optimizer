# PROJECT-detail.md — Loop Engineering (cobusgreyling/loop-engineering) Optimizer

## 1. Problem Statement

A skill specialized in optimizing repositories that use cobusgreyling/loop-engineering, an open-source collection of patterns, CLI tools (loop-init, loop-audit, loop-cost, loop-sync, loop-worktree, loop-context), and starters for designing systems that prompt and orchestrate AI coding agents (Claude Code, Codex, Cursor, Grok, opencode) rather than being manually prompted turn-by-turn. This skill helps users raise their Loop Readiness Score, choose the right pattern for their cadence, control token/cost spend, prevent state drift, and safely scale from a single loop to a maintained harness or fleet.

## 2. Target Users

Describe the primary user personas for this skill (fill in based on real usage once built): e.g., students, professionals, hobbyists, or practitioners in the relevant domain.

## 3. Functional Specification

### 3.1 Core Capabilities

- Interpret loop-audit output and design a prioritized plan to raise the Loop Readiness Score
- Select the most appropriate starting pattern (e.g., daily-triage, pr-babysitter, ci-sweeper) for a given team cadence and risk tolerance
- Optimize token/cost spend per loop using loop-cost estimates and level-appropriate scoping (report-only L1 vs. auto-fix L2)
- Detect and resolve drift between STATE.md and LOOP.md using loop-sync, and design STATE.md update discipline to prevent recurrence
- Design verifier-gated worktree isolation (loop-worktree) so parallel fix attempts never collide on the same branch
- Advise on when to graduate a loop into a versioned harness (harness-foundry) or scale to multiple agents/loops (fleet-engineering)
- Optimize handoff design so loops correctly escalate ambiguous or high-stakes decisions back to a human rather than over-automating

### 3.2 Key Methodologies & Frameworks Applied

- **Loop Readiness Score methodology (loop-audit scoring rubric and constraint checks)**
- **Report-only (L1) to auto-fix (L2) staged-autonomy rollout framework**
- **State/documentation drift-detection methodology (STATE.md vs LOOP.md synchronization)**
- **Worktree-isolated verifier-gated execution pattern for parallel automated fix attempts**
- **Token/cost budgeting methodology for recurring agent loops**

Each framework above should be operationalized as a concrete step, checklist, or template inside the skill's SKILL.md and reference files once this scaffold is turned into a runnable skill (see `DEVELOPMENT-TASK-BY-PHASES.md`).

### 3.3 Expected Input

Typical user requests this skill should handle (fill in with real example prompts during development and testing).

### 3.4 Expected Output Format

Define the structured output format(s) this skill should produce (e.g., structured report, checklist, scored recommendation, memo). Align with the methodologies above so outputs are consistent and auditable.

## 4. Out of Scope / Guardrails

General guardrails apply — remain factual, avoid unsupported certainty, and encourage professional consultation where the topic genuinely warrants it.

## 5. Knowledge Base Dependency

This skill's reasoning quality depends on the research foundations catalogued in `SECOND-BRAIN-KNOWLEDGE-PAPER.md`. When building the actual skill (SKILL.md + references/), extract the operational principles from each paper into concrete reference files rather than leaving them as a flat reading list.

## 6. Success Criteria

- Output correctly applies the named methodologies rather than generic reasoning.
- Output is well-structured and consistent across repeated runs on similar inputs.
- Domain-appropriate guardrails/disclaimers are respected in every response.
- Test prompts (see `DEVELOPMENT-TASK-BY-PHASES.md`, Phase 5) produce outputs a subject-matter-competent reviewer would rate as sound.
