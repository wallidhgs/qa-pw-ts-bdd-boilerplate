import { Given } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { PageRegistry } from '../pages/page-registry';

Given(
  'the user is on the {string} page',
  { timeout: 30000 },
  async function (this: CustomWorld, pageName: string) {
    console.log(`Navigating to ${pageName} page`);

    // Get the page instance from the registry
    const pageInstance = PageRegistry.getPage(pageName, this.page!);
    await pageInstance.navigate();
  }
);
