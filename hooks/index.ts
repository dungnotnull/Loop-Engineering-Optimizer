/**
 * Hooks System Index
 *
 * Central exports for all hook systems used in loop engineering operations.
 *
 * @module hooks
 * @version 1.0.0
 */

export * from './lifecycle-hooks';
export * from './state-sync-hooks';
export * from './event-emission-hooks';

/**
 * Combined hook system initialization
 */
export const initializeHooks = () => {
  // Register default logging hooks for all systems
  const { lifecycleHooks, LIFECYCLE_EVENTS, createLoggingHook } = require('./lifecycle-hooks');
  const { stateSyncHooks, STATE_SYNC_EVENTS } = require('./state-sync-hooks');
  const { eventHooks, EVENT_TYPES, createLoggingHandler } = require('./event-emission-hooks');

  // Register lifecycle logging
  Object.values(LIFECYCLE_EVENTS).forEach(event => {
    lifecycleHooks.register(event, createLoggingHook(`Lifecycle:${event}`));
  });

  // Set up event forwarding from lifecycle to event system
  lifecycleHooks.register(LIFECYCLE_EVENTS.BEFORE_AUDIT, async (context) => {
    await eventHooks.emit(EVENT_TYPES.AUDIT_STARTED, {
      source: context.operationId,
      data: context.metadata
    });
    return { success: true };
  });

  lifecycleHooks.register(LIFECYCLE_EVENTS.AFTER_AUDIT, async (context) => {
    await eventHooks.emit(EVENT_TYPES.AUDIT_COMPLETED, {
      source: context.operationId,
      data: context.metadata
    });
    return { success: true };
  });

  lifecycleHooks.register(LIFECYCLE_EVENTS.ON_ERROR, async (context) => {
    await eventHooks.emit(EVENT_TYPES.ERROR_OCCURRED, {
      source: context.operationId,
      data: { ...context.metadata, error: context.metadata.error }
    });
    return { success: true };
  });

  return {
    lifecycle: lifecycleHooks,
    stateSync: stateSyncHooks,
    events: eventHooks
  };
};

export default initializeHooks;
