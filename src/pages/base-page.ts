import { Page, Locator } from 'playwright';
import config from 'config';

interface PageSettings {
  gherkinPageName: string;
  domain: string;
  path: string;
}

interface DefaultProperties {
  defaultProtocol: string;
  defaultBaseUrl: string;
}

export abstract class BasePage {
  protected page: Page;
  protected readonly pageKey: string;

  constructor(page: Page, pageKey: string) {
    this.page = page;
    this.pageKey = pageKey;
  }

  /**
   * Build URL from environment variables and settings
   */
  protected getUrl(): string {
    const defaults = config.get<DefaultProperties>('pages.defaultProperties');
    const protocol = process.env.PROTOCOL || defaults.defaultProtocol;
    const baseUrl = process.env.BASE_URL || defaults.defaultBaseUrl;
    
    const pageSettings = config.get<PageSettings>(`pages.urls.${this.pageKey}`);
    if (!pageSettings) {
      throw new Error(`Page settings not found for key: ${this.pageKey}`);
    }

    const domain = pageSettings.domain;
    const path = pageSettings.path;

    let prefix = '';
    if (domain && domain !== '') {
      prefix = `${domain}.`;
    }

    return `${protocol}://${prefix}${baseUrl}${path}`;
  }

  /**
   * Navigate to the page's URL
   */
  async navigate(): Promise<void> {
    const url = this.getUrl();
    console.log(`Navigating to: ${url}`);
    await this.page.goto(url, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 // 30 seconds timeout
    });
    console.log(`Navigation completed to: ${url}`);
  }

  /**
   * Navigate to a specific URL (for custom navigation)
   */
  async goto(url: string): Promise<void> {
    console.log(`Navigating to: ${url}`);
    await this.page.goto(url, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 // 30 seconds timeout
    });
    console.log(`Navigation completed to: ${url}`);
  }

  /**
   * Wait for page to be ready
   */
  async waitForPageReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Wait for element to be attached and then check if it's visible
   * This helps with timing issues, especially in WebKit
   */
  async isElementVisible(locator: Locator): Promise<boolean> {
    try {
      // Wait for element to be attached to DOM
      await locator.waitFor({ state: 'attached', timeout: 30000 });
      // Then check if it's visible
      return await locator.isVisible();
    } catch (error) {
      console.log(`Element not found or not attached: ${error}`);
      return false;
    }
  }
}
