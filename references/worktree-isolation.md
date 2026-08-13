# Worktree Isolation and Parallel Execution Framework

## Overview

This reference provides comprehensive guidance on implementing git worktree isolation for parallel loop operations, preventing collisions between concurrent automated fix attempts.

## Worktree Isolation Fundamentals

### What is Worktree Isolation?

Worktree isolation creates separate working directories for each parallel loop operation, ensuring that concurrent automation attempts don't interfere with each other or with the main development workflow.

### Benefits

**1. Collision Prevention:**
- No conflicting file modifications
- Separate branch contexts
- Isolated test environments

**2. Parallel Processing:**
- Multiple loops can run simultaneously
- Independent execution contexts
- Scalable automation

**3. Safety:**
- Main branch protection
- Rollback capability
- Clean isolation boundaries

**4. Verification:**
- Separate testing environments
- Independent validation
- Clear success/failure indication

## Worktree Architecture

### Directory Structure

```
.repository/
├── main/                    # Main working tree
├── worktrees/
│   ├── loop-daily-triage/   # Daily triage loop worktree
│   ├── loop-pr-watch/       # PR babysitter loop worktree
│   ├── loop-ci-sweep/       # CI sweeper loop worktree
│   └── temp-ops/           # Temporary operation worktrees
└── shared/                 # Shared state and cache
```

### Worktree Lifecycle

**1. Creation Phase:**
```bash
# Create new worktree
git worktree add ../worktrees/loop-operation feature/loop-operation-$(date +%s)

# Initialize worktree
cd ../worktrees/loop-operation
npm install
npm run build
```

**2. Execution Phase:**
```bash
# Execute operations in isolated environment
cd ../worktrees/loop-operation
git checkout loop-operation-branch
# Perform automated operations
```

**3. Verification Phase:**
```bash
# Run tests and verifications
npm test
npm run verify
```

**4. Cleanup Phase:**
```bash
# Cleanup after success or failure
git worktree remove ../worktrees/loop-operation
```

## Isolation Strategies

### 1. Complete Isolation

**Description:**
Each loop operates in its own worktree with no shared state.

**Implementation:**
```typescript
async function createIsolatedWorktree(loopId: string) {
  const worktreePath = `../worktrees/${loopId}`;
  const branchName = `loop/${loopId}-${Date.now()}`;

  // Create worktree
  await exec(`git worktree add ${worktreePath} -b ${branchName}`);

  // Initialize environment
  await initializeEnvironment(worktreePath);

  return {
    path: worktreePath,
    branch: branchName,
    createdAt: new Date()
  };
}
```

**Use Cases:**
- Independent loop operations
- Testing and experimentation
- High-risk operations

### 2. Shared State Isolation

**Description:**
Worktrees share certain state (cache, configuration) while maintaining execution isolation.

**Implementation:**
```typescript
async function createSharedStateWorktree(loopId: string) {
  const worktreePath = `../worktrees/${loopId}`;
  const branchName = `loop/${loopId}-${Date.now()}`;

  await exec(`git worktree add ${worktreePath} -b ${branchName}`);

  // Link shared state
  await linkSharedCache(worktreePath);
  await linkSharedConfig(worktreePath);

  return {
    path: worktreePath,
    branch: branchName,
    sharedState: true
  };
}
```

**Use Cases:**
- Loops needing shared context
- Cost optimization
- Coordinated operations

### 3. Hierarchical Isolation

**Description:**
Worktrees organized in hierarchical structure with parent-child relationships.

**Implementation:**
```typescript
async function createHierarchicalWorktree(parentLoopId: string, childLoopId: string) {
  const parentWorktree = `../worktrees/${parentLoopId}`;
  const childWorktree = `${parentWorktree}/${childLoopId}`;

  await exec(`git worktree add ${childWorktree} -b loop/${childLoopId}`);

  return {
    path: childWorktree,
    parent: parentLoopId,
    type: 'child'
  };
}
```

