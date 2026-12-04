import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('LT and EN localize the complete interface without resetting a running cycle', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#start')).toBeEnabled();
  await expect(page.locator('#phase')).toHaveText('Paruošta');
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#start')).toHaveText('Start mixing');
  await expect(page.locator('#product option[value="pmma"]')).toHaveText('Generic PMMA');
  await expect(page.locator('footer summary')).toHaveText('Sources and methodology');
  await expect(page.locator('.source-content')).toContainText('not a validated medical device');
  await page.locator('#product').selectOption('refobacin');
  await page.locator('#temp').selectOption('21');
  await page.locator('#method').selectOption('manual');
  await expect(page.locator('#method option:checked')).toHaveText('Manual · unchilled');
  await page.locator('#language').click();
  await expect(page.locator('#temp')).toHaveValue('21');
  await expect(page.locator('#method')).toHaveValue('manual');
  await expect(page.locator('#method option:checked')).toHaveText('Rankinis · nešaldytas');
  await page.locator('#language').click();
  await page.reload();
  await expect(page.locator('#start')).toHaveText('Start mixing');
  await expect(page.locator('#start')).toBeEnabled();
  await page.locator('#start').click();
  await expect(page.locator('body')).toHaveAttribute('data-running', 'true');
  await expect(page.locator('#phase')).toHaveText('Mixing');
  await expect(page.locator('#timeline-labels')).toContainText('Mixing reference');
  await page.waitForTimeout(1200);
  await expect(page.locator('#elapsed')).not.toHaveText('00:00');
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('cement-timer-pro-v2')));
  await page.locator('#language').click();
  await expect(page.locator('#phase')).toHaveText('Maišymas');
  await expect(page.locator('#elapsed')).not.toHaveText('00:00');
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('cement-timer-pro-v2')));
  expect(after.id).toBe(before.id);
  expect(after.config).toEqual(before.config);
  await page.locator('#language').click();
  await page.locator('#abandon').click();
  await expect(page.locator('#confirm-title')).toHaveText('Cancel this cycle?');
  await expect(page.locator('#confirm-no')).toHaveText('Cancel');
  await page.locator('#confirm-no').click();
  await expect(page.locator('body')).toHaveAttribute('data-running', 'true');
});

test('direct English link preserves Lithuanian switch and only three selectable profiles', async ({ page }) => {
  await page.goto('/?lang=en');
  await expect(page.locator('#start')).toBeEnabled();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#product option')).toHaveCount(3);
  await expect(page.locator('#product option[value="palacos-r"], #product option[value="bonos-genta"]')).toHaveCount(0);
  await expect(page.locator('.source-content')).not.toContainText(/PALACOS R|BonOs/i);
  for (const id of ['refobacin', 'hi-fatigue']) {
    await page.locator('#product').selectOption(id);
    await expect(page.locator('#method option:checked')).toHaveText('Vacuum · unchilled');
  }
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'lt');
  await expect(page.locator('#start')).toHaveText('Pradėti maišymą');
  await expect(page.locator('#product option')).toHaveCount(3);
  await expect(page.locator('#product option[value="palacos-r"], #product option[value="bonos-genta"]')).toHaveCount(0);
  await expect(page.locator('.source-content')).not.toContainText(/PALACOS R|BonOs/i);
});

 test('English setup and active screen pass accessibility audit', async ({ page }) => {
  await page.goto('/?lang=en');
  await expect(page.locator('#start')).toBeEnabled();
  const audit = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect((await audit()).violations).toEqual([]);
  await page.locator('#start').click();
  await expect(page.locator('body')).toHaveAttribute('data-running', 'true');
  expect((await audit()).violations).toEqual([]);
});
