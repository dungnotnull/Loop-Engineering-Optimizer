# Loop Engineering (cobusgreyling/loop-engineering) Optimizer

> Skill for optimizing AI-coding-agent loops, patterns, and Loop Readiness Score using the loop-engineering toolkit

**Category:** Open Source Optimization — AI Agent Orchestration / Harness Engineering

## Overview

A skill specialized in optimizing repositories that use cobusgreyling/loop-engineering, an open-source collection of patterns, CLI tools (loop-init, loop-audit, loop-cost, loop-sync, loop-worktree, loop-context), and starters for designing systems that prompt and orchestrate AI coding agents (Claude Code, Codex, Cursor, Grok, opencode) rather than being manually prompted turn-by-turn. This skill helps users raise their Loop Readiness Score, choose the right pattern for their cadence, control token/cost spend, prevent state drift, and safely scale from a single loop to a maintained harness or fleet.

## Core Capabilities

- Interpret loop-audit output and design a prioritized plan to raise the Loop Readiness Score
- Select the most appropriate starting pattern (e.g., daily-triage, pr-babysitter, ci-sweeper) for a given team cadence and risk tolerance
- Optimize token/cost spend per loop using loop-cost estimates and level-appropriate scoping (report-only L1 vs. auto-fix L2)
- Detect and resolve drift between STATE.md and LOOP.md using loop-sync, and design STATE.md update discipline to prevent recurrence
- Design verifier-gated worktree isolation (loop-worktree) so parallel fix attempts never collide on the same branch
- Advise on when to graduate a loop into a versioned harness (harness-foundry) or scale to multiple agents/loops (fleet-engineering)
- Optimize handoff design so loops correctly escalate ambiguous or high-stakes decisions back to a human rather than over-automating

## Key Methodologies & Frameworks

- **Loop Readiness Score methodology (loop-audit scoring rubric and constraint checks)**
- **Report-only (L1) to auto-fix (L2) staged-autonomy rollout framework**
- **State/documentation drift-detection methodology (STATE.md vs LOOP.md synchronization)**
- **Worktree-isolated verifier-gated execution pattern for parallel automated fix attempts**
- **Token/cost budgeting methodology for recurring agent loops**

## Project Files

| File | Purpose |
|---|---|
| `README.md` | This file — project overview and orientation |
| `CLAUDE.md` | Operating instructions for Claude when building/running this skill |
| `PROJECT-detail.md` | Detailed functional and technical specification |
| `DEVELOPMENT-TASK-BY-PHASES.md` | Phased build plan / task checklist |
| `SECOND-BRAIN-KNOWLEDGE-PAPER.md` | Curated research-paper knowledge base underpinning this skill |

## Status

Scaffolding generated. Not yet built as a runnable Claude Skill — see `DEVELOPMENT-TASK-BY-PHASES.md` for the build plan.