**Use Cases:**
- Dependent operations
- Nested loops
- Complex workflows

## Verifier Gates

### Gate Types

**1. Pre-Execution Gate:**
```typescript
async function preExecutionVerifier(worktree: WorktreeInfo): Promise<VerificationResult> {
  const checks = [
    checkWorktreeHealth(worktree),
    checkDependencies(worktree),
    checkConfiguration(worktree),
    checkResourceAvailability(worktree)
  ];

  const results = await Promise.all(checks);

  return {
    passed: results.every(r => r.passed),
    checks: results,
    timestamp: new Date()
  };
}
```

**2. Post-Execution Gate:**
```typescript
async function postExecutionVerifier(worktree: WorktreeInfo, operation: Operation): Promise<VerificationResult> {
  const checks = [
    checkOperationSuccess(worktree, operation),
    checkNoSideEffects(worktree),
    checkTestsPass(worktree),
    checkCleanState(worktree)
  ];

  const results = await Promise.all(checks);

  return {
    passed: results.every(r => r.passed),
    checks: results,
    timestamp: new Date()
  };
}
```

**3. Cleanup Gate:**
```typescript
async function cleanupVerifier(worktree: WorktreeInfo): Promise<VerificationResult> {
  const checks = [
    checkNoUncommittedChanges(worktree),
    checkBranchesCleaned(worktree),
    checkResourcesReleased(worktree),
    checkNoArtifacts(worktree)
  ];

  const results = await Promise.all(checks);

  return {
    passed: results.every(r => r.passed),
    checks: results,
    timestamp: new Date()
  };
}
```

### Gate Enforcement

**Strict Mode:**
```typescript
async function executeWithStrictGates(operation: Operation, worktree: WorktreeInfo) {
  // Pre-execution verification
  const preResult = await preExecutionVerifier(worktree);
  if (!preResult.passed) {
    throw new Error('Pre-execution verification failed');
  }

  // Execute operation
  await executeOperation(operation, worktree);

  // Post-execution verification
  const postResult = await postExecutionVerifier(worktree, operation);
  if (!postResult.passed) {
    await rollbackWorktree(worktree);
    throw new Error('Post-execution verification failed');
  }

  // Cleanup verification
  const cleanupResult = await cleanupVerifier(worktree);
  if (!cleanupResult.passed) {
    await manualCleanupRequired(worktree);
  }
}
```

**Lenient Mode:**
```typescript
async function executeWithLenientGates(operation: Operation, worktree: WorktreeInfo) {
  // Pre-execution verification (warnings only)
  const preResult = await preExecutionVerifier(worktree);
  if (!preResult.passed) {
    console.warn('Pre-execution warnings:', preResult.checks);
  }

  // Execute operation
  await executeOperation(operation, worktree);

  // Post-execution verification (warnings only)
  const postResult = await postExecutionVerifier(worktree, operation);
  if (!postResult.passed) {
    console.warn('Post-execution warnings:', postResult.checks);
  }

  // Always cleanup
  await cleanupWorktree(worktree);
}
```

## Collision Prevention

### Collision Detection

**1. File-Level Detection:**
```typescript
async function detectFileCollisions(worktrees: WorktreeInfo[]): Promise<Collision[]> {
  const collisions = [];
  const fileMap = new Map<string, string[]>();

  // Track file modifications
  for (const worktree of worktrees) {
    const modifiedFiles = await getModifiedFiles(worktree);
    for (const file of modifiedFiles) {
      if (!fileMap.has(file)) {
        fileMap.set(file, []);
      }
      fileMap.get(file)!.push(worktree.id);
    }
  }

  // Find collisions
  for (const [file, worktreeIds] of fileMap) {
    if (worktreeIds.length > 1) {
      collisions.push({
        type: 'file',
        resource: file,
        worktrees: worktreeIds,
        severity: 'high'
      });
    }
  }

  return collisions;
}
```

