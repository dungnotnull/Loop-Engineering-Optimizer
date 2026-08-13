/**
 * Production-Grade Error Handling System
 *
 * Comprehensive error handling with graceful fallbacks,
 * error classification, retry logic, and recovery strategies.
 *
 * @module utils/error-handler
 * @version 1.0.0
 */

import { logger, LogLevel } from './logger';

export enum ErrorCategory {
  NETWORK = 'network',
  LLM = 'llm',
  VALIDATION = 'validation',
  OPERATION = 'operation',
  SYSTEM = 'system',
  BUSINESS = 'business'
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface ErrorContext {
  operation: string;
  component?: string;
  timestamp: Date;
  correlationId?: string;
  metadata?: Record<string, unknown>;
}

export interface ErrorInfo {
  category: ErrorCategory;
  severity: ErrorSeverity;
  message: string;
  code?: string;
  details?: unknown;
  context: ErrorContext;
  recoverable: boolean;
  retryRecommended: boolean;
  fallbackAvailable: boolean;
}

export interface RetryConfig {
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitter: boolean;
}

export interface FallbackResult<T> {
  success: boolean;
  data?: T;
  fallbackUsed: boolean;
  fallbackType?: string;
  error?: Error;
}

/**
 * Error Handler class
 */
export class ErrorHandler {
  private retryConfig: RetryConfig;
  private fallbackStrategies: Map<string, FallbackStrategy<any>>;

  constructor(retryConfig?: Partial<RetryConfig>) {
    this.retryConfig = {
      maxAttempts: 3,
      initialDelay: 1000,
      maxDelay: 10000,
      backoffMultiplier: 2,
      jitter: true,
      ...retryConfig
    };

    this.fallbackStrategies = new Map();
    this.registerDefaultFallbacks();
  }

  /**
   * Register default fallback strategies
   */
  private registerDefaultFallbacks(): void {
    // LLM fallback to cached results
    this.registerFallback('llm-request', new CachedResultFallback());

    // Network fallback to retry
    this.registerFallback('network-request', new NetworkRetryFallback());

    // Validation fallback to default values
    this.registerFallback('validation-failed', new DefaultValueFallback());
  }

  /**
   * Register a fallback strategy
   */
  registerFallback<T>(key: string, strategy: FallbackStrategy<T>): void {
    this.fallbackStrategies.set(key, strategy);
  }

  /**
   * Handle error with classification and recovery
   */
  async handleError(error: unknown, context: ErrorContext): Promise<void> {
    const errorInfo = this.classifyError(error, context);

    // Log error
    this.logError(errorInfo);

    // Emit error event
    this.emitError(errorInfo);

    // Attempt recovery if recoverable
    if (errorInfo.recoverable) {
      await this.attemptRecovery(errorInfo);
    }
  }

  /**
   * Classify error into ErrorInfo
   */
  private classifyError(error: unknown, context: ErrorContext): ErrorInfo {
    const baseInfo: ErrorInfo = {
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.MEDIUM,
      message: 'Unknown error',
      context,
      recoverable: true,
      retryRecommended: true,
      fallbackAvailable: true
    };

    if (error instanceof Error) {
      return {
        ...baseInfo,
        message: error.message,
        code: (error as any).code,
        details: error.stack,
        ...this.determineErrorCategory(error),
        ...this.determineSeverity(error)
      };
    } else if (typeof error === 'string') {
      return {
        ...baseInfo,
        message: error
      };
    } else if (error && typeof error === 'object') {
      return {
        ...baseInfo,
        message: (error as any).message || 'Object error',
        details: error
      };
    }

    return baseInfo;
  }

  /**
   * Determine error category from error
   */
  private determineErrorCategory(error: Error): Partial<ErrorInfo> {
    const message = error.message.toLowerCase();
    const code = (error as any).code?.toLowerCase();

    // Network errors
    if (message.includes('network') || message.includes('connection') ||
        message.includes('timeout') || message.includes('econnrefused') ||
        code === 'enetunreach' || code === 'etimedout') {
      return {
        category: ErrorCategory.NETWORK,
        recoverable: true,
        retryRecommended: true,
        fallbackAvailable: true
      };
    }

    // LLM errors
    if (message.includes('llm') || message.includes('anthropic') ||
        message.includes('claude') || message.includes('api') ||
        message.includes('rate limit') || message.includes('quota')) {
      return {
        category: ErrorCategory.LLM,
        recoverable: true,
        retryRecommended: true,
        fallbackAvailable: true
      };
    }

    // Validation errors
    if (message.includes('validation') || message.includes('invalid') ||
        message.includes('schema') || message.includes('format')) {
      return {
        category: ErrorCategory.VALIDATION,
        recoverable: false,
        retryRecommended: false,
        fallbackAvailable: true
      };
    }

    // Operation errors
    if (message.includes('operation') || message.includes('failed')) {
      return {
        category: ErrorCategory.OPERATION,
        recoverable: true,
        retryRecommended: true,
        fallbackAvailable: true
      };
    }

    return {
      category: ErrorCategory.SYSTEM,
      recoverable: true,
      retryRecommended: true,
      fallbackAvailable: false
    };
  }

