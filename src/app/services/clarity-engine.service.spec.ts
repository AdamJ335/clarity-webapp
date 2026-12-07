import { TestBed } from '@angular/core/testing';
import { ClarityEngineService } from './clarity-engine.service';

describe('ClarityEngineService', () => {
  let service: ClarityEngineService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClarityEngineService);
  });

  it('seeds the sandbox with "Make it more colourful" resolved to Accessibility', () => {
    expect(service.promptInput()).toBe('Make it more colourful');
    expect(service.stage()).toBe('output');
    expect(service.presets.length).toBe(3);

    const analysis = service.currentAnalysis();
    const chosen = service.selectedIntent();
    expect(analysis?.triggerPhrase).toBe('colourful');
    expect(chosen?.title).toBe('Accessibility');
    expect(chosen?.verboseTokens).toBe(14);
    expect(chosen?.optimizedTokens).toBe(11);
    expect(chosen?.bloatReductionPct).toBe(38);
    expect(chosen?.estimatedRegenTokensSaved).toBe(1450);
    expect(chosen?.optimizedPrompt).toBe(
      'Apply Okabe-Ito colorblind-safe palette; max 5 high-contrast hues.',
    );
  });

  it('supports challenge branches for the quarterly report and code optimization presets', () => {
    const reportAnalysis = service.analyzePrompt('Make the quarterly report look better');
    expect(service.stage()).toBe('challenge');
    expect(reportAnalysis.triggerPhrase).toBe('look better');
    expect(reportAnalysis.intents.length).toBe(3);

    const codeAnalysis = service.analyzePrompt('Optimize this code');
    expect(codeAnalysis.triggerPhrase).toBe('Optimize');
    expect(codeAnalysis.intents.length).toBe(3);
  });

  it('updates ledger without double-counting when switching intents on the same analysis', () => {
    expect(service.telemetry().promptsOptimized).toBe(1);
    const current = service.currentAnalysis()!;

    service.selectIntent(current.intents[1].id);
    expect(service.telemetry().promptsOptimized).toBe(1);
    expect(service.telemetry().totalRegenTokensSaved).toBe(1620);

    const nextAnalysis = service.analyzePrompt('Optimize this code');
    service.selectIntent(nextAnalysis.intents[0].id);
    expect(service.telemetry().promptsOptimized).toBe(2);
    expect(service.telemetry().totalRegenTokensSaved).toBe(1620 + 1760);
  });

  it('resets sandbox cleanly back to input stage', () => {
    service.resetSandbox();
    expect(service.stage()).toBe('input');
    expect(service.currentAnalysis()).toBeNull();
    expect(service.selectedIntent()).toBeNull();
    expect(service.promptInput()).toBe('Make it more colourful');
  });

  it('deterministically analyzes arbitrary custom vague prompts', () => {
    const customAnalysis = service.analyzePrompt('Make the onboarding flow cleaner');
    expect(customAnalysis.isPreset).toBe(false);
    expect(customAnalysis.triggerPhrase.toLowerCase()).toBe('cleaner');
    expect(customAnalysis.intents.length).toBe(3);
    expect(customAnalysis.intents[0].optimizedTokens).toBeLessThan(
      customAnalysis.intents[0].verboseTokens,
    );
  });
});
