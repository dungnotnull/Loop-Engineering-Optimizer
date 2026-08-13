# State Integrity and Drift Detection Methodology

## Overview

This reference provides comprehensive guidance on maintaining state consistency between STATE.md and LOOP.md, detecting drift, and preventing state inconsistencies in loop engineering operations.

## Understanding State Drift

### What is State Drift?

State drift occurs when the documented system state (STATE.md) becomes inconsistent with the actual implemented loop behavior (LOOP.md) or runtime reality.

### Types of Drift

**1. Content Drift:**
- Documentation says X, code does Y
- STATE.md describes feature not in LOOP.md
- LOOP.md implements undocumented behavior

**2. Structure Drift:**
- File organization changes not reflected
- New files added without documentation
- Deprecated files still documented

**3. Metadata Drift:**
- Timestamps outdated
- Version numbers inconsistent
- Status indicators wrong

**4. Missing File Drift:**
- Referenced files don't exist
- Documentation points to deleted resources
- Configuration files missing

### Drift Causes

**Common Causes:**
- Manual code changes without documentation updates
- Automated updates not reflected in STATE.md
- Team member coordination issues
- Emergency fixes without proper documentation
- Gradual accumulation of small changes
- Conflicting automated processes

## Drift Detection

### Automated Detection Methods

**1. File Comparison:**
```typescript
async function detectDrift(statePath, loopPath) {
  const stateContent = await readFile(statePath);
  const loopContent = await readFile(loopPath);

  return {
    contentDrift: compareContent(stateContent, loopContent),
    structureDrift: compareStructure(statePath, loopPath),
    metadataDrift: compareMetadata(stateContent, loopContent),
    missingFiles: checkReferencedFiles(stateContent)
  };
}
```

**2. Cross-Reference Validation:**
```typescript
async function validateReferences(statePath) {
  const stateContent = await readFile(statePath);
  const references = extractReferences(stateContent);

  const results = [];
  for (const ref of references) {
    const exists = await fileExists(ref.path);
    if (!exists) {
      results.push({
        type: 'missing-file',
        reference: ref,
        severity: 'error'
      });
    }
  }
  return results;
}
```

**3. Semantic Analysis:**
```typescript
async function semanticDriftDetection(statePath, loopPath) {
  const stateSemantics = await extractSemantics(statePath);
  const loopSemantics = await extractSemantics(loopPath);

  return compareSemantics(stateSemantics, loopSemantics);
}
```

### Detection Schedule

**Continuous Monitoring:**
- Real-time file watching
- Immediate drift detection
- Instant alerts

**Scheduled Checks:**
- Hourly for high-cadence loops
- Daily for normal operations
- Weekly for stable systems

**On-Demand Checks:**
- Before deployments
- After major changes
- During reviews

### Detection Rules

**Severity Levels:**

**Critical (Immediate Action):**
- Security implications
- Data loss risks
- Complete system failure potential

**High (Same Day):**
- Functional discrepancies
- Performance impact
- User experience issues

**Medium (Within Week):**
- Documentation inaccuracies
- Minor functional differences
- Cosmetic inconsistencies

**Low (Backlog):**
- Typos and formatting
- Minor documentation gaps
- Nice-to-have improvements

**Drift Rules Example:**
```json
{
  "rules": [
    {
      "name": "security-policy-match",
      "type": "content",
      "severity": "critical",
      "pattern": "security.*policy",
      "action": "immediate-alert"
    },
    {
      "name": "loop-frequency-match",
      "type": "metadata",
      "severity": "high",
      "field": "frequency",
      "action": "daily-review"
    }
  ]
}
```

## Drift Resolution

### Resolution Strategies

**1. Source of Truth Approach:**
```typescript
async function resolveWithSourceOfTruth(drift, source) {
  switch (source) {
    case 'STATE.md':
      return updateLoopToMatchState(drift);
    case 'LOOP.md':
      return updateStateToMatchLoop(drift);
    case 'runtime':
      return updateBothToMatchRuntime(drift);
    default:
      return manualResolutionRequired(drift);
  }
}
```

**2. Merge Strategy:**
```typescript
async function mergeResolution(stateContent, loopContent) {
  const conflicts = detectConflicts(stateContent, loopContent);

  for (const conflict of conflicts) {
    const resolution = await resolveConflict(conflict);
    applyResolution(resolution);
  }

  return createMergedContent(stateContent, loopContent);
}
```

**3. Manual Review Process:**
```typescript
async function manualReviewProcess(drift) {
  // Create diff report
  const report = generateDriftReport(drift);

  // Request human review
  const decision = await requestReview(report);

  // Apply decision
  await applyDecision(decision);

  // Verify resolution
  await verifyDriftResolved(drift);
}
```

### Resolution Workflow

**1. Assessment Phase:**
- Identify drift type and severity
- Determine root cause
- Assess impact

**2. Decision Phase:**
- Choose resolution strategy
- Identify source of truth
- Plan resolution approach

**3. Execution Phase:**
- Apply resolution changes
- Update affected files
- Run verification checks

**4. Verification Phase:**
- Confirm drift resolved
- Check for new drift
- Update documentation

## Drift Prevention

### Prevention Strategies

**1. Automated Documentation Updates:**
```typescript
// Hook into automated processes
async function updateStateOnLoopChange(change) {
  const stateUpdate = generateStateUpdate(change);
  await appendToState(stateUpdate);
}
```

**2. Validation Gates:**
```typescript
async function validateBeforeCommit(changes) {
  const drift = await detectDrift('STATE.md', 'LOOP.md');
  if (drift.hasDrift) {
    throw new Error('Commit blocked: State drift detected');
  }
}
```

