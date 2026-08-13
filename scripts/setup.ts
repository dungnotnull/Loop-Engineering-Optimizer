/**
 * Local Setup Script for Loop Engineering Optimizer
 *
 * This script handles the initial setup and configuration
 * of the loop engineering environment.
 *
 * @module scripts/setup
 * @version 1.0.0
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface SetupConfig {
  skipDeps?: boolean;
  skipBuild?: boolean;
  verbose?: boolean;
}

interface SetupResult {
  success: boolean;
  steps: SetupStep[];
  errors: string[];
  duration: number;
}

interface SetupStep {
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration: number;
  output?: string;
  error?: string;
}

/**
 * Main setup function
 */
export async function runSetup(config: SetupConfig = {}): Promise<SetupResult> {
  const startTime = Date.now();
  const steps: SetupStep[] = [];
  const errors: string[] = [];

  try {
    // Step 1: Check prerequisites
    await runStep(steps, 'Checking prerequisites', async () => {
      await checkPrerequisites();
    });

    // Step 2: Install dependencies
    if (!config.skipDeps) {
      await runStep(steps, 'Installing dependencies', async () => {
        await installDependencies();
      });
    }

    // Step 3: Build project
    if (!config.skipBuild) {
      await runStep(steps, 'Building project', async () => {
        await buildProject();
      });
    }

    // Step 4: Initialize configuration
    await runStep(steps, 'Initializing configuration', async () => {
      await initializeConfig();
    });

    // Step 5: Verify installation
    await runStep(steps, 'Verifying installation', async () => {
      await verifyInstallation();
    });

    return {
      success: true,
      steps,
      errors,
      duration: Date.now() - startTime
    };

  } catch (error) {
    return {
      success: false,
      steps,
      errors: [error instanceof Error ? error.message : String(error)],
      duration: Date.now() - startTime
    };
  }
}

/**
 * Run a single setup step
 */
async function runStep(
  steps: SetupStep[],
  name: string,
  fn: () => Promise<void>
): Promise<void> {
  const step: SetupStep = {
    name,
    status: 'running',
    duration: 0
  };
  steps.push(step);

  const startTime = Date.now();

  try {
    await fn();
    step.status = 'completed';
    step.duration = Date.now() - startTime;
  } catch (error) {
    step.status = 'failed';
    step.duration = Date.now() - startTime;
    step.error = error instanceof Error ? error.message : String(error);
    throw error;
  }
}

/**
 * Check system prerequisites
 */
async function checkPrerequisites(): Promise<void> {
  const requiredCommands = [
    'node',
    'npm',
    'git'
  ];

  for (const cmd of requiredCommands) {
    try {
      await execAsync(`${cmd} --version`);
    } catch (error) {
      throw new Error(`Required command '${cmd}' not found. Please install ${cmd}.`);
    }
  }

  // Check Node.js version
  const { stdout } = await execAsync('node --version');
  const version = stdout.trim().replace('v', '');
  const majorVersion = parseInt(version.split('.')[0]);

  if (majorVersion < 18) {
    throw new Error(`Node.js version ${version} is too old. Please use Node.js 18 or higher.`);
  }
}

/**
 * Install project dependencies
 */
async function installDependencies(): Promise<void> {
  try {
    await execAsync('npm install', { cwd: process.cwd() });
  } catch (error) {
    throw new Error(`Failed to install dependencies: ${error}`);
  }
}

/**
 * Build the project
 */
async function buildProject(): Promise<void> {
  try {
    await execAsync('npm run build', { cwd: process.cwd() });
  } catch (error) {
    throw new Error(`Failed to build project: ${error}`);
  }
}

/**
 * Initialize configuration files
 */
async function initializeConfig(): Promise<void> {
  const fs = await import('fs/promises');
  const path = await import('path');

  const configDir = path.join(process.cwd(), 'config');
  const defaultConfigPath = path.join(configDir, 'default.json');

  // Create config directory if it doesn't exist
  try {
    await fs.mkdir(configDir, { recursive: true });
  } catch (error) {
    // Directory might already exist
  }

  // Create default config if it doesn't exist
  try {
    await fs.access(defaultConfigPath);
  } catch {
    const defaultConfig = {
      version: '1.0.0',
      environment: 'development',
      features: {
        costOptimization: true,
        stateSync: true,
        worktreeIsolation: true
      },
      limits: {
        maxConcurrentWorktrees: 5,
        maxOperationCost: 0.50,
        maxDailyCost: 10.00
      }
    };

    await fs.writeFile(defaultConfigPath, JSON.stringify(defaultConfig, null, 2));
  }
}

/**
 * Verify the installation
 */
async function verifyInstallation(): Promise<void> {
  const fs = await import('fs/promises');
  const path = await import('path');

  // Check key files exist
  const requiredFiles = [
    'package.json',
    'SKILL.md',
    'PROJECT-detail.md'
  ];

  for (const file of requiredFiles) {
    try {
      await fs.access(path.join(process.cwd(), file));
    } catch (error) {
      throw new Error(`Required file '${file}' not found after installation.`);
    }
  }

  // Verify directories exist
  const requiredDirs = ['hooks', 'tools', 'references', 'scripts'];
  for (const dir of requiredDirs) {
    try {
      await fs.access(path.join(process.cwd(), dir));
    } catch (error) {
      throw new Error(`Required directory '${dir}' not found after installation.`);
    }
  }
}

/**
 * CLI entry point
 */
if (require.main === module) {
  const args = process.argv.slice(2);
  const config: SetupConfig = {
    skipDeps: args.includes('--skip-deps'),
    skipBuild: args.includes('--skip-build'),
    verbose: args.includes('--verbose')
  };

  runSetup(config)
    .then((result) => {
      if (result.success) {
        console.log('✅ Setup completed successfully');
        console.log(`⏱️  Duration: ${result.duration}ms`);
        console.log('\nSteps completed:');
        result.steps.forEach(step => {
          const icon = step.status === 'completed' ? '✅' : step.status === 'failed' ? '❌' : '⏳';
          console.log(`  ${icon} ${step.name} (${step.duration}ms)`);
        });
      } else {
        console.error('❌ Setup failed');
        console.error('\nErrors:');
        result.errors.forEach(error => {
          console.error(`  - ${error}`);
        });
        console.error('\nSteps completed:');
        result.steps.forEach(step => {
          const icon = step.status === 'completed' ? '✅' : step.status === 'failed' ? '❌' : '⏳';
          console.log(`  ${icon} ${step.name} (${step.duration}ms)`);
        });
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error('❌ Unexpected error during setup:', error);
      process.exit(1);
    });
}
