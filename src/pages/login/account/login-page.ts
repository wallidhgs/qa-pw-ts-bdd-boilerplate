import { Page, Locator } from 'playwright';
import { BasePage } from '../../base-page';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page, 'login');
  }

  // Locators for all interactive elements
  private readonly locators = {
    // Navigation and skip links
    skipToMainContentLink: (): Locator =>
      this.page.locator('a:has-text("Skip to main content")'),

    // Logo and branding
    everwayLogo: (): Locator =>
      this.page.locator('img[alt*="Everway logo"], img[alt*="logo"]'),
    rebrandLink: (): Locator =>
      this.page.locator('a:has-text("re-brand to Everway")'),

    // Main login form elements
    emailUsernameInput: (): Locator =>
      this.page.locator(
        'input[type="text"]:visible, input[type="email"]:visible, textbox[required]'
      ),
    emailUsernameLabel: (): Locator =>
      this.page.locator('label:has-text("Email / Username")'),
    continueButton: (): Locator =>
      this.page.locator('button:has-text("Continue")'),

    // Social login buttons
    signInWithGoogleButton: (): Locator =>
      this.page.locator('button:has-text("Sign in with Google")'),
    signInWithMicrosoftButton: (): Locator =>
      this.page.locator('button:has-text("Sign in with Microsoft")'),

    // Additional links
    studentSignInLink: (): Locator =>
      this.page.locator('a:has-text("here")').first(),
    registerLink: (): Locator =>
      this.page.locator('a:has-text("Register here")'),
    termsAndPrivacyLink: (): Locator =>
      this.page.locator('a:has-text("Terms of Use and Privacy Policy")'),
    coppaLink: (): Locator => this.page.locator('a:has-text("COPPA")'),

    // Form validation and text elements
    signInHeading: (): Locator => this.page.locator('h1:has-text("Sign in")'),
    welcomeText: (): Locator => this.page.locator('text=Welcome!'),
    instructionText: (): Locator =>
      this.page.locator('text=Use this form to sign in'),
    newUserText: (): Locator => this.page.locator('text=New user? Please'),
    privacyNoticeText: (): Locator =>
      this.page.locator('text=n2y Data privacy notice:'),
    orSeparator: (): Locator => this.page.locator('text=Or'),
  } as const;

  /**
   * Action methods using the locators
   */
  enterEmail = async (email: string): Promise<void> =>
    await this.locators.emailUsernameInput().fill(email);

  clickContinue = async (): Promise<void> =>
    await this.locators.continueButton().click();

  signInWithGoogle = async (): Promise<void> =>
    await this.locators.signInWithGoogleButton().click();

  signInWithMicrosoft = async (): Promise<void> =>
    await this.locators.signInWithMicrosoftButton().click();

  goToRegister = async (): Promise<void> =>
    await this.locators.registerLink().click();

  /**
   * Verification methods
   */
  isLoginFormVisible = async (): Promise<boolean> =>
    await this.isElementVisible(this.locators.emailUsernameInput());

  isContinueButtonEnabled = async (): Promise<boolean> =>
    await this.locators.continueButton().isEnabled();
}
