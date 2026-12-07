export type ThemePolarity = 'dark' | 'light';

export type ThemeFamilyId =
  | 'dracula'
  | 'gruvbox'
  | 'catppuccin'
  | 'tokyo-night'
  | 'nord'
  | 'rose-pine'
  | 'solarized';

export interface ThemeTokens {
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  accentSuccess: string;
  accentWarning: string;
  accentDanger: string;
  gridLine: string;
  shadowBento: string;
}

export interface ThemeVariant {
  tokens: ThemeTokens;
  swatches: [string, string, string, string, string, string];
}

export interface DeveloperTheme {
  id: ThemeFamilyId;
  name: string;
  subtitle: string;
  variants: Record<ThemePolarity, ThemeVariant>;
}
