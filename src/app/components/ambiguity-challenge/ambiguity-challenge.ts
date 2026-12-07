import { Component, input, output } from '@angular/core';
import { AmbiguityAnalysis } from '../../models/clarity.models';

@Component({
  selector: 'app-ambiguity-challenge',
  standalone: true,
  imports: [],
  templateUrl: './ambiguity-challenge.html',
  styleUrl: './ambiguity-challenge.sass',
})
export class AmbiguityChallengeComponent {
  readonly analysis = input<AmbiguityAnalysis | null>(null);
  readonly selectedIntentId = input<string | null>(null);

  readonly selectIntent = output<string>();

  protected isSelected(intentId: string): boolean {
    return this.selectedIntentId() === intentId;
  }
}
