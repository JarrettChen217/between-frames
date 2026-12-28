const { test, expect } = require('@playwright/test');

test('gallery follows browser language, keeps explicit choices and links back to the portfolio', async ({browser}) => {
  const page = await browser.newPage({locale:'zh-CN'});
  await page.goto('/gallery-test/');
  await expect(page.locator('h1')).toHaveText('水际');
  await expect(page.locator('.locator .lit')).toHaveAttribute('data-country','JPN');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.locator .lit')).toHaveAttribute('data-country','AUS');
  await page.locator('#language').click();
  await expect(page.locator('h1')).toHaveText('Waterline');
  await expect(page.locator('.where')).toContainText('Victoria');
  await page.locator('.print').click();
  await expect(page.locator('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('dialog img')).toHaveAttribute('src',/drift-1600/);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).not.toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.locator('.print img')).toHaveAttribute('src',/drift-1600/);
  await page.locator('.home').click();
  await expect(page).toHaveURL('http://127.0.0.1:4187/#overview');
  await page.close();
});

test('map, subjects and years all open the same collection of local photos', async ({page}) => {
  await page.goto('/gallery-test/#map');
  await expect(page.locator('.atlas svg a')).toHaveCount(4);
  await page.locator('.country[data-country="CHN"]').hover();
  await expect(page.locator('.atlas svg [data-country="CHN"]')).toHaveClass(/hot/);
  await page.locator('.atlas svg [data-country="CHN"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toHaveText('China');
  await page.locator('nav [href="#subjects"]').click();
  await page.locator('[href="#subjects/people"]').click();
  await expect(page.locator('.print img')).toHaveAttribute('src',/tram-stop/);
  await page.locator('nav [href="#subjects"]').click();
  await page.locator('[href="#subjects/trams"]').click();
  await page.locator('.strip button:has([src*="tram-stop"])').click();
  await expect(page.locator('.print img')).toHaveAttribute('src',/tram-stop/);
  await page.locator('nav [href="#years"]').click();
  await page.locator('[href="#years/2024"]').click();
  await expect(page.locator('.strip [src*="tram-stop"]')).toHaveCount(1);
});

test('gallery fits small screens in both languages and the inset responds to touch', async ({browser}) => {
  const page = await browser.newPage({viewport:{width:340,height:720},hasTouch:true});
  for (const hash of ['subjects/museums','subjects','years','map','map/USA','subjects/people']) {
    await page.goto('/gallery-test/#' + hash);
    await page.waitForSelector('h1');
    for (let i=0;i<2;i++) {
      await page.locator('#language').tap();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.locator('.locator').tap();
  await expect(page.locator('.locator')).toHaveAttribute('aria-expanded','true');
  await page.locator('.caption p').tap();
  await expect(page.locator('.locator')).toHaveAttribute('aria-expanded','false');
  await page.close();
});

test('country view can narrow to a region and preserve it on language changes', async ({page}) => {
  await page.goto('/gallery-test/#map/AUS');
  await page.locator('select').selectOption('victoria');
  await expect(page.locator('.where')).toContainText('Victoria');
  await page.keyboard.press('ArrowRight');
  await page.locator('#language').click();
  await expect(page.locator('select')).toHaveValue('victoria');
  await expect(page.locator('.where')).toContainText('维多利亚州');
  await page.locator('select').selectOption('nsw');
  await expect(page.locator('.where')).toContainText('新南威尔士州');
  await expect(page.locator('.strip button')).toHaveCount(2);
  await page.locator('select').selectOption('');
  await expect(page.locator('.strip button').nth(2)).toBeAttached();
});

test('project path serves every reviewed size and no source files', async ({page}) => {
  await page.goto('/gallery-test/');
  const count = await page.evaluate(async () => {
    const pictures = works.flatMap(p => [800, 1600].map(size => {
      const img = new Image();
      img.src = url(p,size);
      return img;
    }));
    await Promise.all(pictures.map(img => img.decode()));
    return pictures.length;
  });
  expect(count).toBe(require('../site/works.js').works.length * 2);
  for (const file of ['package.json', 'scripts/build.cjs', '.git/config', 'README.md']) {
    expect((await page.request.get('/gallery-test/' + file)).status()).toBe(404);
  }
});

test('the winter sequence keeps both Hokkaido photographs together in both languages', async ({page}) => {
  await page.goto('/gallery-test/#subjects/winter/beacon');
  await expect(page.locator('.caption p')).toContainText('lighthouse');
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/winter\/side-by-side$/);
  await page.locator('#language').click();
  await expect(page.locator('.caption p')).toContainText('雪路');
  await expect(page.locator('.where')).toContainText('北海道');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.caption p')).toContainText('灯塔');
});
