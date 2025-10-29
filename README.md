# Playwright Cucumber TypeScript Boilerplate

A modern BDD testing setup with Cucumber/Gherkin, Playwright, TypeScript, Bun.js, ESLint, and Prettier.

> With optional usage for Copilot

## Features

- **Cucumber/Gherkin** - Behavior-driven development with readable test scenarios
- **Playwright** - Modern browser automation library
- **TypeScript** - Type-safe JavaScript development
- **Bun.js** - Fast JavaScript runtime and package manager
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **Multi-browser support** - Chrome, Firefox, Safari

## Prerequisites

- [Bun.js](https://bun.sh/) installed on your machine
- [Git](https://git-scm.com/install/) installed and configured on your machine

## Setup

### One Time Setup

```sh
# Clone the repository
git clone https://github.com/wallidhgs/qa-pw-ts-bdd-boilerplate

# Install dependencies
bun install

# Install Playwright browsers
bunx playwright install

# Run the project health check
bun run health
```

### Environment variables

If you want to change the behavior of the tests you can:

- Modify the value on `./config/default.json`
- Create a different config file then setting the env to match your file
  - `./config/stage.json` => `NODE_ENV=stage`
  - Is not mandatory to overwrite all the values, just the one you want to change
- Create a `.env` file using the template as base

### Credentials Management

- Copy `config/credentials.template.json` and rename to `config/credentials.json`
- Adjust the values as required

> Soon: Azure secrets integration

## Running Tests

### Basic Test Commands

- **Run all tests**: `bun run test`
- **Run tests in headed mode**: `bun run test:headed`
- **Debug tests**: `bun run test:debug`
  - \*Using debug will run in **slowMo=1000**, **DevTools** open by default and **headed\***
- **Run tests in parallel**: `bun run test:parallel`
- **Run smoke tests**: `bun run test:smoke`
- **Run by test tags**: `bun run test -- --tags "@regression"`
- **Run all browsers sequentially**: `bun run test:all`

> All tests run in the current configured browser \
> Running any test will result in a report on `./reports/` directory

### Browser-Specific Tests

- **Chrome/Chromium**: `bun run test:chrome`
- **Firefox**: `bun run test:firefox`
- **WebKit/Safari**: `bun run test:webkit`

> Running any test will result in a report on `./reports/` directory

### Health Check & Quality

- **Validate project build**: `bun run test:build`

- **Health check**: `bun run health` (or `bun run healthcheck`)
- **Analyze pages**: `bun run pages` (or `bun run analyze:pages`)
- **Full quality check**: `bun run check` (or `bun run pre-commit`)
  - _Runs: format → lint → health → build validation_

- **Lint code**: `bun run lint`
- **Fix linting issues**: `bun run lint:fix`
- **Format code**: `bun run format`
- **Check formatting**: `bun run format:check`
- **Type check**: `bun run type-check`

## Project Structure

```txt
├── config/
│   ├── credentials.template.json   # Template for credentials
│   └── default.json                # Default configuration
├── reports/                        # Test reports and screenshots
├── src/
│   ├── features/                   # Gherkin feature files
│   ├── pages/                      # Page Object Model
│   │   ├── base-page.ts           # Base page class
│   │   ├── page-registry.ts       # Page registry for dynamic loading
│   ├── steps/                      # Step definitions
│   └── support/                    # Test support files
│       ├── hooks.ts               # Cucumber hooks
│       ├── report-manager.ts      # Report generation
│       ├── step-hooks.ts          # Step-level hooks
│       └── world.ts               # Custom world/context
├── tools/                          # Development tools
│   ├── gherkin-page-alias.md      # Page aliases documentation
│   ├── gherkin-page-alias.ts      # Page alias generator
│   └── healthcheck.ts             # Project health checker
├── cucumber.cjs                    # Cucumber configuration
├── eslint.config.mjs              # ESLint configuration
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript configuration
└── tsconfig.cucumber.json         # TypeScript config for Cucumber
```

## Adding new pages/tests

### Considerations

- **Base Page**: `src/pages/base-page.ts` - Foundation for all page objects
- **Page Registry**: `src/pages/page-registry.ts` - Dynamic page loading
- **Page Structure**: Follow URL-based directory structure
  - Example: `https://app.example.com/user/profile`
    - → `src/pages/app/user/profile-page.ts`
    - → `src/steps/app/user/profile-steps.ts`
    - → `src/features/app/user/profile.feature`

### Manual Test Creation

1. Create Feature File
2. Create Page Object
3. Create Step Definitions

### AI Test Creation (template)

The project includes Copilot-specific instructions in `.github/copilot-instructions.md`:

- **Page Object Guidelines** - Strict patterns for page creation
- **Locator Standards** - Preferred selector strategies
- **Azure Integration** - Enterprise patterns and configurations
- **Browser Automation** - Best practices for Playwright usage

1. Install and configure [Google dev tools mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp/)
2. Configure Copilot on your IDE
3. Ask via Copilot `"Generate selectors for https://app.example.com/user/profile use profile as gherkin alias"` \
   Alternative you can let the AI assign an alias for the page: `"Generate selectors for https://app.example.com/user/profile"`

This will create the skeleton with Classes, Locators, update the Page Registry and will update the documentation, but will not create any steps or features.

## Development Tools

### Health Check

Run comprehensive project validation:

```bash
bun run health
```

Checks:

- ✅ TypeScript compilation
- ✅ ESLint validation
- ✅ Gherkin scenarios
- ✅ Page registry
- ✅ Configuration
- ✅ Dependencies

## Gherkin documentation

Generate page aliases and documentation:

```bash
bun run pages
```

Auto-generates:

- Page registry mappings
- URL configurations
- Gherkin aliases documentation
