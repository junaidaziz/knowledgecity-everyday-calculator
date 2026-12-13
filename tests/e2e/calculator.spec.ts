import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function enter(page: Page, first: string, second: string, operation = 'add') {
  // Stable IDs avoid Firefox's accessible-name-query crash after axe injection.
  // Accessible names remain asserted independently in the keyboard test below.
  await page.locator('#first').fill(first);
  await page.locator('#second').fill(second);
  await page.locator('#operation').selectOption(operation);
  await page.getByRole('button', { name: 'Calculate' }).click();
}

test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('S-1: all operations, decimal arithmetic, repeated submit', async ({ page }) => {
  for (const [a, b, op, expected] of [
    ['2', '3', 'add', '5'], ['9', '12', 'subtract', '-3'], ['-4', '2.5', 'multiply', '-10'],
    ['7', '2', 'divide', '3.5'], ['0.1', '0.2', 'add', '0.3'], ['0', '5', 'multiply', '0'],
  ]) {
    await enter(page, a, b, op);
    await expect(page.locator('#result')).toHaveText(expected);
  }
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.locator('#result')).toHaveText('0');
  await expect(page.locator('#announcement')).toHaveText('0 × 5 equals 0.');
});

test('S-2: missing, malformed and malicious input; focus and no stale result', async ({ page }) => {
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.locator('#first-error')).toHaveText('Enter the first number.');
  await expect(page.locator('#second-error')).toHaveText('Enter the second number.');
  await expect(page.locator('#first')).toBeFocused();
  await enter(page, 'abc', '1.2.3');
  await expect(page.locator('#first-error')).toHaveText('Enter a valid decimal number.');
  await expect(page.locator('#second-error')).toHaveText('Enter a valid decimal number.');
  await expect(page.locator('#first')).toBeFocused();
  await expect(page.locator('#first')).toHaveValue('abc');
  await expect(page.locator('#second')).toHaveValue('1.2.3');
  await expect(page.locator('#result')).toBeHidden();
  for (const bad of ['abc', '1.2.3', '12abc', '1,000', '1e3', '-', '<img src=x onerror=alert(1)>']) {
    await enter(page, bad, '2');
    await expect(page.locator('#first-error')).toHaveText('Enter a valid decimal number.');
    await expect(page.locator('#result')).toBeHidden();
    await expect(page.locator('#first')).toHaveAttribute('aria-invalid', 'true');
  }
  await enter(page, '  -12.5  ', '2', 'multiply');
  await expect(page.locator('#result')).toHaveText('-25');
  await page.locator('#first').fill('bad');
  await expect(page.locator('#result')).toBeHidden();
  await expect(page.locator('#first-error')).toBeHidden();
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.locator('#result')).toBeHidden();
  await enter(page, '.5', '5.');
  await expect(page.locator('#result')).toHaveText('5.5');
});

test('S-3: division by zero and recovery', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const zero of ['0', '-0', '0.000']) {
    await enter(page, '10', zero, 'divide');
    await expect(page.locator('#second-error')).toHaveText('Cannot divide by zero. Enter a non-zero second number.');
    await expect(page.locator('#second')).toBeFocused();
    await expect(page.locator('#result')).toBeHidden();
  }
  await enter(page, '0', '0', 'divide');
  await expect(page.locator('#error-result')).toBeVisible();
  await enter(page, '10', '2', 'divide');
  await expect(page.locator('#result')).toHaveText('5');
  await expect(page.locator('#second-error')).toBeHidden();
  expect(errors).toEqual([]);
});

test('S-4: limits, small and large values, rounded output', async ({ page }) => {
  for (const [a, b, op, answer] of [
    ['999999999999', '1', 'add', '1e+12'], ['0.000000000001', '0.000000000001', 'multiply', '1e-24'],
    ['1', '3', 'divide', '0.333333333333'], ['2', '3', 'divide', '0.666666666667'],
    ['-999999999999', '1', 'subtract', '-1e+12'],
    ['999999999999.999999999999', '0', 'add', '1e+12'],
  ]) {
    await enter(page, a, b, op);
    await expect(page.locator('#result')).toHaveText(answer);
  }
  await expect(page.getByText(/Results are shown to 12 significant digits/)).toBeVisible();
  for (const bad of ['1000000000000', '0.0000000000001']) {
    await enter(page, bad, '1');
    await expect(page.locator('#first-error')).toHaveText('Use at most 12 digits before and 12 after the decimal point.');
  }
});

