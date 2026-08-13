/**
 * Utility Functions for Loop Engineering Operations
 *
 * This script provides common utility functions used across
 * the loop engineering system.
 *
 * @module scripts/utilities
 * @version 1.0.0
 */

import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * File system utilities
 */
export const FileUtils = {
  /**
   * Read file with encoding
   */
  async readFile(filePath: string, encoding: BufferEncoding = 'utf-8'): Promise<string> {
    return await fs.readFile(filePath, encoding);
  },

  /**
   * Write file with atomic operation
   */
  async writeFile(filePath: string, content: string): Promise<void> {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, content);
  },

  /**
   * Check if file exists
   */
  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Delete file if exists
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch {
      // File might not exist, ignore error
    }
  },

  /**
   * Copy file
   */
  async copyFile(source: string, destination: string): Promise<void> {
    const dir = path.dirname(destination);
    await fs.mkdir(dir, { recursive: true });
    await fs.copyFile(source, destination);
  },

  /**
   * Move file
   */
  async moveFile(source: string, destination: string): Promise<void> {
    const dir = path.dirname(destination);
    await fs.mkdir(dir, { recursive: true });
    await fs.rename(source, destination);
  },

  /**
   * List files in directory
   */
  async listFiles(dirPath: string, extension?: string): Promise<string[]> {
    try {
      await fs.access(dirPath);
    } catch {
      return [];
    }

    const files = await fs.readdir(dirPath);
    if (extension) {
      return files.filter(f => f.endsWith(extension));
    }
    return files;
  },

  /**
   * Read JSON file
   */
  async readJson<T = any>(filePath: string): Promise<T> {
    const content = await this.readFile(filePath);
    return JSON.parse(content) as T;
  },

  /**
   * Write JSON file
   */
  async writeJson(filePath: string, data: any): Promise<void> {
    const content = JSON.stringify(data, null, 2);
    await this.writeFile(filePath, content);
  }
};

/**
 * String utilities
 */
export const StringUtils = {
  /**
   * Convert to kebab-case
   */
  kebabCase(str: string): string {
    return str
      .replace(/([A-Z])/g, '-$1')
      .replace(/[-\s]+/g, '-')
      .toLowerCase();
  },

  /**
   * Convert to camelCase
   */
  camelCase(str: string): string {
    return str
      .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
      .replace(/^[A-Z]/, c => c.toLowerCase());
  },

  /**
   * Convert to PascalCase
   */
  pascalCase(str: string): string {
    return str
      .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
      .replace(/^[a-z]/, c => c.toUpperCase());
  },

  /**
   * Convert to snake_case
   */
  snakeCase(str: string): string {
    return str
      .replace(/([A-Z])/g, '_$1')
      .replace(/[-\s]+/g, '_')
      .toLowerCase();
  },

  /**
   * Truncate string to length
   */
  truncate(str: string, length: number, suffix = '...'): string {
    if (str.length <= length) return str;
    return str.slice(0, length - suffix.length) + suffix;
  },

  /**
   * Generate random string
   */
  random(length = 8): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  /**
   * Slugify string
   */
  slugify(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[-\s]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
};

/**
 * Date utilities
 */
export const DateUtils = {
  /**
   * Format date to ISO string
   */
  toISOString(date: Date = new Date()): string {
    return date.toISOString();
  },

  /**
   * Format date to human-readable string
   */
  toHumanString(date: Date = new Date()): string {
    return date.toLocaleString();
  },

  /**
   * Add days to date
   */
  addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  /**
   * Add hours to date
   */
  addHours(date: Date, hours: number): Date {
    const result = new Date(date);
    result.setHours(result.getHours() + hours);
    return result;
  },

  /**
   * Add minutes to date
   */
  addMinutes(date: Date, minutes: number): Date {
    const result = new Date(date);
    result.setMinutes(result.getMinutes() + minutes);
    return result;
  },

  /**
   * Get difference in days between two dates
   */
  diffDays(date1: Date, date2: Date): number {
    const msPerDay = 1000 * 60 * 60 * 24;
    return Math.round((date1.getTime() - date2.getTime()) / msPerDay);
  },

  /**
   * Get difference in hours between two dates
   */
  diffHours(date1: Date, date2: Date): number {
    const msPerHour = 1000 * 60 * 60;
    return Math.round((date1.getTime() - date2.getTime()) / msPerHour);
  },

  /**
   * Check if date is within last N days
   */
  isWithinLastDays(date: Date, days: number): boolean {
    const cutoff = this.addDays(new Date(), -days);
    return date >= cutoff;
  },

  /**
   * Get start of day
   */
  startOfDay(date: Date = new Date()): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  },

  /**
   * Get end of day
   */
  endOfDay(date: Date = new Date()): Date {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
  }
};

