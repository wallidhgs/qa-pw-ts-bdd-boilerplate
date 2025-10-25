// Dynamic configuration that gets evaluated at runtime
module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: [
      'src/support/*.ts',
      'src/steps/**/*.ts',
    ],
    paths: [
      'src/features/**/*.feature'
    ],
    get format() {
      const browserEnv = process.env.BROWSER || 'chromium';
      // Normalize browser name: always use 'chrome' for chromium-based browsers
      const browser = browserEnv === 'chromium' ? 'chrome' : browserEnv;
      return [
        '@cucumber/pretty-formatter',
        `json:reports/${browser}/cucumber-report.json`,
        `html:reports/${browser}/cucumber-report.html`
      ];
    },
    formatOptions: {
      snippetInterface: 'async-await'
    },
    publishQuiet: true,
    parallel: 1,
    retry: 0,
    timeout: 60000,
    worldParameters: {
      headless: process.env.HEADLESS !== 'false',
      slowMo: parseInt(process.env.SLOW_MO) || 0,
      devtools: process.env.DEVTOOLS === 'true'
    }
  }
};