import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { IntentOption, SessionTelemetry } from '../../models/clarity.models';

@Component({
  selector: 'app-telemetry-widget',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './telemetry-widget.html',
  styleUrl: './telemetry-widget.sass',
})
export class TelemetryWidgetComponent {
  readonly activeIntent = input<IntentOption | null>(null);
  readonly session = input.required<SessionTelemetry>();

  protected readonly regenTokensSaved = computed(
    () => this.activeIntent()?.estimatedRegenTokensSaved ?? 0,
  );

  protected readonly draftsAvoided = computed(
    () => this.activeIntent()?.wastedCyclesAvoided ?? 0,
  );

  protected readonly bloatReductionPct = computed(
    () => this.activeIntent()?.bloatReductionPct ?? 0,
  );
}
