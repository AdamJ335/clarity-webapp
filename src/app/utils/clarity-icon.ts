export interface ClarityIconPalette {
  bg: string;
  primary: string;
  secondary: string;
  success: string;
}

export const CLARITY_ICON_VIEWBOX = '0 0 32 32';

/**
 * Generates the shared Clarity geometric prism + signal-bar SVG markup
 * used identically in both the navbar icon and the dynamic browser favicon.
 */
export function buildClarityBrandSvg(palette: ClarityIconPalette): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CLARITY_ICON_VIEWBOX}" fill="none">`,
    `<rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="${palette.bg}" stroke="${palette.primary}" stroke-width="2"/>`,
    `<path d="M16 5.5L25.5 16L16 26.5L6.5 16L16 5.5Z" stroke="${palette.secondary}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<rect x="11.5" y="14.5" width="2.2" height="5" rx="1.1" fill="${palette.primary}"/>`,
    `<rect x="14.9" y="11.5" width="2.2" height="8" rx="1.1" fill="${palette.success}"/>`,
    `<rect x="18.3" y="13.5" width="2.2" height="6" rx="1.1" fill="${palette.secondary}"/>`,
    `</svg>`,
  ].join('');
}

export function buildClarityFaviconDataUri(palette: ClarityIconPalette): string {
  const svg = buildClarityBrandSvg(palette);
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
