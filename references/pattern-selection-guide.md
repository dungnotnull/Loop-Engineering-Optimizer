# Pattern Selection Guide for Loop Engineering

## Overview

This reference provides a comprehensive framework for selecting the appropriate loop engineering pattern based on team cadence, risk tolerance, and operational requirements.

## Pattern Options

### 1. Daily Triage Pattern

**Description:**
A daily review and categorization workflow where the AI agent examines incoming issues, pull requests, or code changes and organizes them for human review.

**Best For:**
- Teams with daily workflow rhythm
- Medium to high volume of incoming work
- Organizations needing structured review processes
- Teams wanting to maintain control while leveraging automation

**Cadence:** Daily (typically morning or evening)

**Autonomy Level:** L1 (Report-only) or L2 (Auto-fix for clear cases)

**Complexity:** Medium

**Implementation:**
1. **Trigger:** Scheduled cron job (e.g., 9 AM daily)
2. **Scope:** Scan issues, PRs, recent commits
3. **Action:** Categorize, prioritize, label
4. **Verifier:** Human reviews categories
5. **Output:** Structured report for team review

**Estimated Cost:**
- Setup: Low (2-4 hours configuration)
- Recurring: $10-30/month (depends on repository size)

**Prerequisites:**
- Repository with regular activity
- Defined categorization scheme
- Team availability for daily review

**Expected Outcomes:**
- Reduced manual triage time
- Consistent categorization
- Faster response to critical items
- Improved visibility of work inflow

**Risks & Mitigations:**
- Risk: Inconsistent categorization
  - Mitigation: Regular review and feedback
- Risk: Missed edge cases
  - Mitigation: Human verification step
- Risk: Category drift
  - Mitigation: Periodic category review

### 2. PR Babysitter Pattern

**Description:**
Continuous monitoring of pull requests with automated checks, validation, and gentle nudges for best practices or stalled reviews.

**Best For:**
- Teams with active PR workflow
- Organizations needing quality gates
- Teams wanting to reduce review friction
- Projects with multiple contributors

**Cadence:** Continuous (every 10-15 minutes)

**Autonomy Level:** L1 (Report-only) or L2 (Auto-comment)

**Complexity:** Medium-High

**Implementation:**
1. **Trigger:** PR events (opened, updated, commented)
2. **Scope:** PR metadata, diff, checks
3. **Action:** Validate, check status, comment if needed
4. **Verifier:** Reviewer actions or CI results
5. **Output:** PR comments, status checks, notifications

**Estimated Cost:**
- Setup: Medium (4-8 hours configuration)
- Recurring: $30-80/month (depends on PR volume)

**Prerequisites:**
- GitHub/GitLab integration
- CI pipeline integration
- Defined PR policies
- Team consensus on automation scope

**Expected Outcomes:**
- Faster PR feedback cycles
- Consistent quality checks
- Reduced reviewer burden
- Earlier issue detection

**Risks & Mitigations:**
- Risk: Noisy automated comments
  - Mitigation: Careful rule design and feedback loops
- Risk: False positives in checks
  - Mitigation: Human override mechanisms
- Risk: Team annoyance
  - Mitigation: Gradual rollout with opt-in

### 3. CI Sweeper Pattern

**Description:**
Automated cleanup and optimization of CI pipelines, test results, and development artifacts to maintain pipeline health and performance.

**Best For:**
- Teams with complex CI/CD pipelines
- Organizations experiencing pipeline bloat
- DevOps-focused teams
- Projects with frequent builds

**Cadence:** Hourly or on-demand

**Autonomy Level:** L1 (Report) or L2 (Auto-fix)

**Complexity:** High

**Implementation:**
1. **Trigger:** Scheduled (hourly) or manual
2. **Scope:** CI runs, artifacts, logs, test results
3. **Action:** Analyze, cleanup, optimize
4. **Verifier:** CI health metrics, build success rates
5. **Output:** Cleanup reports, optimization suggestions

