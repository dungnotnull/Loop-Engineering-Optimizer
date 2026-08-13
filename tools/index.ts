/**
 * Tools System Index
 *
 * Central exports for all tools used in loop engineering operations.
 *
 * @module tools
 * @version 1.0.0
 */

export * from './schemas';
export * from './handlers';

import {
  auditRunnerHandler,
  costCalculatorHandler,
  syncEngineHandler,
  worktreeManagerHandler,
  patternSelectionHandler
} from './handlers';

/**
 * Tool registry for managing and executing tools
 */
class ToolRegistry {
  private tools = new Map<string, any>();

  constructor() {
    // Register default tools
    this.register('audit-runner', auditRunnerHandler);
    this.register('cost-calculator', costCalculatorHandler);
    this.register('sync-engine', syncEngineHandler);
    this.register('worktree-manager', worktreeManagerHandler);
    this.register('pattern-selection', patternSelectionHandler);
  }

  register(name: string, handler: any): void {
    this.tools.set(name, handler);
  }

  unregister(name: string): boolean {
    return this.tools.delete(name);
  }

  get(name: string): any | undefined {
    return this.tools.get(name);
  }

  has(name: string): boolean {
    return this.tools.has(name);
  }

  list(): string[] {
    return Array.from(this.tools.keys());
  }

  async execute(name: string, input: any, context?: any): Promise<any> {
    const handler = this.tools.get(name);
    if (!handler) {
      throw new Error(`Tool not found: ${name}`);
    }
    return handler.execute(input, context);
  }
}

// Singleton instance
export const toolRegistry = new ToolRegistry();

export default toolRegistry;