**2. Branch-Level Detection:**
```typescript
async function detectBranchCollisions(worktrees: WorktreeInfo[]): Promise<Collision[]> {
  const branchMap = new Map<string, string[]>();

  for (const worktree of worktrees) {
    const branch = await getCurrentBranch(worktree);
    if (!branchMap.has(branch)) {
      branchMap.set(branch, []);
    }
    branchMap.get(branch)!.push(worktree.id);
  }

  const collisions = [];
  for (const [branch, worktreeIds] of branchMap) {
    if (worktreeIds.length > 1) {
      collisions.push({
        type: 'branch',
        resource: branch,
        worktrees: worktreeIds,
        severity: 'medium'
      });
    }
  }

  return collisions;
}
```

### Collision Resolution

**1. Priority-Based Resolution:**
```typescript
async function resolveByPriority(collisions: Collision[]): Promise<void> {
  // Sort by priority
  const sortedCollisions = collisions.sort((a, b) => {
    return getCollisionPriority(b) - getCollisionPriority(a);
  });

  // Resolve highest priority first
  for (const collision of sortedCollisions) {
    const winner = selectWinner(collision);
    await pauseLosers(collision, winner);
    await allowWinner(collision, winner);
  }
}
```

**2. Sequential Resolution:**
```typescript
async function resolveSequentially(collisions: Collision[]): Promise<void> {
  for (const collision of collisions) {
    // Pause all affected worktrees
    await pauseWorktrees(collision.worktrees);

    // Execute sequentially by priority
    const sorted = sortByPriority(collision.worktrees);
    for (const worktree of sorted) {
      await resumeWorktree(worktree);
      await waitForCompletion(worktree);
      await pauseWorktree(worktree);
    }

    // Resume all worktrees
    await resumeWorktrees(collision.worktrees);
  }
}
```

## Worktree Management

### Creation Management

**Smart Worktree Creation:**
```typescript
async function createSmartWorktree(config: WorktreeConfig): Promise<WorktreeInfo> {
  // Check for existing compatible worktree
  const existing = await findCompatibleWorktree(config);
  if (existing) {
    return reuseWorktree(existing, config);
  }

  // Create new worktree
  const worktree = await createWorktree(config);

  // Initialize environment
  await initializeWorktree(worktree);

  // Register worktree
  await registerWorktree(worktree);

  return worktree;
}
```

### Cleanup Management

**Automatic Cleanup:**
```typescript
async function autoCleanupWorktrees(): Promise<void> {
  const worktrees = await listWorktrees();

  for (const worktree of worktrees) {
    // Cleanup if older than threshold
    if (isWorktreeOld(worktree, MAX_AGE)) {
      await cleanupWorktree(worktree);
    }

    // Cleanup if completed
    if (isWorktreeCompleted(worktree)) {
      await cleanupWorktree(worktree);
    }

    // Cleanup if failed
    if (isWorktreeFailed(worktree)) {
      await cleanupFailedWorktree(worktree);
    }
  }
}
```

**Failed Cleanup:**
```typescript
async function cleanupFailedWorktree(worktree: WorktreeInfo): Promise<void> {
  // Capture state for analysis
  await captureFailedState(worktree);

  // Force cleanup worktree
  await exec(`git worktree remove --force ${worktree.path}`);

  // Cleanup branch if needed
  if (await branchExists(worktree.branch)) {
    await exec(`git branch -D ${worktree.branch}`);
  }

  // Log failure
  await logWorktreeFailure(worktree);
}
```

## Monitoring and Status

### Worktree Status Tracking

