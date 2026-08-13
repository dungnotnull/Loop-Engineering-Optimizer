/**
 * Event Emission Hooks for Loop Engineering
 *
 * Provides hooks for emitting, handling, and monitoring events
 * throughout the loop engineering lifecycle.
 *
 * @module hooks/event-emission-hooks
 * @version 1.0.0
 */

export interface EventContext {
  eventType: string;
  source: string;
  timestamp: Date;
  data: Record<string, unknown>;
  correlationId?: string;
}

export interface EventHandler {
  (context: EventContext): Promise<void>;
}

export interface EventSubscription {
  id: string;
  eventType: string;
  handler: EventHandler;
  once: boolean;
}

export interface EventEmissionResult {
  emitted: boolean;
  subscriberCount: number;
  errors?: Error[];
}

/**
 * Event emitter for loop engineering operations
 */
class EventEmittingHooks {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private subscriptions: Map<string, EventSubscription> = new Map();
  private subscriptionCounter = 0;

  /**
   * Subscribe to an event type
   */
  subscribe(eventType: string, handler: EventHandler, once = false): string {
    const subscriptionId = `sub_${this.subscriptionCounter++}`;

    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    this.handlers.get(eventType)!.add(handler);

    this.subscriptions.set(subscriptionId, {
      id: subscriptionId,
      eventType,
      handler,
      once
    });

    return subscriptionId;
  }

  /**
   * Unsubscribe from an event
   */
  unsubscribe(subscriptionId: string): boolean {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      return false;
    }

    const handlers = this.handlers.get(subscription.eventType);
    if (handlers) {
      handlers.delete(subscription.handler);
      if (handlers.size === 0) {
        this.handlers.delete(subscription.eventType);
      }
    }

    this.subscriptions.delete(subscriptionId);
    return true;
  }

  /**
   * Emit an event to all subscribers
   */
  async emit(eventType: string, context: Omit<EventContext, 'eventType'>): Promise<EventEmissionResult> {
    const handlers = this.handlers.get(eventType);
    const subscriberCount = handlers?.size ?? 0;

    if (subscriberCount === 0) {
      return { emitted: false, subscriberCount: 0 };
    }

    const errors: Error[] = [];
    const onceSubscriptions: string[] = [];

    const eventContext: EventContext = {
      eventType,
      timestamp: new Date(),
      ...context
    };

    if (handlers) {
      const handlerPromises = Array.from(handlers).map(async (handler) => {
        try {
          await handler(eventContext);
        } catch (error) {
          errors.push(error instanceof Error ? error : new Error(String(error)));
        }
      });

      await Promise.allSettled(handlerPromises);

      // Collect once subscriptions for removal
      for (const [id, subscription] of this.subscriptions) {
        if (subscription.eventType === eventType && subscription.once) {
          onceSubscriptions.push(id);
        }
      }

      // Remove once subscriptions
      for (const id of onceSubscriptions) {
        this.unsubscribe(id);
      }
    }

    return {
      emitted: true,
      subscriberCount,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  /**
   * Subscribe to an event only once
   */
  once(eventType: string, handler: EventHandler): string {
    return this.subscribe(eventType, handler, true);
  }

  /**
   * Get all subscribers for an event type
   */
  getSubscriberCount(eventType: string): number {
    return this.handlers.get(eventType)?.size ?? 0;
  }

  /**
   * Get all active event types
   */
  getActiveEventTypes(): string[] {
    return Array.from(this.handlers.keys());
  }

  /**
   * Clear all handlers for an event type
   */
  clear(eventType: string): void {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      // Remove all subscriptions for this event type
      for (const [id, subscription] of this.subscriptions) {
        if (subscription.eventType === eventType) {
          this.subscriptions.delete(id);
        }
      }
      this.handlers.delete(eventType);
    }
  }

  /**
   * Clear all handlers and subscriptions
   */
  clearAll(): void {
    this.handlers.clear();
    this.subscriptions.clear();
    this.subscriptionCounter = 0;
  }
}

// Singleton instance
export const eventHooks = new EventEmittingHooks();