test('S-4: raw character limit at input and validation boundaries', async ({ page }) => {
  const first = page.locator('#first');
  const second = page.locator('#second');
  await expect(first).toHaveAttribute('maxlength', '64');
  await expect(second).toHaveAttribute('maxlength', '64');
  // Exactly 64 characters: spaces are trimmed only after the raw-length check.
  await enter(page, ' '.repeat(63) + '1', '2');
  await expect(page.locator('#result')).toHaveText('3');
  await first.focus();
  await first.press('End');
  await page.keyboard.type('9');
  await expect(first).toHaveValue(' '.repeat(63) + '1');
  // Simulate a programmatic client that bypasses the HTML maxlength control.
  for (const field of ['first', 'second']) {
    await page.locator(`#${field}`).evaluate((element) => {
      (element as HTMLInputElement).value = ' '.repeat(64) + '1';
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.locator('#first-error')).toHaveText('Use at most 64 characters.');
  await expect(page.locator('#second-error')).toHaveText('Use at most 64 characters.');
  await expect(page.locator('#result')).toBeHidden();
});

test('S-5: edits, operation changes, clear, and reload', async ({ page }) => {
  await enter(page, '2', '3');
  await page.locator('#second').fill('4');
  await expect(page.locator('#result')).toBeHidden();
  await page.locator('#second').press('Enter');
  await expect(page.locator('#result')).toHaveText('6');
  await page.locator('#operation').selectOption('subtract');
  await expect(page.locator('#result')).toBeHidden();
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(page.locator('#first')).toBeFocused();
  await expect(page.locator('#first')).toHaveValue('');
  await expect(page.locator('#second')).toHaveValue('');
  await expect(page.locator('#operation')).toHaveValue('add');
  await expect(page.locator('#empty-result')).toBeVisible();
  await enter(page, '10', '0', 'divide');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(page.locator('#error-result')).toBeHidden();
  await enter(page, '5', '5');
  await page.reload();
  await expect(page.locator('#first')).toHaveValue('');
  await expect(page.locator('#empty-result')).toBeVisible();
});

test('S-6: keyboard order, submission, and accessible announcements', async ({ page, browserName }) => {
  // macOS WebKit follows Safari's default: Option+Tab includes buttons.
  const nextControl = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await expect(page.locator('#first')).toHaveAccessibleName('First number');
  await expect(page.locator('#second')).toHaveAccessibleName('Second number');
  await expect(page.locator('#operation')).toHaveAccessibleName('Operation');
  await page.locator('#first').focus();
  await page.keyboard.type('12');
  await page.keyboard.press(nextControl);
  await expect(page.locator('#operation')).toBeFocused();
  await page.keyboard.press(nextControl);
  await expect(page.locator('#second')).toBeFocused();
  await page.keyboard.type('3');
  await page.keyboard.press('Enter');
  await expect(page.locator('#result')).toHaveText('15');
  await expect(page.locator('#announcement')).toHaveAttribute('aria-live', 'polite');
  await expect(page.locator('#announcement')).toHaveText('12 + 3 equals 15.');
  await page.keyboard.press(nextControl);
  await expect(page.getByRole('button', { name: 'Calculate' })).toBeFocused();
  await page.keyboard.press(nextControl);
  await expect(page.getByRole('button', { name: 'Clear' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('#first')).toBeFocused();
});

test('S-6: narrow layout and accessibility scan in empty, result, and error states', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const state of ['empty', 'result', 'error']) {
    if (state === 'result') await enter(page, '999999999999', '0.000000000001', 'divide');
    if (state === 'error') await enter(page, '1', '0', 'divide');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(scan.violations).toEqual([]);
  }
});

test('privacy: no operand requests or persistent storage during calculation', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await enter(page, '4321', '1234');
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, cookie: document.cookie }))).toEqual({ local: 0, session: 0, cookie: '' });
});

test('visual review: desktop, mobile, and narrow reflow', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.screenshot({ path: testInfo.outputPath('desktop.png'), fullPage: true });
  await enter(page, '24.5', '3', 'multiply');
  await page.screenshot({ path: testInfo.outputPath('desktop-result.png'), fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: testInfo.outputPath('mobile-result.png'), fullPage: true });
  // Half-width desktop reflow; this does not claim native browser zoom testing.
  await page.setViewportSize({ width: 640, height: 450 });
  await enter(page, '999999999999', '999999999999', 'multiply');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
