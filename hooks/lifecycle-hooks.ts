/**
 * Lifecycle Hooks for Loop Engineering Operations
 *
 * Provides hooks for managing the lifecycle of loop operations,
 * including initialization, execution, completion, and cleanup.
 *
 * @module hooks/lifecycle-hooks
 * @version 1.0.0
 */

export interface LifecycleContext {
  operationId: string;
  timestamp: Date;
  metadata: Record<string, unknown>;
}

export interface LifecycleHookResult {
  success: boolean;
  data?: unknown;
  error?: Error;
}

export type LifecycleHook = (context: LifecycleContext) => Promise<LifecycleHookResult>;

/**
 * Hook registry for lifecycle management
 */
class LifecycleHookRegistry {
  private hooks: Map<string, Set<LifecycleHook>> = new Map();

  /**
   * Register a hook for a specific lifecycle event
   */
  register(event: string, hook: LifecycleHook): void {
    if (!this.hooks.has(event)) {
      this.hooks.set(event, new Set());
    }
    this.hooks.get(event)!.add(hook);
  }

  /**
   * Unregister a hook from a specific lifecycle event
   */
  unregister(event: string, hook: LifecycleHook): void {
    const eventHooks = this.hooks.get(event);
    if (eventHooks) {
      eventHooks.delete(hook);
      if (eventHooks.size === 0) {
        this.hooks.delete(event);
      }
    }
  }

  /**
   * Execute all hooks registered for a specific event
   */
  async execute(event: string, context: LifecycleContext): Promise<LifecycleHookResult[]> {
    const eventHooks = this.hooks.get(event);
    if (!eventHooks) {
      return [];
    }

    const results: LifecycleHookResult[] = [];
    const hookPromises = Array.from(eventHooks).map(async (hook) => {
      try {
        return await hook(context);
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error : new Error(String(error))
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
          error: result.reason instanceof Error ? result.reason : new Error(String(result.reason))
        });
      }
    });

    return results;
  }

  /**
   * Get all registered events
   */
  getEvents(): string[] {
    return Array.from(this.hooks.keys());
  }

  /**
   * Get hook count for a specific event
   */
  getHookCount(event: string): number {
    return this.hooks.get(event)?.size ?? 0;
  }
}

// Singleton instance
export const lifecycleHooks = new LifecycleHookRegistry();

// Standard lifecycle events
export const LIFECYCLE_EVENTS = {
  BEFORE_AUDIT: 'before:audit',
  AFTER_AUDIT: 'after:audit',
  BEFORE_SYNC: 'before:sync',
  AFTER_SYNC: 'after:sync',
  BEFORE_WORKTREE_CREATE: 'before:worktree:create',
  AFTER_WORKTREE_CREATE: 'after:worktree:create',
  BEFORE_WORKTREE_CLEANUP: 'before:worktree:cleanup',
  AFTER_WORKTREE_CLEANUP: 'after:worktree:cleanup',
  BEFORE_COST_CALCULATION: 'before:cost:calculation',
  AFTER_COST_CALCULATION: 'after:cost:calculation',
  ON_ERROR: 'on:error',
  ON_COMPLETE: 'on:complete'
};

/**
 * Pre-defined hooks for common operations
 */

export const createLoggingHook = (prefix: string): LifecycleHook => {
  return async (context: LifecycleContext) => {
    console.log(`[${prefix}] Operation: ${context.operationId} at ${context.timestamp.toISOString()}`);
    console.log(`[${prefix}] Metadata:`, JSON.stringify(context.metadata, null, 2));
    return { success: true, data: { logged: true } };
  };
};

export const createMetricsHook = (metricsCollector: MetricsCollector): LifecycleHook => {
  return async (context: LifecycleContext) => {
    metricsCollector.recordOperation(context.operationId, context.timestamp);
    return { success: true, data: { recorded: true } };
  };
};

export const createValidationHook = (validator: (context: LifecycleContext) => boolean): LifecycleHook => {
  return async (context: LifecycleContext) => {
    const isValid = validator(context);
    if (!isValid) {
      throw new Error(`Validation failed for operation ${context.operationId}`);
    }
    return { success: true, data: { validated: true } };
  };
};

export const createRetryHook = (maxRetries: number, delay: number): LifecycleHook => {
  return async (context: LifecycleContext) => {
    let lastError: Error | undefined;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // This is a placeholder - actual retry logic would be operation-specific
        return { success: true, data: { attempt } };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay * attempt));
        }
      }
    }
    throw lastError || new Error('Retry operation failed');
  };
};

interface MetricsCollector {
  recordOperation(operationId: string, timestamp: Date): void;
}

export default lifecycleHooks;
