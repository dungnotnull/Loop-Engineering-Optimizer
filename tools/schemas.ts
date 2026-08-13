/**
 * Tool Schemas for Loop Engineering Operations
 *
 * Defines JSON schemas and TypeScript interfaces for all tools
 * used in loop engineering operations.
 *
 * @module tools/schemas
 * @version 1.0.0
 */

// Common base types
export interface ToolContext {
  sessionId: string;
  timestamp: Date;
  userId?: string;
  metadata: Record<string, unknown>;
}

export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: ToolError;
  metadata?: Record<string, unknown>;
}

export interface ToolError {
  code: string;
  message: string;
  details?: unknown;
  stack?: string;
}

// Audit Tool Schema
export interface AuditToolInput {
  repositoryPath: string;
  suggest?: boolean;
  verbose?: boolean;
  filters?: AuditFilters;
  outputFormat?: 'json' | 'markdown' | 'html';
}

export interface AuditFilters {
  severity?: 'low' | 'medium' | 'high' | 'critical';
  category?: string[];
  filePattern?: string;
  excludePattern?: string;
}

export interface AuditResult {
  score: number;
  issues: AuditIssue[];
  suggestions: AuditSuggestion[];
  summary: AuditSummary;
  timestamp: Date;
}

export interface AuditIssue {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  file: string;
  line?: number;
  message: string;
  recommendation?: string;
  effort?: 'low' | 'medium' | 'high';
  impact?: 'low' | 'medium' | 'high';
}

export interface AuditSuggestion {
  id: string;
  priority: number;
  title: string;
  description: string;
  steps: string[];
  expectedOutcome: string;
  estimatedEffort: string;
}

export interface AuditSummary {
  totalIssues: number;
  criticalIssues: number;
  highIssues: number;
  mediumIssues: number;
  lowIssues: number;
  readinessScore: number;
}

// Cost Calculator Tool Schema
export interface CostCalculatorInput {
  pattern: string;
  autonomyLevel: 'L1' | 'L2';
  frequency: string;
  contextWindowTokens: number;
  outputTokens: number;
  operations: CostOperation[];
  duration?: string;
}

export interface CostOperation {
  type: 'read' | 'write' | 'search' | 'audit' | 'sync';
  frequency: number;
  tokensPerOperation: number;
}

export interface CostResult {
  estimatedCostPerPeriod: CostBreakdown;
  estimatedTokensPerPeriod: TokenBreakdown;
  recommendations: CostRecommendation[];
  optimizationOpportunities: OptimizationOpportunity[];
}

export interface CostBreakdown {
  inputTokenCost: number;
  outputTokenCost: number;
  totalCost: number;
  byOperationType: Record<string, number>;
}

export interface TokenBreakdown {
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  byOperationType: Record<string, { input: number; output: number }>;
}

export interface CostRecommendation {
  type: 'reduce-frequency' | 'optimize-context' | 'cache-results' | 'batch-operations';
  description: string;
  potentialSavings: number;
  implementation: string;
}

export interface OptimizationOpportunity {
  area: string;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  savingsPercentage: number;
  implementationComplexity: 'low' | 'medium' | 'high';
}

// Sync Engine Tool Schema
export interface SyncEngineInput {
  sourcePath: string;
  targetPath: string;
  operation: 'detect' | 'sync' | 'validate' | 'resolve';
  strategy: SyncStrategy;
  backup?: boolean;
  dryRun?: boolean;
}

export interface SyncStrategy {
  conflictResolution: 'source-wins' | 'target-wins' | 'manual' | 'timestamp';
  mergeStrategy: 'merge' | 'replace' | 'append';
  driftDetection: 'strict' | 'lenient' | 'custom';
  customDriftRules?: DriftRule[];
}

export interface DriftRule {
  name: string;
  type: 'content' | 'structure' | 'metadata' | 'custom';
  pattern: string;
  severity: 'ignore' | 'info' | 'warning' | 'error';
  action?: string;
}

export interface SyncResult {
  hasDrift: boolean;
  drifts: DriftItem[];
  syncPerformed: boolean;
  syncedFiles: string[];
  conflicts: SyncConflict[];
  summary: SyncSummary;
}

export interface DriftItem {
  type: 'content' | 'structure' | 'metadata' | 'missing-file';
  file: string;
  severity: 'ignore' | 'info' | 'warning' | 'error';
  description: string;
  expected?: string;
  actual?: string;
}

export interface SyncConflict {
  file: string;
  type: 'content' | 'structure' | 'metadata';
  sourceValue: string;
  targetValue: string;
  resolution?: string;
}

export interface SyncSummary {
  filesScanned: number;
  driftsFound: number;
  driftsResolved: number;
  filesSynced: number;
  conflictsFound: number;
  conflictsResolved: number;
  errors: number;
}

// Worktree Manager Tool Schema
export interface WorktreeManagerInput {
  operation: 'create' | 'cleanup' | 'list' | 'switch' | 'remove';
  branchName?: string;
  baseBranch?: string;
  worktreePath?: string;
  force?: boolean;
  keepWhenComplete?: boolean;
}

