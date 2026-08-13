/**
 * State Synchronization Hooks for Loop Engineering
 *
 * Provides hooks for managing state synchronization events,
 * drift detection, and state consistency operations.
 *
 * @module hooks/state-sync-hooks
 * @version 1.0.0
 */

export interface StateSyncContext {
  source: string;
  target: string;
  operation: 'detect-drift' | 'sync' | 'validate' | 'resolve';
  timestamp: Date;
  metadata: Record<string, unknown>;
}

export interface DriftDetectionResult {
  hasDrift: boolean;
  drifts: DriftItem[];
  summary: string;
}

export interface DriftItem {
  type: 'content' | 'structure' | 'metadata' | 'missing-file';
  file: string;
  expected?: string;
  actual?: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

export interface StateSyncResult {
  success: boolean;
  synced: boolean;
  driftsResolved: number;
  errors?: string[];
}

export type StateSyncHook = (context: StateSyncContext) => Promise<StateSyncResult>;

/**
 * Hook registry for state synchronization
 */
class StateSyncHookRegistry {
  private hooks: Map<string, Set<StateSyncHook>> = new Map();

  register(event: string, hook: StateSyncHook): void {
    if (!this.hooks.has(event)) {
      this.hooks.set(event, new Set());
    }
    this.hooks.get(event)!.add(hook);
  }

  unregister(event: string, hook: StateSyncHook): void {
    const eventHooks = this.hooks.get(event);
    if (eventHooks) {
      eventHooks.delete(hook);
      if (eventHooks.size === 0) {
        this.hooks.delete(event);
      }
    }
  }

  async execute(event: string, context: StateSyncContext): Promise<StateSyncResult[]> {
    const eventHooks = this.hooks.get(event);
    if (!eventHooks) {
      return [];
    }

    const results: StateSyncResult[] = [];
    const hookPromises = Array.from(eventHooks).map(async (hook) => {
      try {
        return await hook(context);
      } catch (error) {
        return {
          success: false,
          synced: false,
          driftsResolved: 0,
          errors: [error instanceof Error ? error.message : String(error)]
        };
      }
    });

    const hookResults = await Promise.allSettled(hookPromises);
    hookResults.forEach((result) => {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        results.push({
          success: false,
          synced: false,
          driftsResolved: 0,
          errors: [result.reason instanceof Error ? result.reason.message : String(result.reason)]
        });
      }
    });

    return results;
  }
}

// Singleton instance
export const stateSyncHooks = new StateSyncHookRegistry();

// Standard state sync events
export const STATE_SYNC_EVENTS = {
  BEFORE_DRIFT_DETECTION: 'before:drift:detection',
  AFTER_DRIFT_DETECTION: 'after:drift:detection',
  BEFORE_SYNC: 'before:sync',
  AFTER_SYNC: 'after:sync',
  BEFORE_VALIDATE: 'before:validate',
  AFTER_VALIDATE: 'after:validate',
  BEFORE_RESOLVE: 'before:resolve',
  AFTER_RESOLVE: 'after:resolve',
  ON_DRIFT_FOUND: 'on:drift:found',
  ON_SYNC_COMPLETE: 'on:sync:complete'
};

/**
 * Pre-defined state sync hooks
 */

export const createDriftDetectionHook = (
  detector: (context: StateSyncContext) => Promise<DriftDetectionResult>
): StateSyncHook => {
  return async (context: StateSyncContext) => {
    try {
      const result = await detector(context);

      if (result.hasDrift) {
        // Trigger drift found event
        await stateSyncHooks.execute(STATE_SYNC_EVENTS.ON_DRIFT_FOUND, {
          ...context,
          metadata: { ...context.metadata, driftDetectionResult: result }
        });
      }

      return {
        success: true,
        synced: false,
        driftsResolved: 0,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        synced: false,
        driftsResolved: 0,
        errors: [error instanceof Error ? error.message : String(error)]
      };
    }
  };
};

export const createStateComparisonHook = (
  compareFn: (source: string, target: string) => Promise<DriftItem[]>
): StateSyncHook => {
  return async (context: StateSyncContext) => {
    try {
      const drifts = await compareFn(context.source, context.target);

      return {
        success: true,
        synced: false,
        driftsResolved: drifts.length,
        data: { drifts }
      };
    } catch (error) {
      return {
        success: false,
        synced: false,
        driftsResolved: 0,
        errors: [error instanceof Error ? error.message : String(error)]
      };
    }
  };
};

export const createAutoResolveHook = (
  resolver: (drifts: DriftItem[]) => Promise<number>
): StateSyncHook => {
  return async (context: StateSyncContext) => {
    try {
      const drifts = context.metadata.drifts as DriftItem[] || [];
      const resolved = await resolver(drifts);

      return {
        success: true,
        synced: resolved > 0,
        driftsResolved: resolved,
        data: { resolvedCount: resolved }
      };
    } catch (error) {
      return {
        success: false,
        synced: false,
        driftsResolved: 0,
        errors: [error instanceof Error ? error.message : String(error)]
      };
    }
  };
};

export const createValidationHook = (
  validator: (context: StateSyncContext) => Promise<boolean>
): StateSyncHook => {
  return async (context: StateSyncContext) => {
    try {
      const isValid = await validator(context);

      return {
        success: true,
        synced: isValid,
        driftsResolved: 0,
        data: { validated: true, valid: isValid }
      };
    } catch (error) {
      return {
        success: false,
        synced: false,
        driftsResolved: 0,
        errors: [error instanceof Error ? error.message : String(error)]
      };
    }
  };
};

export const createBackupHook = (backupPath: string): StateSyncHook => {
  return async (context: StateSyncContext) => {
    try {
      // This is a placeholder - actual backup logic would be implemented
      // with file system operations to create backups before sync

      return {
        success: true,
        synced: false,
        driftsResolved: 0,
        data: { backedUp: true, backupPath }
      };
    } catch (error) {
      return {
        success: false,
        synced: false,
        driftsResolved: 0,
        errors: [error instanceof Error ? error.message : String(error)]
      };
    }
  };
};

/**
 * Utility function to create a comprehensive state sync pipeline
 */
export const createStateSyncPipeline = (
  detector: (context: StateSyncContext) => Promise<DriftDetectionResult>,
  resolver?: (drifts: DriftItem[]) => Promise<number>
) => {
  const detectHook = createDriftDetectionHook(detector);

  const hooks: StateSyncHook[] = [detectHook];

  if (resolver) {
    hooks.push(createAutoResolveHook(resolver));
  }

  return {
    async execute(context: StateSyncContext): Promise<StateSyncResult> {
      let totalResolved = 0;
      const allErrors: string[] = [];

      for (const hook of hooks) {
        const results = await hook(context);

        if (results.errors) {
          allErrors.push(...results.errors);
        }

        totalResolved += results.driftsResolved;

        if (results.data && 'hasDrift' in results.data && !(results.data as any).hasDrift) {
          break; // No drift found, no need to continue
        }
      }

      return {
        success: allErrors.length === 0,
        synced: totalResolved > 0,
        driftsResolved: totalResolved,
        errors: allErrors.length > 0 ? allErrors : undefined
      };
    }
  };
};

export default stateSyncHooks;
