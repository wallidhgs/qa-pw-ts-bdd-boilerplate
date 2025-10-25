import { BeforeStep, AfterStep } from '@cucumber/cucumber';
import { CustomWorld } from './world';

BeforeStep(async function (this: CustomWorld, { pickleStep }) {
  const stepText = pickleStep.text || 'unknown-step';
  console.log(`🔄 Before step: ${stepText}`);
  
  // Take screenshot before step
  await this.takeStepScreenshot('before', stepText);
});

AfterStep(async function (this: CustomWorld, { pickleStep, result }) {
  const stepText = pickleStep.text || 'unknown-step';
  console.log(`✅ After step: ${stepText} (${result.status})`);
  
  // Take screenshot after step
  await this.takeStepScreenshot('after', stepText);
});