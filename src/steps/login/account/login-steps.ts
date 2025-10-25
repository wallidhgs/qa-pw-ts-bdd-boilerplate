import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../../support/world';
import { LoginPage } from '../../../pages/login/account/login-page';

Then(
  'the page displays the login form',
  { timeout: 15000 },
  async function (this: CustomWorld) {
    if (!this.page) {
      throw new Error('Page is not initialized');
    }

    console.log('Verifying login form is displayed');
    const loginPage = new LoginPage(this.page);
    await loginPage.waitForPageReady();

    // Verify the login form is actually visible using our new locators
    const isFormVisible = await loginPage.isLoginFormVisible();
    expect(isFormVisible).toBe(true);

    // Verify the continue button is present
    const isContinueButtonEnabled = await loginPage.isContinueButtonEnabled();
    expect(isContinueButtonEnabled).toBe(true);

    console.log('Login form verification completed');
  }
);
