import { Component, OnDestroy, input, signal } from '@angular/core';
import { AmbiguityAnalysis, IntentOption } from '../../models/clarity.models';

@Component({
  selector: 'app-output-comparison',
  standalone: true,
  imports: [],
  templateUrl: './output-comparison.html',
  styleUrl: './output-comparison.sass',
})
export class OutputComparisonComponent implements OnDestroy {
  readonly analysis = input<AmbiguityAnalysis | null>(null);
  readonly intent = input<IntentOption | null>(null);

  protected readonly copied = signal(false);
  private copyResetTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnDestroy(): void {
    if (this.copyResetTimer) {
      clearTimeout(this.copyResetTimer);
    }
  }

  protected async copyOptimizedPrompt(): Promise<void> {
    const activeIntent = this.intent();
    if (!activeIntent) {
      return;
    }

    const text = activeIntent.optimizedPrompt;
    let didCopy = false;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== 'undefined') {
      didCopy = this.fallbackCopy(text);
    }

    if (didCopy) {
      this.copied.set(true);
      if (this.copyResetTimer) {
        clearTimeout(this.copyResetTimer);
      }
      this.copyResetTimer = setTimeout(() => {
        this.copied.set(false);
      }, 2200);
    }
  }

  private fallbackCopy(text: string): boolean {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const result = document.execCommand('copy');
      document.body.removeChild(textarea);
      return result;
    } catch {
      return false;
    }
  }
}
