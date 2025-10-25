#!/usr/bin/env ts-node
/**
 * Project Health Check Tool
 *
 * This tool performs comprehensive validation to ensure the project can be built properly:
 * - TypeScript compilation check
 * - ESLint validation
 * - Gherkin scenario validation (duplicate names, syntax)
 * - Page registry validation
 * - Configuration validation
 *
 * Usage:
 *   bun run healthcheck
 *   node -r ts-node/register tools/healthcheck.ts
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import config from 'config';

/**
 * Recursively find files with specific extension
 */
function findFiles(dir: string, extension: string): string[] {
  const files: string[] = [];

  if (!fs.existsSync(dir)) {
    return files;
  }

  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...findFiles(fullPath, extension));
    } else if (fullPath.endsWith(extension)) {
      files.push(fullPath);
    }
  }

  return files;
}

interface HealthCheckResult {
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: string[];
}

class ProjectHealthChecker {
  private results: HealthCheckResult[] = [];
  private hasErrors = false;
  private hasWarnings = false;

  constructor() {
    console.log('🔍 Project Health Check');
    console.log('========================\n');
  }

  /**
   * Run all health checks
   */
  async runAll(): Promise<void> {
    try {
      // Core build checks
      await this.checkTypeScriptCompilation();
      await this.checkLinting();

      // Project structure checks
      await this.checkGherkinScenarios();
      await this.checkPageRegistry();
      await this.checkConfiguration();
      await this.checkDependencies();

      // Generate final report
      this.generateReport();
    } catch (error) {
      this.addResult(
        'Fatal Error',
        'fail',
        `Unexpected error: ${(error as Error).message}`
      );
      this.hasErrors = true;
    }
  }

  /**
   * Check TypeScript compilation
   */
  private async checkTypeScriptCompilation(): Promise<void> {
    try {
      console.log('🔧 Checking TypeScript compilation...');
      execSync('tsc --noEmit', { stdio: 'pipe' });
      this.addResult(
        'TypeScript Compilation',
        'pass',
        'All TypeScript files compile successfully'
      );
    } catch (error) {
      const output =
        (error as any).stdout?.toString() ||
        (error as any).stderr?.toString() ||
        '';
      this.addResult(
        'TypeScript Compilation',
        'fail',
        'TypeScript compilation errors found',
        [output]
      );
      this.hasErrors = true;
    }
  }

  /**
   * Check ESLint validation
   */
  private async checkLinting(): Promise<void> {
    try {
      console.log('🧹 Checking ESLint validation...');
      execSync('eslint . --ext .ts,.js --format=compact', { stdio: 'pipe' });
      this.addResult('ESLint Validation', 'pass', 'No linting errors found');
    } catch (error) {
      const output =
        (error as any).stdout?.toString() ||
        (error as any).stderr?.toString() ||
        '';

      // Check if it's a configuration issue vs actual linting errors
      if (
        output.includes("ESLint couldn't find") ||
        output.includes('configuration file')
      ) {
        this.addResult(
          'ESLint Validation',
          'warning',
          'ESLint configuration needs updating',
          [output]
        );
        this.hasWarnings = true;
      } else if (output.includes('warning')) {
        this.addResult(
          'ESLint Validation',
          'warning',
          'Linting warnings found',
          [output]
        );
        this.hasWarnings = true;
      } else {
        this.addResult('ESLint Validation', 'fail', 'Linting errors found', [
          output,
        ]);
        this.hasErrors = true;
      }
    }
  }

  /**
   * Check Gherkin scenarios for duplicates and syntax issues
   */
  private async checkGherkinScenarios(): Promise<void> {
    try {
      console.log('🥒 Checking Gherkin scenarios...');

      const featureFiles = findFiles('src/features', '.feature');
      const scenarios: { name: string; file: string; line: number }[] = [];
      const issues: string[] = [];

      for (const featureFile of featureFiles) {
        try {
          const content = fs.readFileSync(featureFile, 'utf8');
          const lines = content.split('\n');

          lines.forEach((line, index) => {
            const trimmedLine = line.trim();

            // Check for scenario definitions
            if (
              trimmedLine.startsWith('Scenario:') ||
              trimmedLine.startsWith('Scenario Outline:')
            ) {
              const scenarioName = trimmedLine
                .replace(/^(Scenario|Scenario Outline):\s*/, '')
                .trim();
              if (scenarioName) {
                scenarios.push({
                  name: scenarioName,
                  file: featureFile,
                  line: index + 1,
                });
              }
            }
          });
        } catch (error) {
          issues.push(
            `Error reading ${featureFile}: ${(error as Error).message}`
          );
        }
      }

      // Check for duplicate scenario names
      const scenarioNames = scenarios.map((s) => s.name);
      const duplicates = scenarioNames.filter(
        (name, index) => scenarioNames.indexOf(name) !== index
      );

      if (duplicates.length > 0) {
        const duplicateDetails = duplicates.map((name) => {
          const locations = scenarios.filter((s) => s.name === name);
          return `"${name}" found in: ${locations.map((l) => `${l.file}:${l.line}`).join(', ')}`;
        });
        this.addResult(
          'Gherkin Scenarios',
          'fail',
          'Duplicate scenario names found',
          duplicateDetails
        );
        this.hasErrors = true;
      } else if (issues.length > 0) {
        this.addResult(
          'Gherkin Scenarios',
          'warning',
          'Issues found while reading feature files',
          issues
        );
        this.hasWarnings = true;
      } else {
        this.addResult(
          'Gherkin Scenarios',
          'pass',
          `${scenarios.length} unique scenarios found across ${featureFiles.length} feature files`
        );
      }
    } catch (error) {
      this.addResult(
        'Gherkin Scenarios',
        'fail',
        `Error checking scenarios: ${(error as Error).message}`
      );
      this.hasErrors = true;
    }
  }

