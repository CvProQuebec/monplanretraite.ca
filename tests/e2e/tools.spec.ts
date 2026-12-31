import { expect, test } from "@playwright/test";

test("tools catalogue displays gated cards and links to pricing", async ({ page }) => {
  await page.goto("/outils");
  await expect(page.getByRole("heading", {
    level: 1, name: /Trouvez le bon calculateur retraite|Quel calcul vous aiderait/i
  })).toBeVisible();
  await expect(page.getByRole("region").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /Assistant financier/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ouvrir cet outil/i }).first()).toBeVisible();
  const plans = page.getByRole("link", { name: /Voir le forfait requis pour/i }).first();
  await expect(plans).toBeVisible();
  await expect(plans).toHaveAttribute("href", "/tarifs");
  await plans.click();
  await expect(page.getByRole("heading", { name: /Les forfaits MonPlanRetraite/i })).toBeVisible();
});
