import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('renders CLARITY navbar, Bento cards, and 4-card telemetry strip', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('CLARITY');
    expect(el.querySelector('app-clarity-brand-icon svg')).toBeTruthy();
    expect(el.textContent).toContain('ZERO-AI ENGINE READY');
    expect(el.textContent).toContain('OUTPUT // COMPRESSED_PROMPT.YML');
    expect(el.textContent).toContain('PROMPT // ANALYZER');

    const mainChildren = Array.from(el.querySelector('.main-canvas')?.children ?? []);
    expect(mainChildren[0]?.tagName.toLowerCase()).toBe('app-telemetry-widget');
    expect(mainChildren[1]?.classList.contains('middle-prompt-row')).toBe(true);
    expect(mainChildren[2]?.classList.contains('bottom-output-row')).toBe(true);

    const middleChildren = Array.from(mainChildren[1]?.children ?? []);
    expect(middleChildren[0]?.tagName.toLowerCase()).toBe('app-prompt-input');
    expect(middleChildren[0]?.textContent).toContain('AMBIGUOUS TRIGGER DETECTED');
    expect(middleChildren[1]?.tagName.toLowerCase()).toBe('app-ambiguity-challenge');
    expect(middleChildren[1]?.textContent).toContain('Select Intent Mode');

    expect(mainChildren[2]?.querySelector('app-output-comparison')).toBeTruthy();
    expect(el.textContent).toContain('Ensure the colour palette is colour blind friendly for all different forms');
    expect(el.textContent).toContain('Apply Okabe-Ito colorblind-safe palette; max 5 high-contrast hues.');
    expect(el.textContent).toContain('1,450');
    expect(el.textContent).toContain('-38%');
    expect(el.textContent).toContain('$0.00');
  });

  it('renders 7 deduplicated themes in drawer without filter pills and flips polarity independently', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const themeBtn = el.querySelector('.theme-btn') as HTMLButtonElement;
    expect(themeBtn.textContent).toContain('Dracula');
    themeBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el.querySelector('.theme-drawer')).toBeTruthy();
    expect(el.querySelectorAll('.theme-card').length).toBe(7);
    expect(el.querySelector('.filter-row')).toBeNull();
    expect(el.querySelector('.polarity-badge')).toBeNull();
    expect(el.textContent).toContain('Saved to localStorage');

    const polarityBtn = el.querySelector('.polarity-switch') as HTMLButtonElement;
    polarityBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(themeBtn.textContent).toContain('Dracula');
    expect(polarityBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('switches preset branches and navigates to Rule Dictionary', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const chips = Array.from(el.querySelectorAll('.preset-chip')) as HTMLButtonElement[];
    const optimizeChip = chips.find((chip) => chip.textContent?.includes('Optimize this code'));
    optimizeChip!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el.querySelector('mark.trigger-mark')?.textContent?.trim()).toBe('Optimize');

    const navLinks = Array.from(el.querySelectorAll('.nav-link')) as HTMLButtonElement[];
    const rulesLink = navLinks.find((link) => link.textContent?.includes('Rule Dictionary'));
    rulesLink!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el.textContent).toContain('Deterministic Ambiguity Ruleset');
  });
});
