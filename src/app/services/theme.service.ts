import { DOCUMENT } from '@angular/common';
import { Injectable, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { DeveloperTheme, ThemeFamilyId, ThemePolarity } from '../models/theme.models';
import { buildClarityFaviconDataUri } from '../utils/clarity-icon';

const THEME_STORAGE_KEY = 'clarity.selected-theme';
const POLARITY_STORAGE_KEY = 'clarity.theme-polarity';

const DEVELOPER_THEMES: readonly DeveloperTheme[] = [
  {
    id: 'dracula',
    name: 'Dracula',
    subtitle: 'Vampire Contrast · Default',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#14151f',
          bgSurface: '#1e1f2e',
          bgElevated: '#282a3d',
          borderSubtle: 'rgba(189, 147, 249, 0.18)',
          borderStrong: 'rgba(189, 147, 249, 0.36)',
          textPrimary: '#f8f8f2',
          textSecondary: '#9aa0bd',
          accentPrimary: '#bd93f9',
          accentSecondary: '#8be9fd',
          accentSuccess: '#50fa7b',
          accentWarning: '#ffb86c',
          accentDanger: '#ff5555',
          gridLine: 'rgba(189, 147, 249, 0.055)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.35), 0 14px 32px -16px rgba(0, 0, 0, 0.55)',
        },
        swatches: ['#14151f', '#1e1f2e', '#bd93f9', '#8be9fd', '#50fa7b', '#ffb86c'],
      },
      light: {
        tokens: {
          bgCanvas: '#fffbeb',
          bgSurface: '#ffffff',
          bgElevated: '#f5f2e6',
          borderSubtle: 'rgba(100, 74, 201, 0.16)',
          borderStrong: 'rgba(100, 74, 201, 0.32)',
          textPrimary: '#1f1f2b',
          textSecondary: '#5b5e76',
          accentPrimary: '#7c3aed',
          accentSecondary: '#0284c7',
          accentSuccess: '#16a34a',
          accentWarning: '#d97706',
          accentDanger: '#dc2626',
          gridLine: 'rgba(124, 58, 237, 0.06)',
          shadowBento: '0 1px 2px rgba(31, 31, 43, 0.05), 0 12px 26px -14px rgba(31, 31, 43, 0.12)',
        },
        swatches: ['#fffbeb', '#ffffff', '#7c3aed', '#0284c7', '#16a34a', '#d97706'],
      },
    },
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    subtitle: 'Retro Warmth',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#1d2021',
          bgSurface: '#282828',
          bgElevated: '#32302f',
          borderSubtle: 'rgba(235, 219, 178, 0.14)',
          borderStrong: 'rgba(250, 189, 47, 0.34)',
          textPrimary: '#ebdbb2',
          textSecondary: '#a89984',
          accentPrimary: '#fabd2f',
          accentSecondary: '#83a598',
          accentSuccess: '#b8bb26',
          accentWarning: '#fe8019',
          accentDanger: '#fb4934',
          gridLine: 'rgba(235, 219, 178, 0.045)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.4), 0 14px 30px -16px rgba(0, 0, 0, 0.6)',
        },
        swatches: ['#1d2021', '#282828', '#fabd2f', '#83a598', '#b8bb26', '#fe8019'],
      },
      light: {
        tokens: {
          bgCanvas: '#fbf1c7',
          bgSurface: '#fff9e2',
          bgElevated: '#f2e5bc',
          borderSubtle: 'rgba(60, 56, 54, 0.15)',
          borderStrong: 'rgba(181, 118, 20, 0.34)',
          textPrimary: '#3c3836',
          textSecondary: '#665c54',
          accentPrimary: '#b57614',
          accentSecondary: '#076678',
          accentSuccess: '#79740e',
          accentWarning: '#af3a03',
          accentDanger: '#9d0006',
          gridLine: 'rgba(60, 56, 54, 0.055)',
          shadowBento: '0 1px 2px rgba(60, 56, 54, 0.06), 0 10px 24px -14px rgba(60, 56, 54, 0.14)',
        },
        swatches: ['#fbf1c7', '#fff9e2', '#b57614', '#076678', '#79740e', '#af3a03'],
      },
    },
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin',
    subtitle: 'Soothing Pastel',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#11111b',
          bgSurface: '#1e1e2e',
          bgElevated: '#2a2b3d',
          borderSubtle: 'rgba(203, 166, 247, 0.16)',
          borderStrong: 'rgba(203, 166, 247, 0.34)',
          textPrimary: '#cdd6f4',
          textSecondary: '#a6adc8',
          accentPrimary: '#cba6f7',
          accentSecondary: '#89dceb',
          accentSuccess: '#a6e3a1',
          accentWarning: '#fab387',
          accentDanger: '#f38ba8',
          gridLine: 'rgba(203, 166, 247, 0.05)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.35), 0 14px 32px -16px rgba(0, 0, 0, 0.55)',
        },
        swatches: ['#11111b', '#1e1e2e', '#cba6f7', '#89dceb', '#a6e3a1', '#fab387'],
      },
      light: {
        tokens: {
          bgCanvas: '#eff1f5',
          bgSurface: '#ffffff',
          bgElevated: '#e6e9ef',
          borderSubtle: 'rgba(136, 57, 239, 0.15)',
          borderStrong: 'rgba(136, 57, 239, 0.32)',
          textPrimary: '#4c4f69',
          textSecondary: '#6c6f85',
          accentPrimary: '#8839ef',
          accentSecondary: '#04a5e5',
          accentSuccess: '#40a02b',
          accentWarning: '#fe640b',
          accentDanger: '#d20f39',
          gridLine: 'rgba(76, 79, 105, 0.055)',
          shadowBento: '0 1px 2px rgba(76, 79, 105, 0.06), 0 10px 24px -14px rgba(76, 79, 105, 0.12)',
        },
        swatches: ['#eff1f5', '#ffffff', '#8839ef', '#04a5e5', '#40a02b', '#fe640b'],
      },
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    subtitle: 'Neon Midnight',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#16161e',
          bgSurface: '#1a1b26',
          bgElevated: '#24283b',
          borderSubtle: 'rgba(122, 162, 247, 0.18)',
          borderStrong: 'rgba(122, 162, 247, 0.36)',
          textPrimary: '#c0caf5',
          textSecondary: '#9aa5ce',
          accentPrimary: '#7aa2f7',
          accentSecondary: '#7dcfff',
          accentSuccess: '#9ece6a',
          accentWarning: '#e0af68',
          accentDanger: '#f7768e',
          gridLine: 'rgba(122, 162, 247, 0.055)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.4), 0 14px 32px -16px rgba(0, 0, 0, 0.6)',
        },
        swatches: ['#16161e', '#1a1b26', '#7aa2f7', '#7dcfff', '#9ece6a', '#e0af68'],
      },
      light: {
        tokens: {
          bgCanvas: '#e1e2e7',
          bgSurface: '#f4f5f8',
          bgElevated: '#d5d6db',
          borderSubtle: 'rgba(46, 125, 233, 0.16)',
          borderStrong: 'rgba(46, 125, 233, 0.34)',
          textPrimary: '#3760bf',
          textSecondary: '#6172b0',
          accentPrimary: '#2e7de9',
          accentSecondary: '#007197',
          accentSuccess: '#587539',
          accentWarning: '#8c6c3e',
          accentDanger: '#f52a65',
          gridLine: 'rgba(55, 96, 191, 0.06)',
          shadowBento: '0 1px 2px rgba(55, 96, 191, 0.06), 0 10px 24px -14px rgba(55, 96, 191, 0.14)',
        },
        swatches: ['#e1e2e7', '#f4f5f8', '#2e7de9', '#007197', '#587539', '#8c6c3e'],
      },
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    subtitle: 'Arctic Frost',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#242933',
          bgSurface: '#2e3440',
          bgElevated: '#3b4252',
          borderSubtle: 'rgba(136, 192, 208, 0.17)',
          borderStrong: 'rgba(136, 192, 208, 0.34)',
          textPrimary: '#eceff4',
          textSecondary: '#aeb9cc',
          accentPrimary: '#88c0d0',
          accentSecondary: '#81a1c1',
          accentSuccess: '#a3be8c',
          accentWarning: '#ebcb8b',
          accentDanger: '#bf616a',
          gridLine: 'rgba(136, 192, 208, 0.05)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.35), 0 14px 32px -16px rgba(0, 0, 0, 0.5)',
        },
        swatches: ['#242933', '#2e3440', '#88c0d0', '#81a1c1', '#a3be8c', '#ebcb8b'],
      },
      light: {
        tokens: {
          bgCanvas: '#eceff4',
          bgSurface: '#ffffff',
          bgElevated: '#e5e9f0',
          borderSubtle: 'rgba(94, 129, 172, 0.18)',
          borderStrong: 'rgba(94, 129, 172, 0.36)',
          textPrimary: '#2e3440',
          textSecondary: '#4c566a',
          accentPrimary: '#5e81ac',
          accentSecondary: '#0284c7',
          accentSuccess: '#5f8746',
          accentWarning: '#c07a28',
          accentDanger: '#bf616a',
          gridLine: 'rgba(76, 86, 106, 0.055)',
          shadowBento: '0 1px 2px rgba(46, 52, 64, 0.05), 0 10px 24px -14px rgba(46, 52, 64, 0.12)',
        },
        swatches: ['#eceff4', '#ffffff', '#5e81ac', '#0284c7', '#5f8746', '#c07a28'],
      },
    },
  },
  {
    id: 'rose-pine',
    name: 'Rosé Pine',
    subtitle: 'Soho Velvet',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#191724',
          bgSurface: '#1f1d2e',
          bgElevated: '#26233a',
          borderSubtle: 'rgba(196, 167, 231, 0.18)',
          borderStrong: 'rgba(235, 188, 186, 0.34)',
          textPrimary: '#e0def4',
          textSecondary: '#908caa',
          accentPrimary: '#c4a7e7',
          accentSecondary: '#9ccfd8',
          accentSuccess: '#31748f',
          accentWarning: '#f6c177',
          accentDanger: '#eb6f92',
          gridLine: 'rgba(196, 167, 231, 0.05)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.4), 0 14px 32px -16px rgba(0, 0, 0, 0.58)',
        },
        swatches: ['#191724', '#1f1d2e', '#c4a7e7', '#9ccfd8', '#31748f', '#f6c177'],
      },
      light: {
        tokens: {
          bgCanvas: '#faf4ed',
          bgSurface: '#fffaf3',
          bgElevated: '#f2e9e1',
          borderSubtle: 'rgba(144, 122, 169, 0.18)',
          borderStrong: 'rgba(144, 122, 169, 0.36)',
          textPrimary: '#575279',
          textSecondary: '#797593',
          accentPrimary: '#907aa9',
          accentSecondary: '#286983',
          accentSuccess: '#286983',
          accentWarning: '#ea9d34',
          accentDanger: '#b4637a',
          gridLine: 'rgba(87, 82, 121, 0.055)',
          shadowBento: '0 1px 2px rgba(87, 82, 121, 0.06), 0 10px 24px -14px rgba(87, 82, 121, 0.12)',
        },
        swatches: ['#faf4ed', '#fffaf3', '#907aa9', '#286983', '#56949f', '#ea9d34'],
      },
    },
  },
  {
    id: 'solarized',
    name: 'Solarized',
    subtitle: 'Precision Teal',
    variants: {
      dark: {
        tokens: {
          bgCanvas: '#00212b',
          bgSurface: '#002b36',
          bgElevated: '#073642',
          borderSubtle: 'rgba(42, 161, 152, 0.2)',
          borderStrong: 'rgba(38, 139, 210, 0.4)',
          textPrimary: '#eee8d5',
          textSecondary: '#93a1a1',
          accentPrimary: '#268bd2',
          accentSecondary: '#2aa198',
          accentSuccess: '#859900',
          accentWarning: '#cb4b16',
          accentDanger: '#dc322f',
          gridLine: 'rgba(42, 161, 152, 0.065)',
          shadowBento: '0 1px 2px rgba(0, 0, 0, 0.42), 0 14px 32px -16px rgba(0, 0, 0, 0.6)',
        },
        swatches: ['#00212b', '#002b36', '#268bd2', '#2aa198', '#859900', '#cb4b16'],
      },
      light: {
        tokens: {
          bgCanvas: '#fdf6e3',
          bgSurface: '#fffdf7',
          bgElevated: '#eee8d5',
          borderSubtle: 'rgba(101, 123, 131, 0.2)',
          borderStrong: 'rgba(38, 139, 210, 0.36)',
          textPrimary: '#073642',
          textSecondary: '#586e75',
          accentPrimary: '#268bd2',
          accentSecondary: '#2aa198',
          accentSuccess: '#6b7d00',
          accentWarning: '#cb4b16',
          accentDanger: '#dc322f',
          gridLine: 'rgba(7, 54, 66, 0.05)',
          shadowBento: '0 1px 2px rgba(7, 54, 66, 0.06), 0 10px 24px -14px rgba(7, 54, 66, 0.14)',
        },
        swatches: ['#fdf6e3', '#fffdf7', '#268bd2', '#2aa198', '#6b7d00', '#cb4b16'],
      },
    },
  },
];