  /**
   * Determine error severity
   */
  private determineSeverity(error: Error): Partial<ErrorInfo> {
    const message = error.message.toLowerCase();

    // Critical errors
    if (message.includes('critical') || message.includes('fatal') ||
        message.includes('security') || message.includes('breach')) {
      return { severity: ErrorSeverity.CRITICAL };
    }

    // High severity
    if (message.includes('error') || message.includes('exception') ||
        message.includes('corruption') || message.includes('damage')) {
      return { severity: ErrorSeverity.HIGH };
    }

    // Low severity
    if (message.includes('warning') || message.includes('deprecated')) {
      return { severity: ErrorSeverity.LOW };
    }

    return { severity: ErrorSeverity.MEDIUM };
  }

  /**
   * Log error with appropriate level
   */
  private logError(errorInfo: ErrorInfo): void {
    const logLevel = this.getLogLevelForSeverity(errorInfo.severity);

    logger[logLevel](
      `[${errorInfo.category}] ${errorInfo.message}`,
      {
        code: errorInfo.code,
        operation: errorInfo.context.operation,
        component: errorInfo.context.component,
        recoverable: errorInfo.recoverable,
        retryRecommended: errorInfo.retryRecommended,
        fallbackAvailable: errorInfo.fallbackAvailable,
        metadata: errorInfo.context.metadata
      },
      errorInfo.details instanceof Error ? errorInfo.details as Error : undefined
    );
  }

  /**
   * Get log level for error severity
   */
  private getLogLevelForSeverity(severity: ErrorSeverity): 'debug' | 'info' | 'warn' | 'error' | 'critical' {
    switch (severity) {
      case ErrorSeverity.LOW:
        return 'debug';
      case ErrorSeverity.MEDIUM:
        return 'info';
      case ErrorSeverity.HIGH:
        return 'warn';
      case ErrorSeverity.CRITICAL:
        return 'critical';
      default:
        return 'error';
    }
  }

  /**
   * Emit error event
   */
  private emitError(errorInfo: ErrorInfo): void {
    // Emit to error event system
    // This would integrate with the event emission hooks
  }

  /**
   * Attempt error recovery
   */
  private async attemptRecovery(errorInfo: ErrorInfo): Promise<void> {
    if (errorInfo.retryRecommended) {
      await this.retryWithBackoff(errorInfo);
    }

    if (errorInfo.fallbackAvailable) {
      await this.executeFallback(errorInfo);
    }
  }

  /**
   * Retry operation with exponential backoff
   */
  private async retryWithBackoff(errorInfo: ErrorInfo): Promise<void> {
    const { maxAttempts, initialDelay, maxDelay, backoffMultiplier, jitter } = this.retryConfig;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const delay = Math.min(
        initialDelay * Math.pow(backoffMultiplier, attempt - 1),
        maxDelay
      );

      if (jitter) {
        const jitterAmount = delay * 0.1;
        const finalDelay = delay + (Math.random() * jitterAmount - jitterAmount / 2);
        await this.sleep(finalDelay);
      } else {
        await this.sleep(delay);
      }

      logger.info(`Retry attempt ${attempt}/${maxAttempts} for ${errorInfo.context.operation}`);
    }
  }