export interface WorktreeResult {
  success: boolean;
  worktreeId?: string;
  worktrees?: WorktreeInfo[];
  operation: string;
  timestamp: Date;
  error?: string;
}

export interface WorktreeInfo {
  id: string;
  branchName: string;
  path: string;
  baseBranch: string;
  createdAt: Date;
  lastActivity: Date;
  status: 'active' | 'idle' | 'completed' | 'failed';
  verifierGate?: string;
}

// Pattern Selection Tool Schema
export interface PatternSelectionInput {
  teamCadence: TeamCadence;
  riskTolerance: RiskTolerance;
  teamSize: number;
  automationComfort: AutomationComfort;
  useCase: string[];
  constraints?: Constraint[];
}

export type TeamCadence = 'continuous' | 'hourly' | 'daily' | 'on-demand';
export type RiskTolerance = 'low' | 'medium' | 'high';
export type AutomationComfort = 'manual' | 'assisted' | 'automated';

export interface Constraint {
  type: 'budget' | 'time' | 'resources' | 'permissions';
  description: string;
  impact: 'low' | 'medium' | 'high';
}

export interface PatternSelectionResult {
  recommendedPattern: Pattern;
  alternatives: Pattern[];
  reasoning: string;
  implementationSteps: string[];
  prerequisites: string[];
  expectedOutcomes: string[];
  risks: Risk[];
}

export interface Pattern {
  name: string;
  description: string;
  suitableFor: string[];
  estimatedCost: CostEstimate;
  autonomyLevel: 'L1' | 'L2';
  complexity: 'low' | 'medium' | 'high';
}

export interface CostEstimate {
  setup: string;
  recurring: string;
  currency?: string;
}

export interface Risk {
  type: string;
  severity: 'low' | 'medium' | 'high';
  mitigation: string;
}

// JSON Schema definitions for validation
export const AUDIT_TOOL_SCHEMA = {
  type: 'object',
  properties: {
    repositoryPath: { type: 'string' },
    suggest: { type: 'boolean' },
    verbose: { type: 'boolean' },
    filters: {
      type: 'object',
      properties: {
        severity: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
        category: { type: 'array', items: { type: 'string' } },
        filePattern: { type: 'string' },
        excludePattern: { type: 'string' }
      }
    },
    outputFormat: { type: 'string', enum: ['json', 'markdown', 'html'] }
  },
  required: ['repositoryPath']
};

export const COST_CALCULATOR_SCHEMA = {
  type: 'object',
  properties: {
    pattern: { type: 'string' },
    autonomyLevel: { type: 'string', enum: ['L1', 'L2'] },
    frequency: { type: 'string' },
    contextWindowTokens: { type: 'number' },
    outputTokens: { type: 'number' },
    operations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['read', 'write', 'search', 'audit', 'sync'] },
          frequency: { type: 'number' },
          tokensPerOperation: { type: 'number' }
        },
        required: ['type', 'frequency', 'tokensPerOperation']
      }
    },
    duration: { type: 'string' }
  },
  required: ['pattern', 'autonomyLevel', 'frequency', 'operations']
};

export const SYNC_ENGINE_SCHEMA = {
  type: 'object',
  properties: {
    sourcePath: { type: 'string' },
    targetPath: { type: 'string' },
    operation: { type: 'string', enum: ['detect', 'sync', 'validate', 'resolve'] },
    strategy: {
      type: 'object',
      properties: {
        conflictResolution: { type: 'string', enum: ['source-wins', 'target-wins', 'manual', 'timestamp'] },
        mergeStrategy: { type: 'string', enum: ['merge', 'replace', 'append'] },
        driftDetection: { type: 'string', enum: ['strict', 'lenient', 'custom'] },
        customDriftRules: { type: 'array' }
      },
      required: ['conflictResolution', 'mergeStrategy', 'driftDetection']
    },
    backup: { type: 'boolean' },
    dryRun: { type: 'boolean' }
  },
  required: ['sourcePath', 'targetPath', 'operation', 'strategy']
};

export const WORKTREE_MANAGER_SCHEMA = {
  type: 'object',
  properties: {
    operation: { type: 'string', enum: ['create', 'cleanup', 'list', 'switch', 'remove'] },
    branchName: { type: 'string' },
    baseBranch: { type: 'string' },
    worktreePath: { type: 'string' },
    force: { type: 'boolean' },
    keepWhenComplete: { type: 'boolean' }
  },
  required: ['operation']
};

export const PATTERN_SELECTION_SCHEMA = {
  type: 'object',
  properties: {
    teamCadence: { type: 'string', enum: ['continuous', 'hourly', 'daily', 'on-demand'] },
    riskTolerance: { type: 'string', enum: ['low', 'medium', 'high'] },
    teamSize: { type: 'number' },
    automationComfort: { type: 'string', enum: ['manual', 'assisted', 'automated'] },
    useCase: { type: 'array', items: { type: 'string' } },
    constraints: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['budget', 'time', 'resources', 'permissions'] },
          description: { type: 'string' },
          impact: { type: 'string', enum: ['low', 'medium', 'high'] }
        },
        required: ['type', 'description', 'impact']
      }
    }
  },
  required: ['teamCadence', 'riskTolerance', 'teamSize', 'automationComfort', 'useCase']
};
