/**
 * Production-Grade Logging System
 *
 * Comprehensive logging framework with structured logging,
 * multiple output targets, log rotation, and performance optimization.
 *
 * @module utils/logger
 * @version 1.0.0
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { EventEmitter } from 'events';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  CRITICAL = 4
}

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  error?: ErrorInfo;
  source?: string;
  correlationId?: string;
}

export interface ErrorInfo {
  name: string;
  message: string;
  stack?: string;
  code?: string;
  metadata?: Record<string, unknown>;
}

export interface LoggerConfig {
  level: LogLevel;
  format: 'json' | 'text';
  outputs: LogOutput[];
  enableConsole: boolean;
  enableFile: boolean;
  logDirectory?: string;
  maxFileSize?: number;
  maxFiles?: number;
}

export interface LogOutput {
  type: 'console' | 'file' | 'stream';
  config?: Record<string, unknown>;
}

/**
 * Logger class with structured logging capabilities
 */
export class Logger extends EventEmitter {
  private config: LoggerConfig;
  private logBuffer: LogEntry[] = [];
  private bufferFlushInterval?: NodeJS.Timeout;
  private currentLogSize = 0;
  private currentLogFile?: string;

  constructor(config: Partial<LoggerConfig> = {}) {
    super();

    this.config = {
      level: LogLevel.INFO,
      format: 'json',
      outputs: [{ type: 'console' }],
      enableConsole: true,
      enableFile: false,
      ...config
    };

    this.setupBuffer();
  }

  /**
   * Setup log buffer and flush interval
   */
  private setupBuffer(): void {
    this.bufferFlushInterval = setInterval(() => {
      this.flushBuffer();
    }, 5000); // Flush every 5 seconds
  }

  /**
   * Log at debug level
   */
  debug(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  /**
   * Log at info level
   */
  info(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, context);
  }

