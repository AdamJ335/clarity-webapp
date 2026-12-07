import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AmbiguityChallengeComponent } from './components/ambiguity-challenge/ambiguity-challenge';
import { ClarityBrandIconComponent } from './components/clarity-brand-icon/clarity-brand-icon';
import { OutputComparisonComponent } from './components/output-comparison/output-comparison';
import { PromptInputComponent } from './components/prompt-input/prompt-input';
import { TelemetryWidgetComponent } from './components/telemetry-widget/telemetry-widget';
import { ThemeDrawerComponent } from './components/theme-drawer/theme-drawer';
import { NavSection } from './models/clarity.models';
import { ClarityEngineService } from './services/clarity-engine.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    DecimalPipe,
    ClarityBrandIconComponent,
    PromptInputComponent,
    AmbiguityChallengeComponent,
    OutputComparisonComponent,
    TelemetryWidgetComponent,
    ThemeDrawerComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.sass',
})
export class App {
  protected readonly engine = inject(ClarityEngineService);
  protected readonly themeService = inject(ThemeService);

  protected readonly navItems: ReadonlyArray<{ id: NavSection; label: string }> = [
    { id: 'sandbox', label: 'Prompt Sandbox' },
    { id: 'rules', label: 'Rule Dictionary' },
    { id: 'telemetry', label: 'Token Telemetry' },
  ];

  protected readonly rawTokenCount = computed(() =>
    this.engine.estimateTokens(this.engine.promptInput()),
  );

  protected onPromptChange(value: string): void {
    this.engine.promptInput.set(value);
  }

  protected onAnalyze(): void {
    this.engine.analyzePrompt();
  }

  protected onResetSandbox(): void {
    this.engine.resetSandbox();
  }

  protected onSelectPreset(presetPrompt: string): void {
    this.engine.selectPreset(presetPrompt);
  }

  protected onSelectIntent(intentId: string): void {
    this.engine.selectIntent(intentId);
  }
}
