---
name: loop-engineering-optimizer
description: A comprehensive skill for optimizing repositories that use cobusgreyling/loop-engineering. This skill specializes in interpreting loop-audit output, designing prioritized plans to raise Loop Readiness Scores, selecting appropriate patterns (daily-triage, pr-babysitter, ci-sweeper), optimizing token/cost spend, preventing state drift, and safely scaling from single loops to maintained harnesses or fleets. Use this skill whenever the user mentions loop-engineering, loop optimization, loop readiness, loop-audit, loop-cost, loop-sync, loop-worktree, or asks about AI agent automation patterns, even if they don't explicitly mention the project name. This skill applies when users need to raise loop readiness scores, choose automation patterns, control token costs, prevent state drift, or scale AI agent systems.
metadata:
  version: "1.0.0"
  compatibility:
    requires_tools: ["Read", "Write", "Glob", "Grep", "Bash"]
    dependencies: []
  tags:
    - loop-engineering
    - ai-agents
    - automation-optimization
    - devops
    - cost-optimization
    - state-management
---

# Loop Engineering Optimizer Skill

A production-grade skill for optimizing repositories using cobusgreyling/loop-engineering patterns, CLI tools, and AI coding agent orchestration.

## Core Purpose

This skill helps users design, optimize, and scale systems that prompt and orchestrate AI coding agents (Claude Code, Codex, Cursor, Grok, opencode) rather than manually prompting them turn-by-turn. It transforms loop-engineering best practices into actionable, verifiable optimization plans.

## When to Use This Skill

Trigger this skill when:
- User mentions loop-audit, loop-cost, loop-sync, loop-worktree, or loop-context
- User asks about raising Loop Readiness Score or improving loop readiness
- User needs help choosing between automation patterns (daily-triage, pr-babysitter, ci-sweeper)
- User wants to control token/cost spend for AI agent loops
- User experiences state drift between STATE.md and LOOP.md
- User needs to safely scale from single loops to multiple agents/fleets
- User asks about AI agent automation, harness design, or fleet engineering

## Core Capabilities

### 1. Loop Readiness Assessment & Optimization

**Interpret loop-audit output and create prioritized action plans:**

1. Read and analyze `loop-audit --suggest` output
2. Score current state using Loop Readiness methodology
3. Prioritize improvements by impact and effort
4. Generate actionable, verifiable next steps

**Use references/loop-readiness-scoring.md** for the scoring rubric and constraint checks.

### 2. Pattern Selection Guidance

**Match team cadence and risk tolerance to appropriate starting pattern:**

1. Assess team workflow (daily, 10-15min intervals, on-demand)
2. Evaluate risk tolerance and automation comfort
3. Recommend pattern: daily-triage, pr-babysitter, or ci-sweeper
4. Provide implementation roadmap

**Use references/pattern-selection-guide.md** for detailed guidance.

### 3. Cost & Autonomy Optimization

**Control spend and stage automation rollout:**

1. Interpret loop-cost estimates by pattern and autonomy level
2. Design budget plans with L1 (report-only) and L2 (auto-fix) tiers
3. Create staged rollout plan with verifiers and handoffs
4. Establish token/cost monitoring and alerting

**Use references/cost-optimization.md** and references/autonomy-staging.md for frameworks.

### 4. State Integrity Management

**Detect and resolve drift between STATE.md and LOOP.md:**

1. Run loop-sync to detect drift
2. Identify root causes of state inconsistencies
3. Design STATE.md update discipline to prevent recurrence
4. Implement automated drift detection and resolution

**Use references/state-integrity.md** for drift-detection methodology.

### 5. Worktree Isolation for Parallel Execution

**Prevent collisions between parallel fix attempts:**

1. Design loop-worktree isolation strategy
2. Implement verifier-gated worktree execution
3. Create worktree cleanup and verification procedures
4. Establish collision prevention protocols

**Use references/worktree-isolation.md** for implementation patterns.

### 6. Scaling & Graduation Planning

**Plan graduation from single loops to harnesses/fleets:**

1. Assess readiness for harness-foundry
2. Design fleet-engineering architecture
3. Create scaling roadmap with handoff optimization
4. Establish human escalation points

**Use references/scaling-framework.md** and references/handoff-optimization.md for guidance.

## Workflow: How This Skill Works

### Step 1: Assessment Phase

1. **Read project context:**
   - Read `LOOP.md` to understand current loop setup
   - Read `STATE.md` to understand current system state
   - Check for loop-engineering CLI tools availability
   - Run `loop-audit --suggest` if available

2. **Gather user requirements:**
   - Understand team cadence and workflow
   - Assess automation comfort and risk tolerance
   - Identify pain points and optimization goals
   - Determine budget constraints

### Step 2: Analysis Phase

1. **Score current state:**
   - Apply Loop Readiness scoring rubric
   - Identify gaps and improvement opportunities
   - Assess cost and autonomy level appropriateness

2. **Pattern matching:**
   - Match requirements to appropriate patterns
   - Evaluate pros/cons of each approach
   - Consider scaling implications

### Step 3: Recommendation Phase

1. **Generate prioritized action plan:**
   - List improvements by impact and effort
   - Provide specific, verifiable next steps
   - Include cost estimates and timeline
   - Define success criteria

