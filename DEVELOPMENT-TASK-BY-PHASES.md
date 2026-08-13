# DEVELOPMENT-TASK-BY-PHASES.md — Loop Engineering (cobusgreyling/loop-engineering) Optimizer

This is the phased build plan for turning this scaffold into a working Claude Skill, following the skill-creator methodology (draft → test → evaluate → iterate → package).

## Phase 1 - Foundation
**Goal:** Understand the loop-engineering primitives and CLI surface

**Tasks:**
- [ ] Draft SKILL.md that reads LOOP.md, docs/primitives-matrix.md, and docs/QUICKSTART.md before recommending changes
- [ ] Build a reference map of the CLI tools (loop-init/doctor/audit/sync/cost/worktree/context/mcp-server)

## Phase 2 - Readiness Optimization
**Goal:** Raise the Loop Readiness Score

**Tasks:**
- [ ] Build a prioritized action-plan template derived from loop-audit --suggest output
- [ ] Add pattern-selection guide matched to team cadence (daily/10-15min/on-demand)

## Phase 3 - Cost & Autonomy Staging
**Goal:** Control spend and risk

**Tasks:**
- [ ] Build loop-cost interpretation and budget-planning guide per pattern/level
- [ ] Add L1-to-L2 staged-autonomy rollout checklist

## Phase 4 - State Integrity & Isolation
**Goal:** Prevent drift and collisions

**Tasks:**
- [ ] Build STATE.md/LOOP.md drift-detection and resolution workflow using loop-sync
- [ ] Build loop-worktree isolation-and-cleanup checklist for parallel fix attempts

## Phase 5 - Scaling & Testing
**Goal:** Validate and plan graduation to harness/fleet

**Tasks:**
- [ ] Test the optimization workflow on a sample daily-triage and pr-babysitter setup
- [ ] Build a harness-foundry / fleet-engineering graduation-readiness checklist
- [ ] Package and document, referencing the upstream repo for anything version-specific

## Final Step — Packaging

- [ ] Write the actual `SKILL.md` (name + description + body) based on the specification in `PROJECT-detail.md`
- [ ] Build any `references/`, `scripts/`, or `assets/` the skill needs
- [ ] Run the skill-creator evaluation loop (test prompts, review, iterate)
- [ ] Package the finished skill for distribution
