export interface MaterialPalette {
  primary: string;
  primary700: string;
  primary50: string;
  darkAccent: string;
  darkAccentHigh: string;
  darkLow: string;
  onPrimary: string;
  onDarkAccent: string;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHexColor(value: string): boolean {
  return HEX.test(value);
}

function parseHex(hex: string): [number, number, number] {
  let value = hex.replace('#', '');
  if (value.length === 3) value = [...value].map((char) => char + char).join('');
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function toHex(channel: number): string {
  return Math.round(Math.min(255, Math.max(0, channel)))
    .toString(16)
    .padStart(2, '0');
}

function toHsl(hex: string): Hsl {
  const [r, g, b] = parseHex(hex).map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s: s * 100, l: l * 100 };
}

function fromHsl({ h, s, l }: Hsl): string {
  const hue = ((h % 360) + 360) % 360;
  const saturation = Math.min(100, Math.max(0, s)) / 100;
  const lightness = Math.min(100, Math.max(0, l)) / 100;
  const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - c / 2;
  const [r, g, b] =
    hue < 60
      ? [c, x, 0]
      : hue < 120
        ? [x, c, 0]
        : hue < 180
          ? [0, c, x]
          : hue < 240
            ? [0, x, c]
            : hue < 300
              ? [x, 0, c]
              : [c, 0, x];
  return `#${toHex((r + m) * 255)}${toHex((g + m) * 255)}${toHex((b + m) * 255)}`;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function buildPalette(primary: string): MaterialPalette {
  const { h, s, l } = toHsl(primary);
  const darkAccent = fromHsl({ h, s, l: l + (100 - l) * 0.55 });
  return {
    primary,
    primary700: fromHsl({ h, s, l: l * 0.72 }),
    primary50: fromHsl({ h, s: Math.min(s, 60), l: 93 }),
    darkAccent,
    darkAccentHigh: fromHsl({ h, s, l: l + (100 - l) * 0.7 }),
    darkLow: fromHsl({ h, s: Math.min(s, 70), l: 18 }),
    onPrimary: relativeLuminance(primary) > 0.179 ? '#000000' : '#ffffff',
    onDarkAccent: relativeLuminance(darkAccent) > 0.179 ? '#000000' : '#ffffff',
  };
}

/**
 * @deprecated Kept for internal callers; `themeCss(resolveTheme(...))` is the
 * full token path. Selectors are plain `:root` / `[data-theme='dark']` so user
 * `customCss` (loaded after the plugin) can override with equal specificity.
 */
export function paletteCss(palette: MaterialPalette): string {
  return `:root {
  --sl-color-accent: ${palette.primary};
  --sl-color-accent-high: ${palette.primary700};
  --sl-color-accent-low: ${palette.primary50};
  --sl-color-text-accent: ${palette.primary};
  --m2-primary: ${palette.primary};
  --m2-primary-700: ${palette.primary700};
  --m2-primary-50: ${palette.primary50};
  --m2-on-primary: ${palette.onPrimary};
  --m2-chrome-nav: ${palette.primary};
  --m2-chrome-sidebar: ${palette.primary700};
  --m2-on-chrome: ${palette.onPrimary};
}
[data-theme='dark'] {
  --sl-color-accent: ${palette.darkAccent};
  --sl-color-accent-high: ${palette.darkAccentHigh};
  --sl-color-accent-low: ${palette.darkLow};
  --sl-color-text-accent: ${palette.darkAccent};
  --m2-chrome-nav: ${palette.primary700};
  --m2-chrome-sidebar: ${palette.primary700};
  --m2-on-chrome: #ffffff;
  --m2-on-primary: ${palette.onDarkAccent};
}`;
}
