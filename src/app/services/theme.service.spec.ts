import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.head.querySelectorAll('link[rel~="icon"]').forEach((el) => el.remove());
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('defaults to dracula + dark polarity and exposes 7 unique base themes', () => {
    expect(service.selectedThemeId()).toBe('dracula');
    expect(service.activeTheme().name).toBe('Dracula');
    expect(service.polarity()).toBe('dark');
    expect(service.themes.map((t) => t.name)).toEqual([
      'Dracula',
      'Gruvbox',
      'Catppuccin',
      'Tokyo Night',
      'Nord',
      'Rosé Pine',
      'Solarized',
    ]);
  });

  it('decouples selectedThemeId from polarity and persists both to localStorage', () => {
    service.setTheme('catppuccin');
    expect(service.selectedThemeId()).toBe('catppuccin');
    expect(service.polarity()).toBe('dark');

    service.togglePolarity();
    expect(service.selectedThemeId()).toBe('catppuccin');
    expect(service.polarity()).toBe('light');

    service.setTheme('nord');
    expect(service.selectedThemeId()).toBe('nord');
    expect(service.polarity()).toBe('light');

    TestBed.flushEffects();
    expect(localStorage.getItem('clarity.selected-theme')).toBe('nord');
    expect(localStorage.getItem('clarity.theme-polarity')).toBe('light');
  });

  it('updates dynamic SVG favicon href when theme or polarity changes', () => {
    const favicon = document.head.querySelector('#clarity-favicon') as HTMLLinkElement;
    expect(favicon).toBeTruthy();
    expect(decodeURIComponent(favicon.href)).toContain('#bd93f9');

    service.setTheme('nord');
    expect(decodeURIComponent(favicon.href)).toContain('#88c0d0');

    service.togglePolarity();
    expect(decodeURIComponent(favicon.href)).toContain('#5e81ac');
  });

  it('skips fallback sweep animation when prefers-reduced-motion is enabled', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) =>
      ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList) as typeof window.matchMedia;

    try {
      service.setTheme('gruvbox');
      expect(service.sweepActive()).toBe(false);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('filters unique themes by search query', () => {
    service.searchQuery.set('cat');
    expect(service.filteredThemes().map((t) => t.id)).toEqual(['catppuccin']);

    service.searchQuery.set('solar');
    expect(service.filteredThemes().map((t) => t.id)).toEqual(['solarized']);
  });
});