@Injectable({
  providedIn: 'root',
})
export class ThemeService implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private sweepTimer: ReturnType<typeof setTimeout> | null = null;

  readonly themes: readonly DeveloperTheme[] = DEVELOPER_THEMES;
  readonly drawerOpen = signal<boolean>(false);
  readonly searchQuery = signal<string>('');
  readonly selectedThemeId = signal<ThemeFamilyId>(this.loadInitialThemeId());
  readonly polarity = signal<ThemePolarity>(this.loadInitialPolarity());
  readonly sweepActive = signal<boolean>(false);
  readonly sweepAccent = signal<string>(DEVELOPER_THEMES[0].variants.dark.tokens.accentPrimary);

  readonly activeTheme = computed<DeveloperTheme>(
    () => this.themes.find((theme) => theme.id === this.selectedThemeId()) ?? this.themes[0],
  );

  readonly viewTransitionSupported = computed<boolean>(
    () =>
      typeof this.document !== 'undefined' &&
      typeof (this.document as Document & { startViewTransition?: unknown }).startViewTransition ===
        'function',
  );

  readonly filteredThemes = computed<readonly DeveloperTheme[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return this.themes;
    }

    return this.themes.filter(
      (theme) =>
        theme.name.toLowerCase().includes(query) ||
        theme.id.toLowerCase().includes(query) ||
        theme.subtitle.toLowerCase().includes(query),
    );
  });

  constructor() {
    this.applyTokens(this.activeTheme(), this.polarity());

    effect(() => {
      this.persistValue(THEME_STORAGE_KEY, this.selectedThemeId());
    });

    effect(() => {
      this.persistValue(POLARITY_STORAGE_KEY, this.polarity());
    });
  }

  ngOnDestroy(): void {
    if (this.sweepTimer) {
      clearTimeout(this.sweepTimer);
    }
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  toggleDrawer(): void {
    this.drawerOpen.update((open) => !open);
  }

  setTheme(themeId: ThemeFamilyId): void {
    const nextTheme = this.themes.find((t) => t.id === themeId);
    if (!nextTheme || nextTheme.id === this.selectedThemeId()) {
      return;
    }

    this.runWithTransition(() => {
      this.selectedThemeId.set(nextTheme.id);
      this.applyTokens(nextTheme, this.polarity());
    });
  }

  togglePolarity(): void {
    const nextPolarity: ThemePolarity = this.polarity() === 'dark' ? 'light' : 'dark';
    const currentTheme = this.activeTheme();

    this.runWithTransition(() => {
      this.polarity.set(nextPolarity);
      this.applyTokens(currentTheme, nextPolarity);
    });
  }

  private runWithTransition(applyUpdate: () => void): void {
    if (this.prefersReducedMotion()) {
      applyUpdate();
      return;
    }

    const doc = this.document as Document & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> };
    };

    if (typeof doc.startViewTransition === 'function') {
      try {
        doc.startViewTransition(applyUpdate);
        return;
      } catch {
        applyUpdate();
        this.triggerFallbackSweep();
        return;
      }
    }

    applyUpdate();
    this.triggerFallbackSweep();
  }

  private prefersReducedMotion(): boolean {
    const win = this.document.defaultView;
    if (!win || typeof win.matchMedia !== 'function') {
      return false;
    }
    return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private triggerFallbackSweep(): void {
    if (this.sweepTimer) {
      clearTimeout(this.sweepTimer);
    }
    this.sweepActive.set(false);
    // Re-trigger CSS keyframe cleanly on next frame
    const win = this.document.defaultView;
    const schedule = win?.requestAnimationFrame?.bind(win) ?? ((cb: () => void) => cb());
    schedule(() => {
      this.sweepActive.set(true);
      this.sweepTimer = setTimeout(() => {
        this.sweepActive.set(false);
      }, 520);
    });
  }

  private applyTokens(theme: DeveloperTheme, polarity: ThemePolarity): void {
    const root = this.document.documentElement;
    root.setAttribute('data-theme', `${theme.id}-${polarity}`);
    root.setAttribute('data-polarity', polarity);

    const { tokens } = theme.variants[polarity];
    root.style.setProperty('--bg-canvas', tokens.bgCanvas);
    root.style.setProperty('--bg-surface', tokens.bgSurface);
    root.style.setProperty('--bg-elevated', tokens.bgElevated);
    root.style.setProperty('--border-subtle', tokens.borderSubtle);
    root.style.setProperty('--border-strong', tokens.borderStrong);
    root.style.setProperty('--text-primary', tokens.textPrimary);
    root.style.setProperty('--text-secondary', tokens.textSecondary);
    root.style.setProperty('--accent-primary', tokens.accentPrimary);
    root.style.setProperty('--accent-secondary', tokens.accentSecondary);
    root.style.setProperty('--accent-success', tokens.accentSuccess);
    root.style.setProperty('--accent-warning', tokens.accentWarning);
    root.style.setProperty('--accent-danger', tokens.accentDanger);
    root.style.setProperty('--grid-line', tokens.gridLine);
    root.style.setProperty('--shadow-bento', tokens.shadowBento);

    this.sweepAccent.set(tokens.accentPrimary);
    this.updateFavicon(tokens);
  }

  private updateFavicon(tokens: {
    bgCanvas: string;
    accentPrimary: string;
    accentSecondary: string;
    accentSuccess: string;
  }): void {
    const head = this.document.head;
    if (!head) {
      return;
    }

    let link =
      (head.querySelector('#clarity-favicon') as HTMLLinkElement | null) ??
      (head.querySelector('link[rel~="icon"]') as HTMLLinkElement | null);

    if (!link) {
      link = this.document.createElement('link');
      link.id = 'clarity-favicon';
      link.rel = 'icon';
      head.appendChild(link);
    }

    link.type = 'image/svg+xml';
    link.href = buildClarityFaviconDataUri({
      bg: tokens.bgCanvas,
      primary: tokens.accentPrimary,
      secondary: tokens.accentSecondary,
      success: tokens.accentSuccess,
    });
  }

  private loadInitialThemeId(): ThemeFamilyId {
    try {
      const saved =
        typeof localStorage !== 'undefined' ? localStorage.getItem(THEME_STORAGE_KEY) : null;
      if (saved && DEVELOPER_THEMES.some((t) => t.id === saved)) {
        return saved as ThemeFamilyId;
      }
    } catch {
      // Ignore restricted storage environments
    }
    return 'dracula';
  }

  private loadInitialPolarity(): ThemePolarity {
    try {
      const saved =
        typeof localStorage !== 'undefined' ? localStorage.getItem(POLARITY_STORAGE_KEY) : null;
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch {
      // Ignore restricted storage environments
    }
    return 'dark';
  }

  private persistValue(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignore restricted storage environments
    }
  }
}