**3. Synchronized Updates:**
```typescript
async function synchronizedUpdate(stateChange, loopChange) {
  await transactionalUpdate([
    updateFile('STATE.md', stateChange),
    updateFile('LOOP.md', loopChange)
  ]);
}
```

### Prevention Mechanisms

**1. Pre-Commit Hooks:**
```bash
#!/bin/bash
# Check for drift before commit
npm run detect-drift
if [ $? -ne 0 ]; then
  echo "Commit blocked: State drift detected"
  exit 1
fi
```

**2. CI/CD Integration:**
```yaml
# Check for drift in CI
- name: Check state drift
  run: npm run detect-drift
  continue-on-error: false
```

**3. Periodic Audits:**
```typescript
// Schedule regular drift checks
schedule('weekly', async () => {
  const drift = await detectDrift('STATE.md', 'LOOP.md');
  if (drift.hasDrift) {
    await notifyTeam(drift);
    await createTicket(drift);
  }
});
```

## State Synchronization

### Sync Strategies

**1. Pull Sync:**
```typescript
async function pullSync(loopPath) {
  const loopReality = await extractLoopReality(loopPath);
  await updateStateToMatch(loopReality);
}
```

**2. Push Sync:**
```typescript
async function pushSync(statePath, loopPath) {
  const stateSpec = await readStateSpec(statePath);
  await updateLoopToMatch(stateSpec);
}
```

**3. Bidirectional Sync:**
```typescript
async function bidirectionalSync(statePath, loopPath) {
  const drift = await detectDrift(statePath, loopPath);

  const stateChanges = await extractStateChanges(drift);
  const loopChanges = await extractLoopChanges(drift);

  await applySync([
    updateFile(statePath, stateChanges),
    updateFile(loopPath, loopChanges)
  ]);
}
```

### Sync Automation

**Automated Sync Configuration:**
```json
{
  "sync": {
    "mode": "bidirectional",
    "frequency": "daily",
    "conflictResolution": "state-wins",
    "backup": true,
    "verification": true
  }
}
```

**Sync Process:**
```typescript
async function automatedSync(config) {
  // Create backup
  if (config.backup) {
    await createBackup();
  }

  // Detect drift
  const drift = await detectDrift('STATE.md', 'LOOP.md');

  // Resolve conflicts
  const resolution = await resolveConflicts(drift, config.conflictResolution);

  // Apply resolution
  await applyResolution(resolution);

  // Verify sync
  if (config.verification) {
    await verifySync();
  }
}
```

## Monitoring and Alerting

### Drift Monitoring

**Key Metrics:**
- Drift frequency over time
- Drift types distribution
- Resolution time
- Recurring drift patterns

**Dashboard Configuration:**
```typescript
const driftDashboard = {
  metrics: [
    'drift_count',
    'drift_severity',
    'resolution_time',
    'recurrence_rate'
  ],
  alerts: [
    { threshold: 5, severity: 'warning', message: 'Multiple drifts detected' },
    { threshold: 1, severity: 'critical', filter: { type: 'security' } }
  ]
};
```

### Alert Configuration

**Alert Levels:**

**Immediate Alerts:**
- Critical drift detected
- Security-related drift
- System-blocking drift

**Daily Digest:**
- All drifts detected
- Resolution status
- Trend analysis

**Weekly Summary:**
- Drift patterns
- Prevention recommendations
- Process improvements

## Best Practices

### State Management Best Practices

**1. Single Source of Truth:**
- STATE.md is the specification
- LOOP.md reflects implementation
- Runtime should match both

**2. Update Discipline:**
- Update STATE.md before LOOP.md
- Document changes immediately
- Review updates regularly

**3. Change Management:**
- All changes through PRs
- Drift checks in CI/CD
- Peer review for state changes

**4. Documentation Standards:**
- Clear, concise descriptions
- Version information
- Change timestamps
- Responsibility attribution

## Troubleshooting

### Common Drift Issues

**Issue 1: Recurring Drift**
**Symptoms:** Same drift keeps occurring
**Solutions:**
- Identify root cause
- Fix prevention mechanism
- Update automation
- Train team members

**Issue 2: Unresolvable Drift**
**Symptoms:** Can't determine source of truth
**Solutions:**
- Consult team consensus
- Review project goals
- Make explicit decision
- Document rationale

**Issue 3: Performance Impact**
**Symptoms:** Drift detection slowing operations
**Solutions:**
- Optimize detection frequency
- Use selective checking
- Implement caching
- Parallelize checks

## Implementation Example

### Complete Drift Management System

```typescript
class DriftManager {
  private detector: DriftDetector;
  private resolver: DriftResolver;
  private preventer: DriftPreventer;
  private monitor: DriftMonitor;

  constructor(config: DriftManagerConfig) {
    this.detector = new DriftDetector(config.detection);
    this.resolver = new DriftResolver(config.resolution);
    this.preventer = new DriftPreventer(config.prevention);
    this.monitor = new DriftMonitor(config.monitoring);
  }

  async runCycle(): Promise<void> {
    // Detect drift
    const drift = await this.detector.detect();

    if (drift.hasDrift) {
      // Alert team
      await this.monitor.alert(drift);

      // Resolve drift
      const resolution = await this.resolver.resolve(drift);

      // Update prevention
      await this.preventer.updateStrategy(drift, resolution);
    }

    // Update monitoring
    await this.monitor.updateMetrics(drift);
  }

  async startContinuousMonitoring(): Promise<void> {
    schedule('hourly', () => this.runCycle());
  }
}
```

## References

- Based on loop-sync CLI tool methodology
- Informed by distributed systems consistency (Lamport, Brewer)
- Influenced by state management best practices (Parnas)
