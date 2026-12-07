import { Component } from '@angular/core';
import { CLARITY_ICON_VIEWBOX } from '../../utils/clarity-icon';

@Component({
  selector: 'app-clarity-brand-icon',
  standalone: true,
  imports: [],
  template: `
    <svg
      [attr.viewBox]="viewBox"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
      class="clarity-brand-svg"
    >
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7.5"
        fill="var(--bg-canvas)"
        stroke="var(--accent-primary)"
        stroke-width="2"
      />
      <path
        d="M16 5.5L25.5 16L16 26.5L6.5 16L16 5.5Z"
        stroke="var(--accent-secondary)"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
      <rect x="11.5" y="14.5" width="2.2" height="5" rx="1.1" fill="var(--accent-primary)" />
      <rect x="14.9" y="11.5" width="2.2" height="8" rx="1.1" fill="var(--accent-success)" />
      <rect x="18.3" y="13.5" width="2.2" height="6" rx="1.1" fill="var(--accent-secondary)" />
    </svg>
  `,
  styleUrl: './clarity-brand-icon.sass',
})
export class ClarityBrandIconComponent {
  protected readonly viewBox = CLARITY_ICON_VIEWBOX;
}
