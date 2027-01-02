import {test,expect} from '@playwright/test';
for(const en of [false,true]) {
  test('L bilingual plans and library '+en, async({page})=>{
    await page.setViewportSize({width:en?375:1366,height:860});
    await page.goto(en?'/en/pricing':'/tarifs');
    const cards=page.locator('.shelf9 article');
    await expect(cards).toHaveCount(4);
    for(const [i,price] of [0,75,149,299].entries()){
      const card=cards.nth(i);
      await expect(card.locator('strong')).toContainText(String(price));
      await expect(card.locator('b')).toContainText(String([12,19,27,33][i]));
      await card.locator('summary').first().click();
      if(i) await card.locator('summary').last().click();
    }
    await expect(page.locator('.shelf9 li')).toHaveCount(33);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
    await page.locator('.offer9 a[href$="/mission"]').click();
    await expect(page.locator('.offer9')).toContainText('Gérald Doré');
    await page.locator('.offer9 .start9').click();
    await expect(page.locator('.offer9 input')).toHaveCount(18);
    await page.locator('.offer9 input').first().check();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
    await page.locator('.shelf9 a').first().click();
    await expect(page).toHaveURL(en?/expense-planning/:/planification-depenses/);
  });
}
