import * as fs from 'fs';
import * as path from 'path';

/**
 * Manages test reporting structure: reports/<browser>/<test-name>/screenshots/
 */
export class ReportManager {
  private static instance: ReportManager;
  private browser: string = 'chrome'; // Default browser
  private currentScenarioName: string = '';
  private stepCounter: number = 0;
  private reportsPath: string;
  private clearedBrowsers: Set<string> = new Set(); // Track cleared browsers

  private constructor() {
    this.reportsPath = path.join(process.cwd(), 'reports');
  }

  static getInstance(): ReportManager {
    if (!ReportManager.instance) {
      ReportManager.instance = new ReportManager();
    }
    return ReportManager.instance;
  }

  /**
   * Clear only the current browser's screenshot folders before starting new test run
   * This preserves cucumber reports while cleaning screenshot directories
   */
  clearBrowserReports(): void {
    const browserReportsPath = path.join(this.reportsPath, this.browser);
    
    // Ensure reports directory and browser-specific directory exist first
    if (!fs.existsSync(this.reportsPath)) {
      fs.mkdirSync(this.reportsPath, { recursive: true });
    }
    if (!fs.existsSync(browserReportsPath)) {
      fs.mkdirSync(browserReportsPath, { recursive: true });
    }
    
    // Clear only the test scenario folders (which contain screenshots)
    // This preserves cucumber reports (cucumber-report.html/json) in the browser folder
    if (fs.existsSync(browserReportsPath)) {
      const items = fs.readdirSync(browserReportsPath);
      for (const item of items) {
        const itemPath = path.join(browserReportsPath, item);
        const stat = fs.statSync(itemPath);
        
        // Only remove directories (test scenarios), keep files (cucumber reports)
        if (stat.isDirectory()) {
          fs.rmSync(itemPath, { recursive: true, force: true });
        }
      }
      console.log(`🧹 Cleared ${this.browser} screenshot folders`);
    }
  }

  /**
   * Clear the entire reports folder before starting new test run
   * @deprecated Use clearBrowserReports() instead for browser-specific cleaning
   */
  clearReportsFolder(): void {
    if (fs.existsSync(this.reportsPath)) {
      fs.rmSync(this.reportsPath, { recursive: true, force: true });
    }
    fs.mkdirSync(this.reportsPath, { recursive: true });
    console.log('🧹 Cleared reports folder');
  }

  /**
   * Set the current browser for this test run and clear its reports if not already done
   */
  setBrowser(browser: string): void {
    this.browser = browser;
    console.log(`📱 Browser set to: ${browser}`);
    
    // Clear browser reports only once per session
    if (!this.clearedBrowsers.has(browser)) {
      this.clearBrowserReports();
      this.clearedBrowsers.add(browser);
    }
  }

  /**
   * Set the current scenario name and reset step counter
   */
  setScenario(scenarioName: string): void {
    this.currentScenarioName = this.sanitizeName(scenarioName);
    this.stepCounter = 0;
    console.log(`📝 Scenario set to: ${this.currentScenarioName}`);
  }

  /**
   * Get the next screenshot filename with step counter
   */
  getNextScreenshotPath(stepType: 'before' | 'after', stepName: string): string {
    // Only increment counter for 'before' steps
    if (stepType === 'before') {
      this.stepCounter++;
    }
    
    const sanitizedStepName = this.sanitizeName(stepName);
    const filename = `${this.stepCounter.toString().padStart(2, '0')}-${stepType}-${sanitizedStepName}.png`;
    
    const screenshotDir = path.join(
      this.reportsPath,
      this.browser,
      this.currentScenarioName,
      'screenshots'
    );

    // Ensure directory exists
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    return path.join(screenshotDir, filename);
  }

  /**
   * Get a custom screenshot path for specific use cases (like failures)
   */
  getCustomScreenshotPath(filename: string): string {
    const sanitizedFilename = this.sanitizeName(filename);
    const screenshotDir = path.join(
      this.reportsPath,
      this.browser,
      this.currentScenarioName,
      'screenshots'
    );

    // Ensure directory exists
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    return path.join(screenshotDir, `${sanitizedFilename}.png`);
  }

  /**
   * Get the reports directory for the current browser and scenario
   */
  getScenarioReportsPath(): string {
    return path.join(this.reportsPath, this.browser, this.currentScenarioName);
  }

  /**
   * Get browser-specific cucumber report paths
   */
  getCucumberReportPaths(): { html: string; json: string } {
    return {
      html: path.join(this.reportsPath, `cucumber-report-${this.browser}.html`),
      json: path.join(this.reportsPath, `cucumber-report-${this.browser}.json`)
    };
  }

  /**
   * Sanitize names for file system usage
   */
  private sanitizeName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  }

  /**
   * Get current browser
   */
  getCurrentBrowser(): string {
    return this.browser;
  }

  /**
   * Get current scenario name
   */
  getCurrentScenario(): string {
    return this.currentScenarioName;
  }

  /**
   * Reset step counter (useful for new scenarios)
   */
  resetStepCounter(): void {
    this.stepCounter = 0;
  }
}