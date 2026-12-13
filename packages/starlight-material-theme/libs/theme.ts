import { buildPalette, isHexColor } from './palette';

/**
 * MUI-shaped theme input. Structural only: no `@mui/material` dependency.
 * Pass `createTheme({...}).` values (or a plain object in the same shape)
 * and the plugin maps them onto its `--m2-*` / `--sl-*` tokens.
 */
export interface MuiThemeInput {
  palette?: {
    primary?: { main?: string; light?: string; dark?: string; contrastText?: string };
    background?: { default?: string; paper?: string };
    text?: { primary?: string; secondary?: string; disabled?: string };
    divider?: string;
    action?: { hover?: string; active?: string; selected?: string; disabled?: string };
  };
  shape?: { borderRadius?: number | string };
  typography?: { fontFamily?: string; fontSize?: number | string };
  shadows?: string[];
}

/** Raw CSS-variable escape hatch. Keys must be custom property names. */
export interface ThemeTokenOverrides {
  light?: Record<string, string>;
  dark?: Record<string, string>;
}

export interface ResolvedTheme {
  light: Record<string, string>;
  dark: Record<string, string>;
  warnings: string[];
}

const UNSAFE = /[;{}<>]|url\s*\(|expression\s*\(/i;
const VAR_NAME = /^--[a-zA-Z0-9-]+$/;
const SHADOW_SLOTS = [1, 2, 4, 6, 8] as const;

function isSafeValue(value: string): boolean {
  return value.trim().length > 0 && !UNSAFE.test(value);
}

function isColorValue(value: string): boolean {
  return isSafeValue(value) && !/^\d+(?:\.\d+)?(?:px|rem|em|%)?$/.test(value.trim());
}

interface Ctx {
  warnings: string[];
  seedExplicit: boolean;
}

function colorField(
  ctx: Ctx,
  label: string,
  value: string | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  if (!isColorValue(value)) {
    ctx.warnings.push(`Invalid theme colour for ${label}: "${value}" (ignored).`);
    return undefined;
  }
  return value;
}

function muiVar(name: string, fallback: string): string {
  return `var(--mui-${name}, ${fallback})`;
}

function applyTokens(
  ctx: Ctx,
  target: Record<string, string>,
  tokens: Record<string, string> | undefined,
  scheme: string,
): void {
  if (!tokens) return;
  for (const [name, value] of Object.entries(tokens)) {
    if (!VAR_NAME.test(name) || !isSafeValue(value)) {
      ctx.warnings.push(`Invalid ${scheme} token "${name}" (ignored).`);
      continue;
    }
    target[name] = value;
  }
}

/**
 * Pure core: options in, token declarations out.
 *
 * Precedence per token (highest first):
 * 1. `tokens.light` / `tokens.dark` raw overrides
 * 2. explicit `theme.*` field, then explicit `primary` seed (light scheme)
 * 3. MUI CSS variables (`--mui-*`, e.g. from `createTheme({ cssVariables: true })`)
 *    — only when no explicit seed, so an ambient MUI theme wins over the default
 * 4. palette derived from the seed
 * Built-in fallbacks live in `styles/tokens.css` at `:where(:root)` specificity,
 * so user `customCss` (`:root { … }`, loaded after the plugin) beats everything here.
 */
export function resolveTheme(input: {
  primary?: string;
  theme?: MuiThemeInput;
  tokens?: ThemeTokenOverrides;
}): ResolvedTheme {
  const ctx: Ctx = { warnings: [], seedExplicit: false };
  const theme = input.theme ?? {};
  const pal = theme.palette ?? {};

  const explicitMain = colorField(ctx, 'palette.primary.main', pal.primary?.main);
  let requested = input.primary;
  if (requested !== undefined && !isHexColor(requested)) {
    ctx.warnings.push(`Invalid primary colour "${requested}", falling back to #6200ee.`);
    requested = undefined;
  }
  const seed = explicitMain ?? requested ?? '#6200ee';
  ctx.seedExplicit = explicitMain !== undefined || requested !== undefined;
  const palette = buildPalette(isHexColor(seed) ? seed : '#6200ee');

  const fb = (name: string, fallback: string) =>
    ctx.seedExplicit ? fallback : muiVar(name, fallback);

  const main = explicitMain ?? fb('palette-primary-main', palette.primary);
  const darkTone =
    colorField(ctx, 'palette.primary.dark', pal.primary?.dark) ??
    fb('palette-primary-dark', palette.primary700);
  const onPrimary =
    colorField(ctx, 'palette.primary.contrastText', pal.primary?.contrastText) ??
    fb('palette-primary-contrastText', palette.onPrimary);
  const lightTone = colorField(ctx, 'palette.primary.light', pal.primary?.light);

  const light: Record<string, string> = {
    '--m2-primary': main,
    '--sl-color-accent': main,
    '--sl-color-text-accent': main,
    '--m2-primary-700': darkTone,
    '--sl-color-accent-high': darkTone,
    '--m2-primary-50': palette.primary50,
    '--sl-color-accent-low': palette.primary50,
    '--m2-on-primary': onPrimary,
    '--m2-on-chrome': onPrimary,
    '--m2-chrome-nav': main,
    '--m2-chrome-sidebar': darkTone,
  };

  const bgDefault = colorField(ctx, 'palette.background.default', pal.background?.default);
  if (bgDefault) light['--sl-color-bg'] = bgDefault;
  const bgPaper = colorField(ctx, 'palette.background.paper', pal.background?.paper);
  if (bgPaper) {
    light['--sl-color-bg-nav'] = bgPaper;
    light['--sl-color-bg-sidebar'] = bgPaper;
  }
  const textPrimary = colorField(ctx, 'palette.text.primary', pal.text?.primary);
  if (textPrimary) {
    light['--sl-color-text'] = textPrimary;
    light['--sl-color-gray-1'] = textPrimary;
    light['--sl-color-white'] = textPrimary;
  }
  const textSecondary = colorField(ctx, 'palette.text.secondary', pal.text?.secondary);
  if (textSecondary) {
    light['--sl-color-gray-2'] = textSecondary;
    light['--sl-color-gray-3'] = textSecondary;
  }
  const textDisabled = colorField(ctx, 'palette.text.disabled', pal.text?.disabled);
  if (textDisabled) light['--sl-color-gray-4'] = textDisabled;
  const divider = colorField(ctx, 'palette.divider', pal.divider);
  if (divider) {
    light['--sl-color-hairline'] = divider;
    light['--sl-color-hairline-shade'] = divider;
    light['--m2-divider'] = divider;
  }
  const hover = colorField(ctx, 'palette.action.hover', pal.action?.hover);
  if (hover) light['--m2-hover'] = hover;
  const active = colorField(ctx, 'palette.action.active', pal.action?.active);
  if (active) light['--m2-active'] = active;

  const radius = theme.shape?.borderRadius;
  if (radius !== undefined) {
    const value = typeof radius === 'number' ? `${radius}px` : radius;
    if (isSafeValue(value) && /^\d+(?:\.\d+)?(?:px|rem|em|%)?$/.test(value.trim())) {
      light['--m2-radius'] = value;
    } else {
      ctx.warnings.push(`Invalid shape.borderRadius "${radius}" (ignored).`);
    }
  }
  const fontFamily = theme.typography?.fontFamily;
  if (fontFamily !== undefined) {
    if (isSafeValue(fontFamily) && /^[a-zA-Z0-9 ,'"_-]+$/.test(fontFamily)) {
      light['--sl-font'] = fontFamily;
    } else {
      ctx.warnings.push(`Invalid typography.fontFamily "${fontFamily}" (ignored).`);
    }
  }
  const fontSize = theme.typography?.fontSize;
  if (fontSize !== undefined) {
    const value = typeof fontSize === 'number' ? `${fontSize}px` : fontSize;
    if (isSafeValue(value) && /^\d+(?:\.\d+)?(?:px|rem|em|%)?$/.test(value.trim())) {
      light['--sl-text-body'] = value;
    } else {
      ctx.warnings.push(`Invalid typography.fontSize "${fontSize}" (ignored).`);
    }
  }
  if (theme.shadows) {
    for (const slot of SHADOW_SLOTS) {
      const shadow = theme.shadows[slot];
      if (shadow !== undefined && isSafeValue(shadow)) light[`--m2-shadow-${slot}`] = shadow;
    }
  }

  const darkAccent = lightTone ?? fb('palette-primary-light', palette.darkAccent);
  const dark: Record<string, string> = {
    '--sl-color-accent': darkAccent,
    '--sl-color-text-accent': darkAccent,
    '--sl-color-accent-high': palette.darkAccentHigh,
    '--sl-color-accent-low': palette.darkLow,
    '--m2-primary-700': palette.primary700,
    '--m2-primary-50': palette.darkLow,
    '--m2-chrome-nav': palette.primary700,
    '--m2-chrome-sidebar': palette.primary700,
    '--m2-on-chrome': '#ffffff',
    '--m2-on-primary': palette.onDarkAccent,
  };

  applyTokens(ctx, light, input.tokens?.light, 'light');
  applyTokens(ctx, dark, input.tokens?.dark, 'dark');

  return { light, dark, warnings: ctx.warnings };
}

function declarations(tokens: Record<string, string>): string {
  return Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
}

export function themeCss(resolved: ResolvedTheme): string {
  return `:root {
${declarations(resolved.light)}
}
[data-theme='dark'] {
${declarations(resolved.dark)}
}`;
}