/**
 * Validation utilities
 */
export const ValidationUtils = {
  /**
   * Validate email format
   */
  isEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  /**
   * Validate URL format
   */
  isUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Validate JSON string
   */
  isJson(str: string): boolean {
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Validate semver version
   */
  isSemver(version: string): boolean {
    const regex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/;
    return regex.test(version);
  },

  /**
   * Validate that value is within range
   */
  isInRange(value: number, min: number, max: number): boolean {
    return value >= min && value <= max;
  },

  /**
   * Validate that string is not empty
   */
  isNotEmpty(str: string): boolean {
    return str.trim().length > 0;
  },

  /**
   * Validate array has items
   */
  hasItems<T>(arr: T[]): boolean {
    return Array.isArray(arr) && arr.length > 0;
  }
};

/**
 * Async utilities
 */
export const AsyncUtils = {
  /**
   * Delay execution
   */
  delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * Retry function with exponential backoff
   */
  async retry<T>(
    fn: () => Promise<T>,
    maxAttempts = 3,
    baseDelay = 1000
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxAttempts) {
          throw error;
        }
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await this.delay(delay);
      }
    }
    throw new Error('Max attempts exceeded');
  },

  /**
   * Execute with timeout
   */
  async withTimeout<T>(
    fn: () => Promise<T>,
    timeoutMs: number,
    timeoutError = new Error('Operation timed out')
  ): Promise<T> {
    return Promise.race([
      fn(),
      this.delay(timeoutMs).then(() => { throw timeoutError; })
    ]);
  },

  /**
   * Execute functions in parallel with concurrency limit
   */
  async parallel<T, R>(
    items: T[],
    fn: (item: T) => Promise<R>,
    concurrency = 5
  ): Promise<R[]> {
    const results: R[] = [];
    const executing: Promise<void>[] = [];

    for (const item of items) {
      const promise = fn(item).then(result => {
        results.push(result);
      });

      executing.push(promise);

      if (executing.length >= concurrency) {
        await Promise.race(executing);
        executing.splice(
          executing.findIndex(p => p === promise),
          1
        );
      }
    }

    await Promise.all(executing);
    return results;
  }
};

/**
 * Object utilities
 */