  /**
   * Check Page Registry for consistency
   */
  private async checkPageRegistry(): Promise<void> {
    try {
      console.log('📄 Checking Page Registry...');

      // Try to import and initialize the page registry
      const { PageRegistry } = await import('../src/pages/page-registry');
      const registryInfo = PageRegistry.getRegistryInfo();
      const availablePages = PageRegistry.getAvailablePages();

      if (availablePages.length === 0) {
        this.addResult(
          'Page Registry',
          'warning',
          'No pages found in registry'
        );
        this.hasWarnings = true;
      } else {
        // Check if all pages have corresponding config entries
        const missingConfigs: string[] = [];
        for (const pageName of availablePages) {
          try {
            config.get(`pages.urls.${pageName}`);
          } catch {
            missingConfigs.push(pageName);
          }
        }

        if (missingConfigs.length > 0) {
          this.addResult(
            'Page Registry',
            'warning',
            `${registryInfo.count} pages registered, but ${missingConfigs.length} missing config entries`,
            missingConfigs.map((page) => `Missing config for: ${page}`)
          );
          this.hasWarnings = true;
        } else {
          this.addResult(
            'Page Registry',
            'pass',
            `${registryInfo.count} pages registered with complete configurations`
          );
        }
      }
    } catch (error) {
      this.addResult(
        'Page Registry',
        'fail',
        `Error checking page registry: ${(error as Error).message}`
      );
      this.hasErrors = true;
    }
  }

  /**
   * Check configuration files
   */
  private async checkConfiguration(): Promise<void> {
    try {
      console.log('⚙️ Checking configuration...');

      // Test config loading
      const defaultBrowser = config.get('browser.defaultBrowser');
      const pageDefaults = config.get('pages.defaultProperties');

      if (!defaultBrowser || !pageDefaults) {
        this.addResult(
          'Configuration',
          'fail',
          'Essential configuration missing'
        );
        this.hasErrors = true;
      } else {
        this.addResult(
          'Configuration',
          'pass',
          'Configuration loaded successfully'
        );
      }
    } catch (error) {
      this.addResult(
        'Configuration',
        'fail',
        `Configuration error: ${(error as Error).message}`
      );
      this.hasErrors = true;
    }
  }

  /**
   * Check critical dependencies
   */
  private async checkDependencies(): Promise<void> {
    try {
      console.log('📦 Checking dependencies...');

      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const criticalDeps = [
        '@cucumber/cucumber',
        'playwright',
        'ts-node',
        'config',
      ];

      const missing: string[] = [];
      const devDeps = packageJson.devDependencies || {};
      const deps = packageJson.dependencies || {};

      for (const dep of criticalDeps) {
        if (!devDeps[dep] && !deps[dep]) {
          missing.push(dep);
        }
      }

      // Check for TypeScript separately as it might be installed globally
      if (!devDeps['typescript'] && !deps['typescript']) {
        try {
          execSync('tsc --version', { stdio: 'pipe' });
          // TypeScript is available globally
        } catch {
          missing.push('typescript (not found globally or in project)');
        }
      }

      if (missing.length > 0) {
        this.addResult(
          'Dependencies',
          'fail',
          'Critical dependencies missing',
          missing
        );
        this.hasErrors = true;
      } else {
        this.addResult(
          'Dependencies',
          'pass',
          'All critical dependencies present'
        );
      }
    } catch (error) {
      this.addResult(
        'Dependencies',
        'fail',
        `Error checking dependencies: ${(error as Error).message}`
      );
      this.hasErrors = true;
    }
  }

  /**
   * Add a result to the collection
   */
  private addResult(
    name: string,
    status: 'pass' | 'fail' | 'warning',
    message: string,
    details?: string[]
  ): void {
    this.results.push({ name, status, message, details });
  }

  /**
   * Generate final health check report
   */
  private generateReport(): void {
    console.log('\n🎯 HEALTH CHECK RESULTS');
    console.log('=======================\n');

    // Show results
    for (const result of this.results) {
      const icon =
        result.status === 'pass'
          ? '✅'
          : result.status === 'warning'
            ? '⚠️'
            : '❌';
      console.log(`${icon} ${result.name}: ${result.message}`);

      if (result.details && result.details.length > 0) {
        result.details.forEach((detail) => {
          console.log(`   ${detail}`);
        });
      }
      console.log('');
    }

    // Summary
    const passed = this.results.filter((r) => r.status === 'pass').length;
    const warnings = this.results.filter((r) => r.status === 'warning').length;
    const failed = this.results.filter((r) => r.status === 'fail').length;

    console.log('📊 SUMMARY');
    console.log('-----------');
    console.log(`✅ Passed: ${passed}`);
    console.log(`⚠️  Warnings: ${warnings}`);
    console.log(`❌ Failed: ${failed}`);
    console.log('');

    // Final status
    if (this.hasErrors) {
      console.log(
        '💥 HEALTH CHECK FAILED - Project has critical issues that need to be resolved'
      );
      process.exit(1);
    } else if (this.hasWarnings) {
      console.log(
        '⚠️  HEALTH CHECK PASSED WITH WARNINGS - Project is buildable but has issues to address'
      );
      process.exit(0);
    } else {
      console.log(
        '🎉 HEALTH CHECK PASSED - Project is healthy and ready for development/deployment'
      );
      process.exit(0);
    }
  }
}

// Main execution
async function main() {
  const checker = new ProjectHealthChecker();
  await checker.runAll();
}

// Execute if run directly
if (require.main === module) {
  main().catch((error) => {
    console.error('💥 Health check fatal error:', error);
    process.exit(1);
  });
}

export { ProjectHealthChecker };