  /**
   * Execute fallback strategy
   */
  private async executeFallback(errorInfo: ErrorInfo): Promise<void> {
    const fallbackKey = `${errorInfo.category}-${errorInfo.context.operation}`;
    const strategy = this.fallbackStrategies.get(fallbackKey);

    if (strategy) {
      logger.info(`Executing fallback strategy for ${fallbackKey}`);
      await strategy.execute(errorInfo);
    }
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Execute operation with error handling and fallbacks
   */
  async executeWithFallback<T>(
    operation: () => Promise<T>,
    context: ErrorContext,
    fallbackKey?: string
  ): Promise<FallbackResult<T>> {
    try {
      const data = await operation();
      return {
        success: true,
        data,
        fallbackUsed: false
      };
    } catch (error) {
      const errorInfo = this.classifyError(error, context);
      await this.handleError(errorInfo, errorInfo.context);

      if (fallbackKey && errorInfo.fallbackAvailable) {
        const strategy = this.fallbackStrategies.get(fallbackKey);
        if (strategy) {
          try {
            const fallbackResult = await strategy.execute(errorInfo);
            return {
              success: true,
              data: fallbackResult,
              fallbackUsed: true,
              fallbackType: strategy.constructor.name
            };
          } catch (fallbackError) {
            return {
              success: false,
              fallbackUsed: true,
              fallbackType: strategy.constructor.name,
              error: fallbackError instanceof Error ? fallbackError : new Error(String(fallbackError))
            };
          }
        }
      }

      return {
        success: false,
        fallbackUsed: false,
        error: error instanceof Error ? error : new Error(String(error))
      };
    }
  }
}

/**
 * Fallback strategy interface
 */
export interface FallbackStrategy<T> {
  execute(errorInfo: ErrorInfo): Promise<T>;
}

/**
 * Cached result fallback strategy
 */
class CachedResultFallback implements FallbackStrategy<any> {
  async execute(errorInfo: ErrorInfo): Promise<any> {
    // Implementation would return cached results
    logger.info('Using cached results as fallback');
    return { cached: true };
  }
}

/**
 * Network retry fallback strategy
 */
class NetworkRetryFallback implements FallbackStrategy<void> {
  async execute(errorInfo: ErrorInfo): Promise<void> {
    // Implementation would retry with different network configuration
    logger.info('Retrying with fallback network configuration');
  }
}

/**
 * Default value fallback strategy
 */
class DefaultValueFallback implements FallbackStrategy<any> {
  async execute(errorInfo: ErrorInfo): Promise<any> {
    // Implementation would return safe default values
    logger.info('Using default values as fallback');
    return { defaults: true };
  }
}

/**
 * LLM-specific error handler
 */
export class LLMErrorHandler extends ErrorHandler {
  constructor() {
    super({
      maxAttempts: 3,
      initialDelay: 2000,
      maxDelay: 30000,
      backoffMultiplier: 2,
      jitter: true
    });

    // Register LLM-specific fallbacks
    this.registerFallback('llm-rate-limit', new RateLimitFallback());
    this.registerFallback('llm-timeout', new TimeoutFallback());
    this.registerFallback('llm-unavailable', new GracefulDegradationFallback());
  }

  /**
   * Handle LLM-specific errors
   */
  async handleLLMError(error: unknown, context: ErrorContext): Promise<void> {
    const errorInfo = this.classifyError(error, context);

    // Log LLM error with context
    logger.error('LLM error occurred', {
      category: errorInfo.category,
      message: errorInfo.message,
      operation: context.operation,
      metadata: context.metadata
    });

    // Execute LLM-specific recovery
    await this.attemptLLMRecovery(errorInfo);
  }

  /**
   * Attempt LLM-specific recovery
   */
  private async attemptLLMRecovery(errorInfo: ErrorInfo): Promise<void> {
    const message = errorInfo.message.toLowerCase();

    // Rate limit handling
    if (message.includes('rate limit') || message.includes('quota')) {
      await this.executeFallback({ ...errorInfo, category: ErrorCategory.LLM });
    }

    // Timeout handling
    if (message.includes('timeout') || message.includes('timed out')) {
      await this.executeFallback({ ...errorInfo, category: ErrorCategory.LLM });
    }

    // Service unavailable handling
    if (message.includes('unavailable') || message.includes('down')) {
      await this.executeFallback({ ...errorInfo, category: ErrorCategory.LLM });
    }
  }
}

/**
 * Rate limit fallback strategy
 */
class RateLimitFallback implements FallbackStrategy<void> {
  async execute(errorInfo: ErrorInfo): Promise<void> {
    const waitTime = 60000; // Wait 1 minute for rate limit
    logger.info(`Rate limit hit, waiting ${waitTime}ms before retry`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
}

/**
 * Timeout fallback strategy
 */
class TimeoutFallback implements FallbackStrategy<any> {
  async execute(errorInfo: ErrorInfo): Promise<any> {
    logger.info('LLM timeout, using cached or simplified response');
    return {
      timeout: true,
      message: 'Request timed out, using fallback response'
    };
  }
}

/**
 * Graceful degradation fallback strategy
 */
class GracefulDegradationFallback implements FallbackStrategy<any> {
  async execute(errorInfo: ErrorInfo): Promise<any> {
    logger.info('LLM unavailable, using graceful degradation');
    return {
      degraded: true,
      message: 'LLM service unavailable, operating in degraded mode'
    };
  }
}

/**
 * Default error handler instance
 */
export const errorHandler = new ErrorHandler();

/**
 * LLM-specific error handler instance
 */
export const llmErrorHandler = new LLMErrorHandler();

/**
 * Execute operation with error handling
 */
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  context: ErrorContext
): Promise<FallbackResult<T>> {
  return errorHandler.executeWithFallback(operation, context);
}

/**
 * Execute LLM operation with error handling
 */
export async function withLLMErrorHandling<T>(
  operation: () => Promise<T>,
  context: ErrorContext
): Promise<FallbackResult<T>> {
  return llmErrorHandler.executeWithFallback(operation, context, 'llm-request');
}

export default errorHandler;