  /**
   * Log at warn level
   */
  warn(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, context);
  }

  /**
   * Log at error level
   */
  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    const errorInfo = error ? this.parseError(error) : undefined;
    this.log(LogLevel.ERROR, message, context, errorInfo);
  }

  /**
   * Log at critical level
   */
  critical(message: string, error?: Error, context?: Record<string, unknown>): void {
    const errorInfo = error ? this.parseError(error) : undefined;
    this.log(LogLevel.CRITICAL, message, context, errorInfo);
  }

  /**
   * Core logging method
   */
  private log(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: ErrorInfo
  ): void {
    if (level < this.config.level) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      context,
      error,
      source: this.getSource(),
      correlationId: this.getCorrelationId()
    };

    this.bufferLog(entry);
    this.emit('log', entry);
  }

  /**
   * Buffer log entry for batch processing
   */
  private bufferLog(entry: LogEntry): void {
    this.logBuffer.push(entry);

    // Flush buffer immediately for critical errors
    if (entry.level === LogLevel.CRITICAL) {
      this.flushBuffer();
    }
  }

  /**
   * Flush buffered logs
   */
  private async flushBuffer(): Promise<void> {
    if (this.logBuffer.length === 0) {
      return;
    }

    const entries = [...this.logBuffer];
    this.logBuffer = [];

    for (const entry of entries) {
      await this.writeLog(entry);
    }
  }

  /**
   * Write log entry to configured outputs
   */
  private async writeLog(entry: LogEntry): Promise<void> {
    const formatted = this.formatLog(entry);

    for (const output of this.config.outputs) {
      try {
        switch (output.type) {
          case 'console':
            if (this.config.enableConsole) {
              this.writeToConsole(entry, formatted);
            }
            break;
          case 'file':
            if (this.config.enableFile) {
              await this.writeToFile(entry, formatted);
            }
            break;
          case 'stream':
            await this.writeToStream(output.config, formatted);
            break;
        }
      } catch (error) {
        console.error('Failed to write log:', error);
      }
    }
  }

  /**
   * Format log entry based on configuration
   */
  private formatLog(entry: LogEntry): string {
    if (this.config.format === 'json') {
      return JSON.stringify(entry);
    } else {
      return this.formatTextLog(entry);
    }
  }

  /**
   * Format log as text
   */
  private formatTextLog(entry: LogEntry): string {
    const level = LogLevel[entry.level];
    const timestamp = entry.timestamp.toISOString();
    const context = entry.context ? ` ${JSON.stringify(entry.context)}` : '';
    const error = entry.error ? ` Error: ${entry.error.message}` : '';

    return `[${timestamp}] [${level}] ${entry.message}${context}${error}`;
  }

  /**
   * Write to console with appropriate colors
   */
  private writeToConsole(entry: LogEntry, formatted: string): void {
    const colors = {
      [LogLevel.DEBUG]: '\x1b[36m', // Cyan
      [LogLevel.INFO]: '\x1b[32m',  // Green
      [LogLevel.WARN]: '\x1b[33m',  // Yellow
      [LogLevel.ERROR]: '\x1b[31m', // Red
      [LogLevel.CRITICAL]: '\x1b[35m' // Magenta
    };

    const reset = '\x1b[0m';
    const color = colors[entry.level];

    console.log(`${color}${formatted}${reset}`);
  }

  /**
   * Write to file with rotation support
   */
  private async writeToFile(entry: LogEntry, formatted: string): Promise<void> {
    const logDir = this.config.logDirectory || './logs';

    // Ensure log directory exists
    await fs.mkdir(logDir, { recursive: true });

    // Determine log file
    const date = entry.timestamp.toISOString().split('T')[0];
    const logFile = path.join(logDir, `loop-optimizer-${date}.log`);

    // Check if we need to rotate
    if (this.currentLogFile !== logFile) {
      this.currentLogFile = logFile;
      this.currentLogSize = 0;
    }

    // Check file size
    const entrySize = formatted.length + 1; // +1 for newline
    if (this.config.maxFileSize && this.currentLogSize + entrySize > this.config.maxFileSize) {
      await this.rotateLogFile(logFile);
      this.currentLogSize = 0;
    }

    // Append to file
    await fs.appendFile(logFile, formatted + '\n');
    this.currentLogSize += entrySize;
  }

  /**
   * Rotate log file
   */
  private async rotateLogFile(logFile: string): Promise<void> {
    const maxFiles = this.config.maxFiles || 10;

    // Shift existing files
    for (let i = maxFiles - 1; i >= 1; i--) {
      const oldFile = i === 1 ? logFile : `${logFile}.${i - 1}`;
      const newFile = `${logFile}.${i}`;

      try {
        await fs.rename(oldFile, newFile);
      } catch {
        // File might not exist
      }
    }

    // Clean up oldest file
    const oldestFile = `${logFile}.${maxFiles}`;
    try {
      await fs.unlink(oldestFile);
    } catch {
      // File might not exist
    }
  }

  /**
   * Write to custom stream
   */
  private async writeToStream(config: Record<string, unknown> | undefined, formatted: string): Promise<void> {
    const stream = config?.stream as NodeJS.WritableStream;
    if (stream && !stream.destroyed) {
      return new Promise((resolve, reject) => {
        stream.write(formatted + '\n', (error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }
  }

  /**
   * Parse error into ErrorInfo
   */
  private parseError(error: Error): ErrorInfo {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: (error as any).code,
      metadata: (error as any).metadata
    };
  }

  /**
   * Get source of log call
   */
  private getSource(): string {
    const stack = new Error().stack;
    if (!stack) return 'unknown';

    const lines = stack.split('\n');
    // Skip the log method calls
    for (let i = 3; i < lines.length; i++) {
      const line = lines[i];
      if (line && !line.includes('logger.ts')) {
        const match = line.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)/);
        if (match) {
          return `${path.basename(match[2])}:${match[3]}`;
        }
      }
    }
    return 'unknown';
  }

  /**
   * Get correlation ID from async context
   */
  private getCorrelationId(): string | undefined {
    // Implementation would use async local storage
    // For now, return undefined
    return undefined;
  }

  /**
   * Set log level
   */
  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  /**
   * Add log output
   */
  addOutput(output: LogOutput): void {
    this.config.outputs.push(output);
  }

  /**
   * Remove log output
   */
  removeOutput(type: string): void {
    this.config.outputs = this.config.outputs.filter(o => o.type !== type);
  }

  /**
   * Create child logger with additional context
   */
  child(context: Record<string, unknown>): Logger {
    const childLogger = new Logger(this.config);
    childLogger.logBuffer = this.logBuffer;

    // Override log method to include context
    const originalLog = childLogger.log.bind(childLogger);
    childLogger.log = (level: LogLevel, message: string, ctx?: Record<string, unknown>, error?: ErrorInfo) => {
      const mergedContext = { ...context, ...ctx };
      originalLog(level, message, mergedContext, error);
    } as any;

    return childLogger;
  }

  /**
   * Flush and close logger
   */
  async close(): Promise<void> {
    if (this.bufferFlushInterval) {
      clearInterval(this.bufferFlushInterval);
    }
    await this.flushBuffer();
  }
}

/**
 * Default logger instance
 */
export const logger = new Logger();

/**
 * Create child logger with context
 */
export function createLogger(context: Record<string, unknown>): Logger {
  return logger.child(context);
}

/**
 * Set global log level
 */
export function setLogLevel(level: LogLevel): void {
  logger.setLevel(level);
}

export default logger;
