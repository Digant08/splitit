import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { DesignDirection, ScreenId } from '../src/data/mockData';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'screenshots');

const DIRECTIONS: DesignDirection[] = ['a', 'b', 'c'];
const SCREENS: ScreenId[] = ['dashboard', 'group', 'settle'];
const VIEWPORTS = [
  { name: '390', width: 390, height: 844 },
  { name: '1280', width: 1280, height: 800 },
] as const;

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test.describe('Phase 0A Design Directions — Layout, Accessibility & Screenshots', () => {
  for (const dir of DIRECTIONS) {
    for (const screen of SCREENS) {
      for (const vp of VIEWPORTS) {
        test(`Direction ${dir.toUpperCase()} / ${screen} at ${vp.width}px passes axe & captures screenshot`, async ({
          page,
        }) => {
          const consoleErrors: string[] = [];
          const pageErrors: string[] = [];

          page.on('console', (msg) => {
            if (msg.type() === 'error' || msg.type() === 'warning') {
              consoleErrors.push(`${msg.type()}: ${msg.text()}`);
            }
          });
          page.on('pageerror', (err) => {
            pageErrors.push(err.message);
          });

          await page.setViewportSize({ width: vp.width, height: vp.height });
          await page.goto(`/compare?dir=${dir}&screen=${screen}&standalone=1`);

          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          await expect(page.locator('h1')).toBeVisible();

          const hasHorizontalOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth
          );
          expect(hasHorizontalOverflow).toBe(false);

          const axeResults = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(axeResults.violations).toEqual([]);

          expect(consoleErrors).toEqual([]);
          expect(pageErrors).toEqual([]);

          if (vp.width === 390) {
            await page.screenshot({
              path: path.join(SCREENSHOT_DIR, `${dir}-${screen}-${vp.name}.png`),
              fullPage: false,
            });
            await page.evaluate(() =>
              window.scrollTo(0, document.documentElement.scrollHeight)
            );
            await page.screenshot({
              path: path.join(SCREENSHOT_DIR, `${dir}-${screen}-${vp.name}-lower.png`),
              fullPage: false,
            });
          } else {
            await page.screenshot({
              path: path.join(SCREENSHOT_DIR, `${dir}-${screen}-${vp.name}.png`),
              fullPage: true,
            });
          }
        });
      }
    }
  }

  for (const vp of VIEWPORTS) {
    test(`Direction A Light theme / dashboard at ${vp.width}px passes axe & captures screenshot`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error' || msg.type() === 'warning') {
          consoleErrors.push(`${msg.type()}: ${msg.text()}`);
        }
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`/compare?dir=a&screen=dashboard&theme=light&standalone=1`);

      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await expect(page.locator('.theme-canvas[data-theme="light"]')).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasHorizontalOverflow).toBe(false);

      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(axeResults.violations).toEqual([]);
      expect(consoleErrors).toEqual([]);

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `a-dashboard-light-${vp.name}.png`),
        fullPage: vp.width !== 390,
      });
    });
  }

  test('Interactive comparison shell switches directions, themes, and screens cleanly', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        consoleErrors.push(`${msg.type()}: ${msg.text()}`);
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/compare');

    await expect(page.getByText('PHASE 0A · ARCHIVE')).toBeVisible();
    await expect(page.locator('.theme-canvas[data-direction="a"]')).toHaveAttribute(
      'data-theme',
      'dark'
    );

    await page.getByRole('button', { name: /Switch theme to Light/i }).click();
    await expect(page.locator('.theme-canvas[data-direction="a"]')).toHaveAttribute(
      'data-theme',
      'light'
    );

    await page.getByRole('button', { name: /B · Warm Paper & Coral/i }).click();
    await expect(page.locator('.theme-canvas[data-direction="b"]')).toHaveAttribute(
      'data-theme',
      'light'
    );

    await page.getByRole('button', { name: /C · Campus Khata/i }).click();
    await expect(page.locator('.theme-canvas[data-direction="c"]')).toHaveAttribute(
      'data-theme',
      'light'
    );

    await page
      .getByRole('region', { name: 'Design comparison controls' })
      .getByRole('button', { name: 'Settle Up' })
      .click();
    await expect(page.getByRole('heading', { name: 'Settle up' })).toBeVisible();
    await page.getByRole('button', { name: /Record ₹1,840.00 Payment/i }).click();
    await expect(page.getByRole('status')).toContainText(
      'Recorded ₹1,840.00 UPI payment'
    );

    expect(consoleErrors).toEqual([]);
  });
});
