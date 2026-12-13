import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const FLAT = 'http://localhost:4321';
const CONTRAST = 'http://localhost:4322';
const APPBAR_LOGO = 'http://localhost:4323';
const SEARCH_RIGHT = 'http://localhost:4324';
const SEARCH_BUTTON = 'http://localhost:4325';
const TWO_LOGOS = 'http://localhost:4326';

async function open(page: Page, base: string, path: string, theme: 'light' | 'dark' = 'light') {
  await page.addInitScript((value) => localStorage.setItem('starlight-theme', value), theme);
  await page.goto(`${base}${path}`);
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(100);
}

test.describe('docs page', () => {
  test('flat, light', async ({ page }) => {
    await open(page, FLAT, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-flat-light.png');
  });

  test('flat, dark', async ({ page }) => {
    await open(page, FLAT, '/getting-started/', 'dark');
    await expect(page).toHaveScreenshot('docs-flat-dark.png');
  });

  test('contrast, light', async ({ page }) => {
    await open(page, CONTRAST, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-contrast-light.png');
  });

  test('contrast, dark', async ({ page }) => {
    await open(page, CONTRAST, '/getting-started/', 'dark');
    await expect(page).toHaveScreenshot('docs-contrast-dark.png');
  });

  test('appbar centered-logo, light', async ({ page }) => {
    await open(page, APPBAR_LOGO, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-appbar-logo-light.png');
  });

  test('appbar centered-logo, dark', async ({ page }) => {
    await open(page, APPBAR_LOGO, '/getting-started/', 'dark');
    await expect(page).toHaveScreenshot('docs-appbar-logo-dark.png');
  });

  test('appbar search-right, light', async ({ page }) => {
    await open(page, SEARCH_RIGHT, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-search-right-light.png');
  });

  test('appbar search-right, dark', async ({ page }) => {
    await open(page, SEARCH_RIGHT, '/getting-started/', 'dark');
    await expect(page).toHaveScreenshot('docs-search-right-dark.png');
  });

  test('search button-only, light', async ({ page }) => {
    await open(page, SEARCH_BUTTON, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-search-button-light.png');
  });

  test('appbar two-logos, light', async ({ page }) => {
    await open(page, TWO_LOGOS, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-two-logos-light.png');
  });

  test('appbar two-logos, dark', async ({ page }) => {
    await open(page, TWO_LOGOS, '/getting-started/', 'dark');
    await expect(page).toHaveScreenshot('docs-two-logos-dark.png');
  });

  test('flat, mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, FLAT, '/getting-started/');
    await expect(page).toHaveScreenshot('docs-flat-mobile.png');
  });
});

test.describe('landing page', () => {
  test('flat, light', async ({ page }) => {
    await open(page, FLAT, '/');
    await expect(page).toHaveScreenshot('landing-flat-light.png');
  });

  test('flat, dark', async ({ page }) => {
    await open(page, FLAT, '/', 'dark');
    await expect(page).toHaveScreenshot('landing-flat-dark.png');
  });

  test('contrast, light', async ({ page }) => {
    await open(page, CONTRAST, '/');
    await expect(page).toHaveScreenshot('landing-contrast-light.png');
  });

  test('contrast, dark', async ({ page }) => {
    await open(page, CONTRAST, '/', 'dark');
    await expect(page).toHaveScreenshot('landing-contrast-dark.png');
  });
});

test.describe('theming', () => {
  test('user CSS overrides generated tokens', async ({ page }) => {
    await open(page, FLAT, '/getting-started/');
    await page.addStyleTag({ content: ':root { --sl-color-accent: #ff0000; }' });
    const accent = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--sl-color-accent').trim(),
    );
    expect(accent).toBe('#ff0000');
  });

  test('MUI CSS variables drive the accent when no seed is passed', async ({ page }) => {
    await open(page, FLAT, '/getting-started/');
    await page.addStyleTag({ content: ':root { --mui-palette-primary-main: #00ff00; }' });
    const color = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--sl-color-accent)';
      document.body.append(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      return resolved;
    });
    expect(color).toBe('rgb(0, 255, 0)');
  });
});

test.describe('icons', () => {
  test('interface icons use Material Symbols', async ({ page }) => {
    await open(page, FLAT, '/getting-started/');
    const icon = page.locator('.material-symbols-outlined').first();
    await expect(icon).toBeVisible();
    await expect(icon).toHaveCSS('font-family', /Material Symbols Outlined/);
    expect(
      await page.evaluate(() => document.fonts.check('24px "Material Symbols Outlined"')),
      'Material Symbols font is loaded'
    ).toBe(true);
  });
});

test.describe('accessibility', () => {
  for (const [name, base, theme] of [
    ['flat light', FLAT, 'light'],
    ['flat dark', FLAT, 'dark'],
    ['contrast light', CONTRAST, 'light'],
    ['contrast dark', CONTRAST, 'dark'],
  ] as const) {
    test(`no serious axe violations (${name})`, async ({ page }) => {
      await open(page, base, '/getting-started/', theme);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        // Starlight's search button includes hidden shortcode text that axe reports as a label mismatch.
        .disableRules(['label-content-name-mismatch'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical'
      );
      expect(
        serious.map((violation) => `${violation.id}: ${violation.nodes.length} nodes`),
        'serious or critical accessibility violations'
      ).toEqual([]);
    });
  }

  for (const theme of ['light', 'dark'] as const) {
    test(`landing hero is accessible (${theme})`, async ({ page }) => {
      await open(page, CONTRAST, '/', theme);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .disableRules(['label-content-name-mismatch'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical'
      );
      expect(serious.map((violation) => `${violation.id}: ${violation.nodes.length} nodes`)).toEqual([]);
    });
  }
});