export const ObjectUtils = {
  /**
   * Deep clone object
   */
  deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  },

  /**
   * Deep merge objects
   */
  deepMerge<T extends Record<string, any>>(target: T, ...sources: Partial<T>[]): T {
    if (!sources.length) return target;
    const source = sources.shift();

    if (this.isObject(target) && this.isObject(source)) {
      for (const key in source) {
        if (this.isObject(source[key])) {
          if (!target[key]) Object.assign(target, { [key]: {} });
          this.deepMerge(target[key], source[key]);
        } else {
          Object.assign(target, { [key]: source[key] });
        }
      }
    }

    return this.deepMerge(target, ...sources);
  },

  /**
   * Check if value is object
   */
  isObject(item: any): item is Record<string, any> {
    return item && typeof item === 'object' && !Array.isArray(item);
  },

  /**
   * Get nested value from object
   */
  get(obj: any, path: string, defaultValue?: any): any {
    const keys = path.split('.');
    let result = obj;

    for (const key of keys) {
      if (result == null) {
        return defaultValue;
      }
      result = result[key];
    }

    return result !== undefined ? result : defaultValue;
  },

  /**
   * Set nested value in object
   */
  set(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current)) {
        current[key] = {};
      }
      current = current[key];
    }

    current[keys[keys.length - 1]] = value;
  },

  /**
   * Omit keys from object
   */
  omit<T extends Record<string, any>, K extends keyof T>(
    obj: T,
    keys: K[]
  ): Omit<T, K> {
    const result = { ...obj };
    for (const key of keys) {
      delete result[key];
    }
    return result;
  },

  /**
   * Pick keys from object
   */
  pick<T extends Record<string, any>, K extends keyof T>(
    obj: T,
    keys: K[]
  ): Pick<T, K> {
    const result = {} as Pick<T, K>;
    for (const key of keys) {
      if (key in obj) {
        result[key] = obj[key];
      }
    }
    return result;
  }
};

/**
 * Token utilities
 */
export const TokenUtils = {
  /**
   * Estimate tokens in text (rough approximation)
   */
  estimateTokens(text: string): number {
    // Rough approximation: ~4 characters per token
    return Math.ceil(text.length / 4);
  },

  /**
   * Calculate cost from tokens
   */
  calculateCost(inputTokens: number, outputTokens: number): number {
    const inputCost = inputTokens * 0.000003; // $3 per million
    const outputCost = outputTokens * 0.000015; // $15 per million
    return inputCost + outputCost;
  },

  /**
   * Format cost for display
   */
  formatCost(cost: number): string {
    return `$${cost.toFixed(4)}`;
  },

  /**
   * Format token count for display
   */
  formatTokenCount(tokens: number): string {
    if (tokens >= 1000000) {
      return `${(tokens / 1000000).toFixed(1)}M`;
    } else if (tokens >= 1000) {
      return `${(tokens / 1000).toFixed(1)}K`;
    }
    return tokens.toString();
  }
};

/**
 * CLI utilities
 */
export const CliUtils = {
  /**
   * Parse command line arguments
   */
  parseArgs(args: string[]): Record<string, string | boolean> {
    const result: Record<string, string | boolean> = {};

    for (let i = 0; i < args.length; i++) {
      const arg = args[i];

      if (arg.startsWith('--')) {
        const key = arg.slice(2);
        const nextArg = args[i + 1];

        if (nextArg && !nextArg.startsWith('--')) {
          result[key] = nextArg;
          i++; // Skip next arg
        } else {
          result[key] = true;
        }
      }
    }

    return result;
  },

  /**
   * Format error message
   */
  formatError(message: string, error?: Error): string {
    let result = `❌ Error: ${message}`;
    if (error) {
      result += `\n${error.message}`;
      if (error.stack) {
        result += `\n${error.stack}`;
      }
    }
    return result;
  },

  /**
   * Format success message
   */
  formatSuccess(message: string): string {
    return `✅ ${message}`;
  },

  /**
   * Format warning message
   */
  formatWarning(message: string): string {
    return `⚠️  ${message}`;
  },

  /**
   * Format info message
   */
  formatInfo(message: string): string {
    return `ℹ️  ${message}`;
  },

  /**
   * Create progress bar
   */
  createProgress(current: number, total: number, width = 30): string {
    const percentage = Math.min(100, Math.max(0, (current / total) * 100));
    const filled = Math.round((width * percentage) / 100);
    const empty = width - filled;

    return `[${'█'.repeat(filled)}${'░'.repeat(empty)}] ${percentage.toFixed(1)}%`;
  }
};

export default {
  FileUtils,
  StringUtils,
  DateUtils,
  ValidationUtils,
  AsyncUtils,
  ObjectUtils,
  TokenUtils,
  CliUtils
};