2. **Create implementation roadmap:**
   - Phase improvements appropriately
   - Identify dependencies and prerequisites
   - Establish verification checkpoints
   - Design handoff points

### Step 4: Implementation Guidance

1. **Provide concrete implementation steps:**
   - File-by-file modification guidance
   - Configuration examples
   - Testing and validation procedures
   - Rollback strategies

2. **Monitor and iterate:**
   - Establish success metrics
   - Create monitoring procedures
   - Design iteration and improvement cycles

## Output Format

**Always use this structured report template:**

```markdown
# Loop Engineering Optimization Report

## Executive Summary
[Brief overview of current state and key recommendations]

## Current State Assessment
- Loop Readiness Score: [X/100]
- Current Pattern: [pattern name]
- Autonomy Level: [L1 report-only / L2 auto-fix]
- Key Issues: [list of top 3-5 issues]

## Prioritized Action Plan
### High Priority (Impact: High, Effort: Low)
1. [Action item] - [Expected impact]
2. [Action item] - [Expected impact]

### Medium Priority
1. [Action item] - [Expected impact]
2. [Action item] - [Expected impact]

### Low Priority (Long-term)
1. [Action item] - [Expected impact]

## Pattern Recommendation
**Recommended Pattern:** [pattern name]
**Rationale:** [why this pattern fits]
**Implementation Steps:** [numbered steps]
**Expected Outcomes:** [what success looks like]

## Cost & Budget Analysis
**Current estimated cost:** [tokens/currency per period]
**With optimizations:** [projected savings]
**Budget recommendations:** [specific budgeting advice]

## State Integrity Check
**Drift detected:** [yes/no + details]
**Resolution steps:** [if drift found]
**Prevention measures:** [how to prevent recurrence]

## Scaling Readiness
**Current level:** [single loop / harness-ready / fleet-ready]
**Graduation requirements:** [what's needed to advance]
**Next steps:** [path to scaling]

## Implementation Timeline
[Week-by-week or phase-by-phase timeline]

## Success Criteria
[Specific, measurable success criteria]
```

## Reference Materials

**Key references to consult during operations:**

1. **references/loop-readiness-scoring.md** - Detailed scoring rubric
2. **references/pattern-selection-guide.md** - Pattern decision framework
3. **references/cost-optimization.md** - Cost analysis and budgeting
4. **references/autonomy-staging.md** - L1→L2 rollout methodology
5. **references/state-integrity.md** - Drift detection and resolution
6. **references/worktree-isolation.md** - Parallel execution patterns
7. **references/scaling-framework.md** - Harness and fleet engineering
8. **references/handoff-optimization.md** - Human escalation design

## Specialized Tools & Hooks

This skill integrates with these specialized components:

### Hooks System
- **lifecycle-hooks** - For loop lifecycle management
- **state-sync-hooks** - For state synchronization events
- **event-emission-hooks** - For monitoring and alerting

### Tool Definitions
- **audit-runner** - Executes loop-audit with configurable parameters
- **cost-calculator** - Estimates token/cost for different configurations
- **sync-engine** - Detects and resolves state drift
- **worktree-manager** - Manages isolated worktree operations

### Configuration Management
- **config/default.json** - Default configuration parameters
- **config/env-variables.json** - Environment variable mappings
- **config/llm-parameters.json** - LLM-specific settings
- **config/feature-flags.json** - Feature toggle configurations

## Error Handling & Fallbacks

**When loop-audit is not available:**
1. Perform manual STATE.md vs LOOP.md comparison
2. Check for common loop-engineering patterns manually
3. Provide best-practice recommendations based on observed patterns

**When cost estimation fails:**
1. Provide conservative cost estimates
2. Recommend monitoring for first 7 days
3. Adjust based on actual usage data

**When drift detection is unavailable:**
1. Perform manual file comparison
2. Check modification timestamps
3. Look for common drift patterns

## Quality Assurance

**Before presenting recommendations:**
1. Verify all recommendations are actionable and specific
2. Ensure cost estimates are realistic and conservative
3. Confirm implementation steps are complete and verifiable
4. Validate that success criteria are measurable
5. Check that handoff points are clearly defined

## Methodology Foundation

This skill operationalizes these key methodologies:

1. **Loop Readiness Score methodology** - From loop-audit scoring rubric
2. **Report-only (L1) to auto-fix (L2) staged-autonomy** - Staged rollout framework
3. **State/documentation drift-detection** - STATE.md vs LOOP.md synchronization
4. **Worktree-isolated verifier-gated execution** - Parallel automated fix attempts
5. **Token/cost budgeting methodology** - For recurring agent loops

Each methodology is documented with operational principles in the `references/` directory.

## Principles

**Accuracy over certainty:**
- When uncertain, present options with tradeoffs
- Clearly distinguish between known facts and recommendations
- Provide confidence levels for estimates

**Pragmatic progression:**
- Start with high-impact, low-effort improvements
- Stage changes to minimize risk
- Design for iteration and improvement

**Human-in-the-loop:**
- Always define escalation points
- Design handoffs for ambiguous or high-stakes decisions
- Maintain human oversight for autonomous operations

**State consistency:**
- Prioritize STATE.md as source of truth
- Implement drift detection and prevention
- Design for distributed state consistency

---

**Version:** 1.0.0  
**Last Updated:** 2026-08-11  
**Based on:** cobusgreyling/loop-engineering research and patterns