**Estimated Cost:**
- Setup: High (8-16 hours including CI analysis)
- Recurring: $20-60/month (depends on CI activity)

**Prerequisites:**
- CI/CD pipeline access
- Artifact storage management
- Performance baselines
- Cleanup policies defined

**Expected Outcomes:**
- Improved CI performance
- Reduced storage costs
- Faster pipeline execution
- Better resource utilization

**Risks & Mitigations:**
- Risk: Overly aggressive cleanup
  - Mitigation: Conservative rules with verification
- Risk: Breaking build dependencies
  - Mitigation: Dependency analysis before cleanup
- Risk: Performance regression
  - Mitigation: Pre- and post-cleanup metrics

## Decision Framework

### Step 1: Assess Team Cadence

**Continuous (24/7):**
- Consider: PR Babysitter
- Reason: Real-time monitoring aligns with continuous workflow

**Hourly:**
- Consider: CI Sweeper or PR Babysitter
- Reason: Regular checks fit with frequent updates

**Daily:**
- Consider: Daily Triage
- Reason: Daily workflow maps to daily review cycle

**On-Demand:**
- Consider: Any pattern with manual trigger
- Reason: Flexibility for irregular workflows

### Step 2: Evaluate Risk Tolerance

**Low Risk Tolerance (report-only first):**
- Start with L1 autonomy for any pattern
- Focus on visibility and reporting
- Gradual escalation to L2 after validation

**Medium Risk Tolerance:**
- Mix of L1 and L2 autonomy
- L1 for ambiguous cases, L2 for clear patterns
- Human verification gates

**High Risk Tolerance:**
- L2 autonomy appropriate for most operations
- Clear rollback procedures
- Comprehensive monitoring

### Step 3: Match Use Case

| Use Case | Recommended Pattern | Autonomy | Reasoning |
|----------|-------------------|----------|-----------|
| Issue management | Daily Triage | L1→L2 | Categorization is safe to automate with verification |
| PR review assistance | PR Babysitter | L1 | Feedback should be advisory initially |
| CI maintenance | CI Sweeper | L1→L2 | Cleanup can be automated with appropriate safeguards |
| Code quality checks | PR Babysitter | L1 | Quality decisions require human judgment |
| Performance optimization | CI Sweeper | L2 | Performance optimizations can be measured and reverted |
| Documentation updates | Daily Triage | L2 | Doc updates are low-risk and high-benefit |

### Step 4: Consider Constraints

**Budget Constraints:**
- Lower cost: Daily Triage (less frequent)
- Higher cost: PR Babysitter (continuous monitoring)

**Time Constraints:**
- Limited setup time: Daily Triage (simplest)
- Available setup time: CI Sweeper (most complex)

**Team Size:**
- Small teams: Daily Triage or PR Babysitter
- Larger teams: Any pattern, scale accordingly

**Team Expertise:**
- Less DevOps experience: Daily Triage
- More DevOps experience: CI Sweeper

## Selection Algorithm

### Scoring System

Score each pattern based on these criteria:

1. **Cadence Match** (0-3 points)
   - 3: Perfect match
   - 2: Good match
   - 1: Acceptable
   - 0: Poor match

2. **Risk Alignment** (0-3 points)
   - 3: Perfect alignment
   - 2: Good alignment
   - 1: Acceptable
   - 0: Poor alignment

3. **Use Case Fit** (0-3 points)
   - 3: Perfect fit
   - 2: Good fit
   - 1: Acceptable
   - 0: Poor fit

4. **Constraint Satisfaction** (0-1 point)
   - 1: All constraints satisfied
   - 0: Any constraint violated

### Decision Process

1. Score each pattern using the scoring system
2. Select pattern with highest total score
3. If tie exists, choose based on:
   - Lower complexity for first implementation
   - Better long-term scaling potential
   - Team preference

### Example Decision