```typescript
interface WorktreeStatus {
  id: string;
  path: string;
  branch: string;
  status: 'initializing' | 'active' | 'verifying' | 'completed' | 'failed' | 'cleaning';
  createdAt: Date;
  lastActivity: Date;
  resourceUsage: ResourceUsage;
  operationStatus?: OperationStatus;
}

async function getWorktreeStatus(worktreeId: string): Promise<WorktreeStatus> {
  const worktree = await getWorktree(worktreeId);

  return {
    id: worktree.id,
    path: worktree.path,
    branch: worktree.branch,
    status: determineStatus(worktree),
    createdAt: worktree.createdAt,
    lastActivity: await getLastActivity(worktree),
    resourceUsage: await getResourceUsage(worktree),
    operationStatus: await getOperationStatus(worktree)
  };
}
```

### Health Monitoring

```typescript
async function checkWorktreeHealth(worktree: WorktreeInfo): Promise<HealthStatus> {
  const checks = [
    checkDiskSpace(worktree),
    checkMemoryUsage(worktree),
    checkProcessStatus(worktree),
    checkGitStatus(worktree)
  ];

  const results = await Promise.all(checks);

  return {
    healthy: results.every(r => r.healthy),
    checks: results,
    timestamp: new Date()
  };
}
```

## Best Practices

### Worktree Naming Conventions

**Format:** `loop-{pattern}-{operation}-{timestamp}`

**Examples:**
- `loop-daily-triage-1699234567`
- `loop-pr-babysitter-review-1699234568`
- `loop-ci-sweep-cleanup-1699234569`

### Resource Management

**1. Disk Space:**
- Monitor worktree directory sizes
- Cleanup old worktrees regularly
- Set size limits per worktree

**2. Memory:**
- Limit concurrent worktrees
- Monitor memory usage
- Cleanup after completion

**3. Process Management:**
- Track processes per worktree
- Cleanup orphaned processes
- Monitor CPU usage

## Implementation Example

### Complete Worktree Manager

```typescript
class WorktreeManager {
  private worktrees = new Map<string, WorktreeInfo>();
  private collisionDetector: CollisionDetector;
  private verifier: VerifierGate;

  async createWorktree(config: WorktreeConfig): Promise<WorktreeInfo> {
    // Check for collisions
    const collisions = await this.collisionDetector.detect();
    if (collisions.length > 0) {
      await this.collisionDetector.resolve(collisions);
    }

    // Create worktree
    const worktree = await createSmartWorktree(config);

    // Verify worktree
    const verification = await this.verifier.preExecution(worktree);
    if (!verification.passed) {
      await this.cleanupWorktree(worktree);
      throw new Error('Worktree verification failed');
    }

    // Register worktree
    this.worktrees.set(worktree.id, worktree);

    return worktree;
  }

  async executeInWorktree(worktreeId: string, operation: Operation): Promise<void> {
    const worktree = this.worktrees.get(worktreeId);
    if (!worktree) {
      throw new Error('Worktree not found');
    }

    try {
      // Execute operation
      await executeOperation(operation, worktree);

      // Verify result
      const verification = await this.verifier.postExecution(worktree, operation);
      if (!verification.passed) {
        await this.rollbackWorktree(worktree);
        throw new Error('Operation verification failed');
      }

      // Mark completed
      worktree.status = 'completed';
    } catch (error) {
      worktree.status = 'failed';
      throw error;
    } finally {
      // Cleanup worktree
      await this.cleanupWorktree(worktree);
    }
  }

  private async cleanupWorktree(worktree: WorktreeInfo): Promise<void> {
    const verification = await this.verifier.cleanup(worktree);
    if (!verification.passed) {
      await manualCleanupRequired(worktree);
    } else {
      await autoCleanupWorktrees();
    }

    this.worktrees.delete(worktree.id);
  }

  private async rollbackWorktree(worktree: WorktreeInfo): Promise<void> {
    await exec(`git -C ${worktree.path} reset --hard`);
    await exec(`git -C ${worktree.path} clean -fd`);
  }
}
```

## References

- Based on loop-worktree CLI tool methodology
- Informed by git worktree best practices
- Influenced by parallel execution patterns