// Standard event types
export const EVENT_TYPES = {
  AUDIT_STARTED: 'audit:started',
  AUDIT_COMPLETED: 'audit:completed',
  AUDIT_FAILED: 'audit:failed',
  SYNC_STARTED: 'sync:started',
  SYNC_COMPLETED: 'sync:completed',
  SYNC_FAILED: 'sync:failed',
  WORKTREE_CREATED: 'worktree:created',
  WORKTREE_CLEANED: 'worktree:cleaned',
  WORKTREE_FAILED: 'worktree:failed',
  COST_CALCULATED: 'cost:calculated',
  DRIFT_DETECTED: 'drift:detected',
  DRIFT_RESOLVED: 'drift:resolved',
  PATTERN_SELECTED: 'pattern:selected',
  PLAN_GENERATED: 'plan:generated',
  VERIFICATION_STARTED: 'verification:started',
  VERIFICATION_COMPLETED: 'verification:completed',
  HUMAN_INTERVENTION_REQUIRED: 'human:intervention:required',
  ERROR_OCCURRED: 'error:occurred'
};

/**
 * Pre-defined event handlers
 */

export const createLoggingHandler = (prefix: string): EventHandler => {
  return async (context: EventContext) => {
    console.log(`[${prefix}] Event: ${context.eventType}`);
    console.log(`[${prefix}] Source: ${context.source}`);
    console.log(`[${prefix}] Time: ${context.timestamp.toISOString()}`);
    console.log(`[${prefix}] Data:`, JSON.stringify(context.data, null, 2));
  };
};

export const createMetricsHandler = (collector: MetricsCollector): EventHandler => {
  return async (context: EventContext) => {
    collector.recordEvent(context.eventType, context.timestamp, context.data);
  };
};

export const createAlertingHandler = (
  alertCondition: (context: EventContext) => boolean,
  alertAction: (context: EventContext) => Promise<void>
): EventHandler => {
  return async (context: EventContext) => {
    if (alertCondition(context)) {
      await alertAction(context);
    }
  };
};

export const createRetryHandler = (
  maxAttempts: number,
  retryCondition: (context: EventContext, attempt: number) => boolean,
  retryAction: (context: EventContext, attempt: number) => Promise<void>
): EventHandler => {
  return async (context: EventContext) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await retryAction(context, attempt);
        break;
      } catch (error) {
        if (attempt === maxAttempts || !retryCondition(context, attempt)) {
          throw error;
        }
      }
    }
  };
};

export const createTransformHandler = (
  transformFn: (context: EventContext) => EventContext,
  emitTarget: string
): EventHandler => {
  return async (context: EventContext) => {
    const transformed = transformFn(context);
    await eventHooks.emit(emitTarget, {
      source: transformed.source,
      data: transformed.data,
      correlationId: transformed.correlationId
    });
  };
};

export const createBatchHandler = (
  batchSize: number,
  batchWindow: number,
  batchProcessor: (contexts: EventContext[]) => Promise<void>
): EventHandler => {
  let batch: EventContext[] = [];
  let batchTimeout: NodeJS.Timeout | null = null;

  return async (context: EventContext) => {
    batch.push(context);

    if (batch.length >= batchSize) {
      if (batchTimeout) {
        clearTimeout(batchTimeout);
        batchTimeout = null;
      }
      const currentBatch = [...batch];
      batch = [];
      await batchProcessor(currentBatch);
    } else if (!batchTimeout) {
      batchTimeout = setTimeout(async () => {
        const currentBatch = [...batch];
        batch = [];
        batchTimeout = null;
        await batchProcessor(currentBatch);
      }, batchWindow);
    }
  };
};

interface MetricsCollector {
  recordEvent(eventType: string, timestamp: Date, data: Record<string, unknown>): void;
}

/**
 * Create an event correlation system
 */
export const createCorrelationSystem = () => {
  const correlations = new Map<string, EventContext[]>();

  return {
    add(context: EventContext): void {
      const correlationId = context.correlationId;
      if (!correlationId) return;

      if (!correlations.has(correlationId)) {
        correlations.set(correlationId, []);
      }

      correlations.get(correlationId)!.push(context);
    },

    get(correlationId: string): EventContext[] {
      return correlations.get(correlationId) || [];
    },

    has(correlationId: string): boolean {
      return correlations.has(correlationId);
    },

    clear(correlationId: string): void {
      correlations.delete(correlationId);
    },

    getAll(): Map<string, EventContext[]> {
      return correlations;
    }
  };
};

export default eventHooks;