**Requirements:**
- Team cadence: Daily
- Risk tolerance: Medium
- Use case: Issue management
- Constraints: Budget <$50/month

**Scoring:**

**Daily Triage:**
- Cadence Match: 3 (perfect)
- Risk Alignment: 2 (L1→L2 fits medium)
- Use Case Fit: 3 (perfect for issues)
- Constraint Satisfaction: 1 (within budget)
- **Total: 9**

**PR Babysitter:**
- Cadence Match: 1 (continuous vs daily)
- Risk Alignment: 2 (L1 fits medium)
- Use Case Fit: 1 (not ideal for issues)
- Constraint Satisfaction: 0 (may exceed budget)
- **Total: 4**

**CI Sweeper:**
- Cadence Match: 0 (hourly vs daily)
- Risk Alignment: 1 (higher automation)
- Use Case Fit: 0 (not for issues)
- Constraint Satisfaction: 0 (wrong use case)
- **Total: 1**

**Decision:** Daily Triage (9 points) is the clear winner.

## Implementation Roadmap

### Phase 1: Foundation (Week 1)
- Select pattern using this guide
- Document decision rationale
- Set up basic infrastructure
- Configure initial triggers

### Phase 2: L1 Implementation (Week 2-3)
- Implement with report-only autonomy
- Set up verification gates
- Test with real scenarios
- Gather feedback

### Phase 3: L2 Graduation (Week 4+)
- Analyze L1 performance
- Identify safe automation targets
- Gradually enable L2 autonomy
- Monitor and adjust

## Pattern Evolution

### Starting with Daily Triage

**Evolution Path:**
1. Daily Triage → Add PR monitoring → PR Babysitter hybrid
2. Daily Triage → Increase frequency → Hourly Triage
3. Daily Triage → Add automation → L2 Daily Triage

### Starting with PR Babysitter

**Evolution Path:**
1. PR Babysitter → Add CI monitoring → CI Sweeper hybrid
2. PR Babysitter → Expand scope → Full DevOps Assistant
3. PR Babysitter → Increase automation → L2 PR Babysitter

### Starting with CI Sweeper

**Evolution Path:**
1. CI Sweeper → Add PR checks → PR Babysitter hybrid
2. CI Sweeper → Expand scope → Infrastructure Optimization
3. CI Sweeper → Increase automation → L2 CI Sweeper

## Common Pattern Combinations

### Triage + Babysitter
- **Use Case:** Teams managing both issues and PRs
- **Implementation:** Separate loops or unified with conditional logic
- **Benefits:** Comprehensive coverage of development workflow

### Babysitter + Sweeper
- **Use Case:** Teams with active CI and PR workflows
- **Implementation:** Coordinated loops with shared context
- **Benefits:** End-to-end development pipeline automation

### All Three Patterns
- **Use Case:** Mature teams wanting comprehensive automation
- **Implementation:** Orchestrated loops with clear boundaries
- **Benefits:** Maximum automation coverage
- **Complexity:** High (requires careful coordination)

## Troubleshooting Pattern Selection

### Pattern Not Working as Expected

**Symptoms:**
- Poor quality output
- Team resistance
- Cost overruns

**Diagnostic Steps:**
1. Verify pattern matches actual team workflow
2. Check if autonomy level is appropriate
3. Review if constraints have changed
4. Assess if team needs have evolved

**Solutions:**
- Adjust pattern configuration
- Modify autonomy level
- Consider pattern switch
- Add custom modifications

### Team Resistance to Pattern

**Common Causes:**
- Insufficient communication
- Perceived loss of control
- Poor initial results
- Cultural mismatch

**Mitigation Strategies:**
- Involve team in selection process
- Start with L1 autonomy
- Quick wins and early successes
- Clear escalation paths

## References

- Based on loop-engineering pattern primitives
- Informed by DevOps acceleration patterns (Forsgren et al.)
- Influenced by continuous delivery practices (Humble & Farley)
- Inspired by automation staging principles (Kim et al.)
