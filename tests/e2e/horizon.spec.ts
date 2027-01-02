import { test, expect } from '@playwright/test';

for (const en of [false, true]) {
  test('Horizon ' + (en ? 'EN' : 'FR') + ' — tools, budget, magazine', async ({page}) => {
    await page.goto(en ? '/tools' : '/outils');
    const cards = page.locator('.j-grid article');
    await expect(cards).toHaveCount(33);
    await page.locator('.j-controls input[type=checkbox]').check();
    await expect(cards).toHaveCount(12);
    await page.locator('.j-questions button').first().click();
    const budget = page.getByRole('link', {name: en ? /Open my budget/ : /Ouvrir mon budget/});
    const path = en ? '/expense-planning' : '/planification-depenses';
    await expect(budget).toHaveAttribute('href', path);
    await expect(page.locator('#tool-expense-planning a')).toHaveAttribute('href', path);
    await budget.click();
    await expect(page.getByRole('heading', {level: 1})).toHaveText(en ? 'My live budget' : 'Mon budget en direct');
    const balance = page.locator('.j-total output');
    await expect(balance).toContainText('750');
    await page.locator('.j-budget input').first().fill('3250,50');
    await expect(balance).toHaveText(/[-−].*199[.,]50/);
    await page.locator('.j-budget aside a').click();
    await expect(page.locator('.j-prose')).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    await page.locator('.j-cover a').first().click();
    await page.locator('.j-controls input').fill('budget');
    await expect(page.locator('.j-story').first()).toBeVisible();
    await page.locator('.j-cover .j-go').click();
    await page.locator('.j-body .j-go').click();
    await expect(balance).toContainText('750');
  });
}

test('Free assistant opens the selected savings tool', async ({page}) => {
  await page.goto('/financial-assistant');
  await page.getByRole('button', {name: 'Start saving'}).click();
  await page.getByRole('link', {name: /Set my savings goal/}).click();
  await expect(page).toHaveURL(/\/free\/goal\/?$/);
  await expect(page.locator('main input').first()).toBeVisible();
});
