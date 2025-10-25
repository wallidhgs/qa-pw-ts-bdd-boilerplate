import { World, IWorldOptions, setWorldConstructor } from '@cucumber/cucumber';
import {
  Browser,
  BrowserContext,
  Page,
  chromium,
  firefox,
  webkit,
} from 'playwright';
import { ReportManager } from './report-manager';
import config from 'config';

export interface CustomWorldOptions extends IWorldOptions {
  headless?: boolean;
  slowMo?: number;
  devtools?: boolean;
}

export class CustomWorld extends World {
  public browser?: Browser;
  public context?: BrowserContext;
  public page?: Page;
  public reportManager: ReportManager;

  constructor(options: CustomWorldOptions) {
    super(options);
    this.reportManager = ReportManager.getInstance();
  }

  private getDefaultBrowser(): string {
    // Check BROWSER environment variable
    const browserEnv = process.env.BROWSER?.toLowerCase();

    switch (browserEnv) {
      case 'chrome':
      case 'chromium':
        return 'chromium';
      case 'firefox':
        return 'firefox';
      case 'webkit':
      case 'safari':
        return 'webkit';
      default:
        // Fallback to config default
        return config.get('browser.defaultBrowser');
    }
  }

  async init(browserName?: string): Promise<void> {
    // Get default config settings
    const browserConfig = config.get('browser') as {
      headless: boolean;
      slowMo: number;
      devtools: boolean;
    };

    // Start with config defaults
    let headless: boolean = browserConfig.headless;
    let slowMo: number = browserConfig.slowMo;
    let devtools: boolean = browserConfig.devtools;

    // Check if we're in debug mode (DEVTOOLS is set to true)
    const isDebugMode = process.env.DEVTOOLS === 'true';

    // Check if we're in headed mode (HEADLESS is explicitly set to false)
    const isHeadedMode = process.env.HEADLESS === 'false';

    if (isDebugMode) {
      // Debug mode: visible browser with devtools and slower execution
      headless = false;
      slowMo = 1000;
      devtools = true;
    } else if (isHeadedMode) {
      // Headed mode: visible browser but no devtools or slow motion
      headless = false;
      slowMo = 0;
      devtools = false;
    }

    // Override individual settings if environment variables are provided
    if (process.env.HEADLESS !== undefined) {
      headless = process.env.HEADLESS !== 'false';
    }

    if (process.env.SLOW_MO !== undefined) {
      slowMo = parseInt(process.env.SLOW_MO || '0', 10);
    }

    if (process.env.DEVTOOLS !== undefined) {
      devtools = process.env.DEVTOOLS === 'true';
    }

    // Use provided browser name or determine from environment/config
    const browserToLaunch = browserName || this.getDefaultBrowser();

    // Launch browser based on the specified browser name
    switch (browserToLaunch.toLowerCase()) {
      case 'firefox':
        this.browser = await firefox.launch({ headless, slowMo, devtools });
        break;
      case 'webkit':
      case 'safari':
        this.browser = await webkit.launch({ headless, slowMo, devtools });
        break;
      case 'chromium':
      case 'chrome':
      default:
        this.browser = await chromium.launch({ headless, slowMo, devtools });
        break;
    }

    // Normalize browser name for consistent folder naming
    // Always use 'chrome' for chromium-based browsers, keep others as-is
    const normalizedBrowser =
      browserToLaunch.toLowerCase() === 'chromium'
        ? 'chrome'
        : browserToLaunch.toLowerCase();

    // Set browser in ReportManager for proper folder structure
    this.reportManager.setBrowser(normalizedBrowser);

    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      ignoreHTTPSErrors: true,
    });

    this.page = await this.context.newPage();

    // Set default timeouts
    this.page.setDefaultTimeout(30000);
    this.page.setDefaultNavigationTimeout(30000);
  }

  async cleanup(): Promise<void> {
    if (this.page) {
      await this.page.close();
    }
    if (this.context) {
      await this.context.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
  }

  async takeScreenshot(name: string): Promise<void> {
    if (this.page) {
      const screenshotPath = this.reportManager.getCustomScreenshotPath(name);
      await this.page.screenshot({
        path: screenshotPath,
        fullPage: true,
      });
      console.log(`📸 Screenshot saved: ${screenshotPath}`);
    }
  }

  async takeStepScreenshot(
    stepType: 'before' | 'after',
    stepName: string
  ): Promise<void> {
    if (this.page) {
      const screenshotPath = this.reportManager.getNextScreenshotPath(
        stepType,
        stepName
      );
      await this.page.screenshot({
        path: screenshotPath,
        fullPage: true,
      });
      console.log(`📸 Step screenshot saved: ${screenshotPath}`);
    }
  }

  async setViewport(width: number, height: number): Promise<void> {
    if (this.page) {
      await this.page.setViewportSize({ width, height });
    }
  }
}

setWorldConstructor(CustomWorld);
