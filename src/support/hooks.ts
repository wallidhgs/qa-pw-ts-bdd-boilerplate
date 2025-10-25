import { Before, After, BeforeAll, AfterAll } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { config } from 'dotenv';

// Load environment variables at the start
config();

BeforeAll(async function () {
  console.log('🚀 Starting Cucumber tests with Playwright...');
  
  // Note: Browser-specific cleanup happens automatically when setBrowser() is called
  // This preserves reports from other browsers that might be running in parallel
});

Before(async function (this: CustomWorld, scenario) {
  console.log(`📝 Starting scenario: ${scenario.pickle.name}`);
  
  // Set scenario in ReportManager for proper folder structure
  this.reportManager.setScenario(scenario.pickle.name);
  
  await this.init();
});

After(async function (this: CustomWorld, scenario) {
  if (scenario.result?.status === 'FAILED') {
    console.log(`❌ Scenario failed: ${scenario.pickle.name}`);
  } else {
    console.log(`✅ Scenario passed: ${scenario.pickle.name}`);
  }
  
  await this.cleanup();
});

AfterAll(async function () {
  console.log('🏁 All Cucumber tests completed');
});