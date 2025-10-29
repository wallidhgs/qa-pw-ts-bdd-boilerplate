# GitHub Copilot Instructions for Accessibility Helper

## Project Context

This project is a Playwright-based testing framework using TypeScript and Gherkin for behavior-driven development (BDD). It is designed to automate browser testing across multiple browsers (Chrome, Firefox, WebKit) with a focus on accessibility and testing compliance.

## Constraints and Guidelines

### Browser Automation

- When required to generate selectors or locators:
  - Prefer the `chrome-devtools` mcp
  - Prefer using `data-testid`, then css selectors, getByLabel, and finally xpath as a last resort.
  - Consider the `src/pages` and `src/features` directories structure is directly obtained from the url: Example: `https://login.n2y-main.com/Account/Login` will transform into `src\pages\login\account\login-page.ts` and `src\features\login\account\login.feature`
  - Verify if the page exists in `src/features` then infer required locators and missing if any
  - Each page will:
    - Inherit from `BasePage` located in `src/pages/base-page.ts`
    - Contain ONLY a `locators` object for all elements on the page. Example: `private readonly locators = { emailUsernameInput: (): Locator => this.page.locator('input[type="text"]:visible, input[type="email"]:visible, textbox[required]')} as const;`
    - The locators created should be visible elements only
    - If unauthenticated (page redirects to login), keep the browser open and request the user to login manually, then retry the action
  - **STRICTLY FORBIDDEN**:
    - Do NOT create public getters for locators (e.g., `get elementName() { return this.locators.elementName(); }`)
    - Do NOT create action methods using the locators unless explicitly requested by the user
    - Do NOT add any methods beyond the constructor unless specifically asked
  - **PAGE CLASS STRUCTURE**: The page class should contain ONLY:
    - Constructor that calls `super(page, 'page-key')`
    - Private readonly `locators` object with `as const` assertion
    - Nothing else unless explicitly requested by the user
  - **LOCATOR ACCESS**: Locators should be accessed directly via `this.locators.elementName()` in test files, not through getters
  - After adding the locators: Run the health check command: `bun run analyze:pages` to verify everything is in place
  - As last step: Verify that the page created exists in:
    - `config/default.json`
    - `page-registry.ts`
    - `src/pages`
    - `gherkin-page-alias.md`
