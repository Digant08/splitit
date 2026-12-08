import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PHASE_0B_SCREENSHOT_DIR = path.resolve(process.cwd(), 'screenshots/phase-0b');

const ALL_SCREENS = [
  { name: 'welcome', path: '/welcome' },
  { name: 'signup', path: '/signup' },
  { name: 'login', path: '/login' },
  { name: 'forgot-password', path: '/forgot-password' },
  { name: 'dashboard', path: '/dashboard' },
  { name: 'groups', path: '/groups' },
  { name: 'group-detail', path: '/groups/g-goa' },
  { name: 'expense-detail', path: '/expenses/exp-villa' },
  { name: 'settle-up', path: '/settle' },
  { name: 'friends', path: '/friends' },
  { name: 'activity', path: '/activity' },
  { name: 'settings', path: '/settings' },
] as const;

const PHASE_0B_WIDTHS = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 800 },
  { width: 1440, height: 900 },
] as const;

test.beforeAll(() => {
  fs.mkdirSync(PHASE_0B_SCREENSHOT_DIR, { recursive: true });
});

async function assertCleanPage(
  page: Page,
  consoleErrors: string[],
  pageErrors: string[]
) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await expect(page.locator('h1')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflow).toBe(false);

  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
}

test.describe('Phase 0B Prototype — Theme Engine, All Screens, Motion & Responsive Matrix', () => {
  test('System, Light, and Dark modes work cleanly and persist across reloads', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        consoleErrors.push(`${msg.type()}: ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. System follows OS dark preference
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/dashboard');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // 2. System reacts live when OS switches to light
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // 3. Explicit Dark choice persists across reload even on light OS
    await page.getByRole('button', { name: 'Switch theme to Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // 4. Explicit Light choice persists across reload even on dark OS
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.getByRole('button', { name: 'Switch theme to Light' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  for (const theme of ['dark', 'light'] as const) {
    test(`All 12 route screens pass axe, overflow, and console checks in ${theme} mode`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error' || msg.type() === 'warning') {
          consoleErrors.push(`${msg.type()}: ${msg.text()}`);
        }
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));

      await page.setViewportSize({ width: 1280, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });

      for (const screen of ALL_SCREENS) {
        await page.goto(`${screen.path}?theme=${theme}`);
        await assertCleanPage(page, consoleErrors, pageErrors);
      }
    });
  }

  test('Add Expense & Filters open as Bottom Sheet on mobile and Modal on desktop, and Settle Up triggers celebration', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        consoleErrors.push(`${msg.type()}: ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // Mobile 390px -> Bottom Sheet
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/groups/g-goa?theme=dark');
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.getByRole('button', { name: 'Add expense' }).click();
    const mobileDialog = page.getByRole('dialog');
    await expect(mobileDialog).toHaveAttribute('data-presentation', 'sheet');
    await page.waitForTimeout(260);
    await page.screenshot({
      path: path.join(PHASE_0B_SCREENSHOT_DIR, 'add-expense-sheet-390.png'),
      fullPage: false,
    });
    await page.getByRole('button', { name: 'Close dialog' }).click();

    // Filters as Bottom Sheet on mobile
    await page.getByRole('button', { name: 'Filters' }).click();
    await expect(page.getByRole('dialog')).toHaveAttribute('data-presentation', 'sheet');
    await page.getByRole('button', { name: 'Apply filters' }).click();

    // Desktop 1440px -> Modal + interactive expense add & settle celebration
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/groups/g-goa?theme=dark');
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.getByRole('button', { name: 'Add Expense' }).click();
    await expect(page.getByRole('dialog')).toHaveAttribute('data-presentation', 'modal');
    await page.waitForTimeout(260);
    await page.screenshot({
      path: path.join(PHASE_0B_SCREENSHOT_DIR, 'add-expense-modal-1440.png'),
      fullPage: false,
    });
    await page.getByRole('button', { name: 'Close dialog' }).click();

    // Record settlement and capture celebration
    await page.goto('/settle?theme=dark');
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.getByRole('button', { name: /Record ₹.* Payment/i }).click();
    await expect(page.getByText(/settled!/i)).toBeVisible();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(PHASE_0B_SCREENSHOT_DIR, 'settle-up-success-1440.png'),
      fullPage: true,
    });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Captures Phase 0B screenshots at 320, 390, 768, 1024, and 1440 px', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        consoleErrors.push(`${msg.type()}: ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.emulateMedia({ reducedMotion: 'reduce' });

    // Dashboard across all 5 widths in Dark mode + 390/1440 in Light mode
    for (const vp of PHASE_0B_WIDTHS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/dashboard?theme=dark');
      await assertCleanPage(page, consoleErrors, pageErrors);
      await page.screenshot({
        path: path.join(PHASE_0B_SCREENSHOT_DIR, `dashboard-dark-${vp.width}.png`),
        fullPage: vp.width >= 1024,
      });
    }

    for (const width of [390, 1440] as const) {
      const height = width === 390 ? 844 : 900;
      await page.setViewportSize({ width, height });
      await page.goto('/dashboard?theme=light');
      await assertCleanPage(page, consoleErrors, pageErrors);
      await page.screenshot({
        path: path.join(PHASE_0B_SCREENSHOT_DIR, `dashboard-light-${width}.png`),
        fullPage: width >= 1024,
      });
    }

    // Key screens at 390px and 1440px
    const keyScreens = [
      { name: 'welcome', path: '/welcome?theme=dark' },
      { name: 'signup-otp', path: '/signup?theme=dark' },
      { name: 'group-detail', path: '/groups/g-goa?theme=dark' },
      { name: 'expense-detail', path: '/expenses/exp-villa?theme=dark' },
      { name: 'friends', path: '/friends?theme=dark' },
      { name: 'activity', path: '/activity?theme=dark' },
      { name: 'settings-light', path: '/settings?theme=light' },
    ];

    for (const item of keyScreens) {
      for (const width of [390, 1440] as const) {
        const height = width === 390 ? 844 : 900;
        await page.setViewportSize({ width, height });
        await page.goto(item.path);
        await assertCleanPage(page, consoleErrors, pageErrors);
        await page.screenshot({
          path: path.join(PHASE_0B_SCREENSHOT_DIR, `${item.name}-${width}.png`),
          fullPage: width >= 1024,
        });
      }
    }

    // Loading, Empty, and Error state screenshots at 1440px
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dashboard?theme=dark');
    await page.getByRole('button', { name: 'Loading' }).click();
    await expect(page.getByLabel('Loading screen content')).toBeVisible();
    await page.screenshot({
      path: path.join(PHASE_0B_SCREENSHOT_DIR, 'state-loading-1440.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: 'Empty' }).click();
    await expect(page.getByText('No expenses yet')).toBeVisible();
    await page.screenshot({
      path: path.join(PHASE_0B_SCREENSHOT_DIR, 'state-empty-1440.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: 'Error' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await page.screenshot({
      path: path.join(PHASE_0B_SCREENSHOT_DIR, 'state-error-1440.png'),
      fullPage: true,
    });
  });
});
