import { Page } from 'playwright';
import { BasePage } from './base-page';

// Import all page classes here for auto-discovery
import { LoginPage } from './login/account/login-page';
// Add future page imports here:
// import { HomePage } from './home/home-page';
// import { DashboardPage } from './dashboard/dashboard-page';

// Define the constructor type for pages
type PageConstructor = new (page: Page) => BasePage;

/**
 * Registry of all available pages with automatic discovery
 * No need to manually maintain page name mappings - they are discovered from the page classes themselves
 */
export class PageRegistry {
  private static registry: Map<string, PageConstructor> | null = null;

  /**
   * Initialize the registry by discovering page names dynamically from page classes properties
   */
  private static initializeRegistry(): Map<string, PageConstructor> {
    if (this.registry) {
      return this.registry;
    }

    // List all page classes that should be auto-discovered
    // Only need to add the import and class reference here - no manual name mapping needed
    // NOTE: Only add classes that extend BasePage
    const pageClasses: PageConstructor[] = [
      LoginPage,
      // Add future page classes here (must extend BasePage):
      // HomePage,
      // DashboardPage,
    ];

    this.registry = new Map();

    // Create dummy page instance for pageKey discovery (no actual operations performed)
    const dummyPage = {
      goto: () => Promise.resolve(),
      waitForLoadState: () => Promise.resolve(),
      locator: () => ({
        waitFor: () => Promise.resolve(),
        isVisible: () => Promise.resolve(false),
      }),
    } as unknown as Page;

    // Discover page names by creating temporary instances
    for (const PageClass of pageClasses) {
      try {
        const tempInstance = new PageClass(dummyPage);
        const pageName = (tempInstance as any).pageKey; // Access the protected pageKey
        if (pageName) {
          this.registry.set(pageName, PageClass);
          console.log(
            `Auto-registered page: '${pageName}' -> ${PageClass.name}`
          );
        }
      } catch (error) {
        console.warn(`Failed to register page class ${PageClass.name}:`, error);
      }
    }

    return this.registry;
  }

  /**
   * Get a page instance by page name
   * @param pageName - The name of the page (matches the pageKey passed to BasePage constructor)
   * @param page - Playwright Page instance
   * @returns An instance of the requested page class
   * @throws Error if page name is not found
   */
  static getPage(pageName: string, page: Page): BasePage {
    const registry = this.initializeRegistry();
    const PageClass = registry.get(pageName);

    if (!PageClass) {
      const availablePages = this.getAvailablePages().join(', ');
      throw new Error(
        `Page "${pageName}" not found in registry. Available pages: ${availablePages}`
      );
    }

    return new PageClass(page);
  }

  /**
   * Check if a page name exists in the registry
   * @param pageName - The name of the page to check
   * @returns true if page exists, false otherwise
   */
  static hasPage(pageName: string): boolean {
    const registry = this.initializeRegistry();
    return registry.has(pageName);
  }

  /**
   * Get all available page names
   * @returns Array of all registered page names
   */
  static getAvailablePages(): string[] {
    const registry = this.initializeRegistry();
    return Array.from(registry.keys());
  }

  /**
   * Get registry statistics for debugging
   * @returns Object with registry information
   */
  static getRegistryInfo(): {
    count: number;
    pages: { name: string; class: string }[];
  } {
    const registry = this.initializeRegistry();
    const pages = Array.from(registry.entries()).map(([name, PageClass]) => ({
      name,
      class: PageClass.name,
    }));
    return { count: registry.size, pages };
  }
}
