import { describe, expect, test } from 'bun:test';

import { buildPalette } from './palette';
import { resolveTheme, themeCss } from './theme';

describe('resolveTheme defaults', () => {
  test('derives the M2 palette from the default seed, with MUI fallbacks', () => {
    const { light, dark, warnings } = resolveTheme({});
    const palette = buildPalette('#6200ee');
    expect(warnings).toEqual([]);
    expect(light['--m2-primary']).toBe('var(--mui-palette-primary-main, #6200ee)');
    expect(light['--sl-color-accent']).toBe(light['--m2-primary']);
    expect(light['--sl-color-accent-high']).toBe(
      `var(--mui-palette-primary-dark, ${palette.primary700})`,
    );
    expect(light['--m2-on-primary']).toBe(
      `var(--mui-palette-primary-contrastText, ${palette.onPrimary})`,
    );
    expect(light['--sl-color-accent-low']).toBe(palette.primary50);
    expect(dark['--sl-color-accent']).toBe(
      `var(--mui-palette-primary-light, ${palette.darkAccent})`,
    );
  });

  test('explicit primary seed wins over MUI variables', () => {
    const { light } = resolveTheme({ primary: '#00695c' });
    expect(light['--m2-primary']).toBe('#00695c');
    expect(light['--m2-primary-700']).toBe(buildPalette('#00695c').primary700);
  });
});

describe('resolveTheme MUI-shaped input', () => {
  test('maps palette, shape, typography and shadows', () => {
    const { light, warnings } = resolveTheme({
      theme: {
        palette: {
          primary: { main: '#1976d2', dark: '#1565c0', contrastText: '#ffffff' },
          background: { default: '#fafafa', paper: '#ffffff' },
          text: { primary: 'rgba(0,0,0,0.87)', secondary: 'rgba(0,0,0,0.6)' },
          divider: 'rgba(0,0,0,0.12)',
          action: { hover: 'rgba(0,0,0,0.04)' },
        },
        shape: { borderRadius: 8 },
        typography: { fontFamily: 'Inter, sans-serif', fontSize: 15 },
        shadows: ['none', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'],
      },
    });
    expect(warnings).toEqual([]);
    expect(light['--sl-color-accent']).toBe('#1976d2');
    expect(light['--sl-color-accent-high']).toBe('#1565c0');
    expect(light['--sl-color-bg']).toBe('#fafafa');
    expect(light['--sl-color-bg-nav']).toBe('#ffffff');
    expect(light['--sl-color-text']).toBe('rgba(0,0,0,0.87)');
    expect(light['--sl-color-gray-2']).toBe('rgba(0,0,0,0.6)');
    expect(light['--sl-color-hairline']).toBe('rgba(0,0,0,0.12)');
    expect(light['--m2-hover']).toBe('rgba(0,0,0,0.04)');
    expect(light['--m2-radius']).toBe('8px');
    expect(light['--sl-font']).toBe('Inter, sans-serif');
    expect(light['--sl-text-body']).toBe('15px');
    expect(light['--m2-shadow-1']).toBe('s1');
    expect(light['--m2-shadow-8']).toBe('s8');
    // accent-low derives from the explicit main, not the default seed
    expect(light['--sl-color-accent-low']).toBe(buildPalette('#1976d2').primary50);
  });

  test('primary.light becomes the dark accent', () => {
    const { dark } = resolveTheme({ theme: { palette: { primary: { light: '#90caf9' } } } });
    expect(dark['--sl-color-accent']).toBe('#90caf9');
  });
});

describe('resolveTheme validation', () => {
  test('rejects invalid seed and CSS-breaking values, keeping warnings', () => {
    const { light, warnings } = resolveTheme({
      primary: 'red; } body { display:none }',
      theme: {
        palette: { primary: { main: '#fff; } * {color:red}' } },
        typography: { fontFamily: 'x; background:url(evil)' },
        shape: { borderRadius: '4px; color:red' },
      },
      tokens: {
        light: { 'not-a-var': '#000', '--ok': '1px', '--bad': 'a; b' },
        dark: { '--sl-color-bg': '#000000' },
      },
    });
    expect(light['--m2-primary']).toContain('#6200ee');
    expect(light['--ok']).toBe('1px');
    expect(light['--bad']).toBeUndefined();
    expect(light['not-a-var']).toBeUndefined();
    expect(warnings.length).toBeGreaterThanOrEqual(5);
    expect(themeCss(resolveTheme({ tokens: { light: { '--x': 'a;b' } } }))).not.toContain('a;b');
  });

  test('tokens.dark overrides derived dark values only', () => {
    const { light, dark } = resolveTheme({
      tokens: { dark: { '--sl-color-accent': '#abcdef' } },
    });
    expect(dark['--sl-color-accent']).toBe('#abcdef');
    expect(light['--sl-color-accent']).not.toBe('#abcdef');
  });
});

describe('themeCss', () => {
  test('uses plain selectors so user customCss can override by order', () => {
    const css = themeCss(resolveTheme({}));
    expect(css).toContain(':root {');
    expect(css).toContain("[data-theme='dark'] {");
    expect(css).not.toContain(':root:root');
  });
});
