import { test, expect } from '@playwright/test';

test.skip(Boolean(process.env.CI), 'CI serves the production build without local preview routes.');

for (const lang of ['FR', 'EN']) {
  test('Kit ' + lang + ' · two holders, delivery change and review', async ({ page }) => {
    await page.setViewportSize({ width: lang === 'FR' ? 1280 : 375, height: 900 });
    await page.goto(lang === 'FR' ? '/trousse/commande' : '/kit/order');
    const form = page.locator('.kit-order');
    await expect(form).toHaveAttribute('lang', lang === 'FR' ? 'fr-CA' : 'en-CA');
    const next = () => form.locator('.ko-next').click();
    await form.locator('[value=Couple]').check();
    await next();
    await next();
    await expect(form.locator('.ko-error')).toHaveCount(3);
    for (const [i, first] of ['Zoé', 'Luc', 'Alex'].entries()) {
      if (i === 1) await form.locator('[name=delivery]').last().check();
      await form.locator('#kit-' + (i - 1) + 'first').fill(first);
      await form.locator('#kit-' + (i - 1) + 'last').fill('Exemple');
      await form.locator('#kit-' + (i - 1) + 'email').fill('test' + i + '@example.invalid');
      if (!i) await next();
    }
    await form.locator('select').first().selectOption('FR');
    await form.locator('select').last().selectOption('EN');
    await form.locator('[name=delivery]').first().check();
    await next();
    await expect(form).not.toContainText('test1@');
    await expect(form).toContainText('Alex Exemple');
    await expect(form.locator('fieldset').last()).toContainText('English');
    await form.locator('#verified').press('Space');
    await form.locator('.ko-next').press('Enter');
    await expect(form).not.toContainText('test0@');
    await expect(form.locator('h1')).toHaveText(lang === 'FR' ? 'Simulation terminée' : 'Preview complete');
  });
}

