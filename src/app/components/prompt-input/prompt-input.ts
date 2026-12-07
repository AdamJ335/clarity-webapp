import { Component, computed, input, output } from '@angular/core';
import { AmbiguityAnalysis, PresetPrompt } from '../../models/clarity.models';

@Component({
  selector: 'app-prompt-input',
  standalone: true,
  imports: [],
  templateUrl: './prompt-input.html',
  styleUrl: './prompt-input.sass',
})
export class PromptInputComponent {
  readonly promptValue = input.required<string>();
  readonly presets = input.required<readonly PresetPrompt[]>();
  readonly techTags = input.required<readonly string[]>();
  readonly rawTokenCount = input.required<number>();
  readonly analysis = input<AmbiguityAnalysis | null>(null);

  readonly promptChange = output<string>();
  readonly submitPrompt = output<void>();
  readonly resetSandbox = output<void>();
  readonly selectPreset = output<string>();

  protected readonly canSubmit = computed(() => this.promptValue().trim().length > 0);

  protected onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.promptChange.emit(target.value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      if (this.canSubmit()) {
        this.submitPrompt.emit();
      }
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.canSubmit()) {
      this.submitPrompt.emit();
    }
  }

  protected isActivePreset(presetPrompt: string): boolean {
    return this.promptValue().trim().toLowerCase() === presetPrompt.toLowerCase();
  }
}
