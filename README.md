# Playwright Cucumber TypeScript Boilerplate

A modern BDD testing setup with Cucumber/Gherkin, Playwright, TypeScript, Bun.js, ESLint, and Prettier.

## 🚀 Features

- **Cucumber/Gherkin** - Behavior-driven development with readable test scenarios
- **Playwright** - Modern browser automation library
- **TypeScript** - Type-safe JavaScript development  
- **Bun.js** - Fast JavaScript runtime and package manager
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **Multi-browser support** - Chrome, Firefox, Safari

## 📋 Prerequisites

- [Bun.js](https://bun.sh/) installed on your machine

## 🛠️ Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   bun install
   ```

3. Install Playwright browsers:

   ```bash
   bunx playwright install
   ```

## 🧪 Running Tests

### Basic Test Commands

- **Run all tests**: `bun run test`
- **Run tests in headed mode**: `bun run test:headed`
- **Debug tests**: `bun run test:debug`

### Browser-Specific Tests

- **Chrome/Chromium**: `bun run test:chrome`
- **Firefox**: `bun run test:firefox`  
- **WebKit/Safari**: `bun run test:webkit`

### Reporting

- **Generate HTML report**: `bun run test:html-report`
- **Generate JSON report**: `bun run test:json-report`
- **Run tests in parallel**: `bun run test:parallel`
- **Run specific tags**: `bun run test:tags @tagname`

### Browser Configuration

Browser selection is controlled via environment variables in `.env`:

```properties
# Specify which browser to use
BROWSER=chrome
# Other options: firefox, webkit
```

## 🔧 Development

- **Lint code**: `bun run lint`
- **Fix linting issues**: `bun run lint:fix`
- **Format code**: `bun run format`
- **Check formatting**: `bun run format:check`
- **Type check**: `bun run type-check`

## 📁 Project Structure

```
├── src/                          # Source code
│   └── features/                 # Gherkin features and test code
│       ├── step-definitions/     # Step definition implementations
│       │   └── login-steps.ts
│       ├── support/              # Test support files
│       │   ├── world.ts         # Custom World class (global page context)
│       │   └── hooks.ts         # Test setup/teardown hooks
│       └── login.feature        # Gherkin scenarios
├── reports/                      # Test reports and screenshots
│   └── screenshots/
├── cucumber.cjs                  # Cucumber configuration
├── tsconfig.json                 # Main TypeScript configuration
├── tsconfig.cucumber.json        # Cucumber-specific TypeScript config
├── .eslintrc.json               # ESLint configuration
├── .prettierrc                  # Prettier configuration
└── package.json                 # Project dependencies and scripts
```

## 📝 Writing Tests

Tests are written in Gherkin format and located in `src/features/`. Example:

### Feature File (`src/features/login.feature`):
```gherkin
Feature: N2Y Login Page
  As a user
  I want to be able to access the N2Y login page
  So that I can authenticate and access the platform

  Scenario: Successfully load the login page
    Given I am on the N2Y login page
    Then the page should load successfully
    And the page title should contain login information
    And the page URL should be correct
```

### Step Definitions (`src/features/step-definitions/login-steps.ts`):
```typescript
import { Given, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

Given('I am on the N2Y login page', async function (this: CustomWorld) {
  await this.page?.goto('https://login.n2y-main.com/Account/Login');
});

Then('the page should load successfully', async function (this: CustomWorld) {
  expect(this.page).toBeDefined();
  await this.page?.waitForLoadState('domcontentloaded');
});
```

## 🎯 Sample Test

The project includes a comprehensive login page test suite with scenarios for:
- Basic page loading verification
- Login form presence and visibility checks  
- Mobile and desktop responsiveness testing
- Basic accessibility validation

## 📊 Test Reports

After running tests, reports are generated in the `reports/` directory:
- **HTML Report**: `reports/cucumber-report.html`
- **JSON Report**: `reports/cucumber-report.json`  
- **Screenshots**: `reports/screenshots/`
