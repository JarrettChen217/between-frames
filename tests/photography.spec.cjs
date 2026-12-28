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
  await expect(page.locator('.pswp')).toBeVisible();
  await expect(page.locator('.proof-meta')).toContainText('Victoria');
  await expect(page.locator('.pswp')).toHaveAttribute('data-ready','true');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.full-files [download]')).toHaveAttribute('href',/drift-3200.jpg/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.pswp')).not.toBeVisible();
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
    let total = 0;
    for (const p of works) {
      const pictures = [800,1600,3200].map(size => {
        const img = new Image();
        img.src = url(p,size);
        return img;
      });
      await Promise.all(pictures.map(img => img.decode()));
      for (const img of pictures) {
        if (img.src.endsWith('.jpg') && Math.max(img.naturalWidth,img.naturalHeight) !== 3200) throw Error(img.src);
        total++;
      }
    }
    return total;
  });
  expect(count).toBe(require('../site/works.js').works.length * 3);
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

for (const mobile of [false,true]) {
  test('full-size downloads follow the photograph on '+(mobile?'mobile':'desktop'),async ({browser})=>{
    const page = await browser.newPage({locale:mobile?'zh-CN':'en-US',hasTouch:mobile,
      reducedMotion:'reduce',viewport:mobile?{width:340,height:720}:{width:1366,height:820}});
    const requested = [];
    page.on('request',r=>{if(r.url().endsWith('.jpg')) requested.push(r.url())});
    await page.goto('/gallery-test/#subjects/winter/beacon');
    expect(requested).toEqual([]);
    const trigger = page.locator('.full-photo');
    await (mobile ? trigger.tap() : trigger.click());
    const menu = page.locator('.full-files summary');
    await (mobile ? menu.tap() : menu.click());
    await expect(page.locator('.full-files span')).toContainText('3200 × 2134 px');
    const full = page.locator('.full-files a[target]');
    await expect(full).toHaveAttribute('href','images/beacon-3200.jpg');
    const down = page.locator('.full-files a[download]');
    const box = await down.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(page.viewportSize().width);
    const pending = page.waitForEvent('download');
    await down.click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe('Hao-beacon-3200.jpg');
    expect(require('node:fs').readFileSync(await file.path()).equals(
      require('node:fs').readFileSync('site/images/beacon-3200.jpg'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(down).toBeHidden();
    await page.keyboard.press('ArrowRight');
    await expect(down).toHaveAttribute('href','images/side-by-side-3200.jpg');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await page.close();
  });
}

test('one mouse click zooms at the pointer and the next restores the full image', async ({page}) => {
  await page.goto('/gallery-test/#subjects/winter/beacon');
  await page.locator('.print').click();
  const viewer = page.locator('.pswp[data-ready=true]');
  await expect(viewer).toBeVisible();
  const image = viewer.locator('img[src$="beacon-3200.jpg"]').first();
  await expect(image).toBeVisible();
  const box = await image.boundingBox();
  const point = {x:box.x + box.width * .42,y:box.y + box.height * .45};
  await page.mouse.click(point.x,point.y);
  await expect(viewer).toHaveClass(/pswp--zoomed-in/);
  await expect(image).toHaveCSS('cursor','zoom-out');
  await page.mouse.click(point.x,point.y);
  await expect(viewer).not.toHaveClass(/pswp--zoomed-in/);
  await expect(viewer).toHaveClass(/pswp--ui-visible/);
  await expect(image).toHaveCSS('cursor','zoom-in');
});

test('touch keeps single-tap controls and double-tap zoom even with a mouse attached', async ({browser}) => {
  const page = await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  await page.goto('/gallery-test/#subjects/winter/beacon');
  await page.locator('.print').tap();
  const viewer = page.locator('.pswp[data-ready=true]');
  await expect(viewer).toBeVisible();
  const tap = () => page.touchscreen.tap(195,380);
  await tap();
  await expect(viewer).not.toHaveClass(/pswp--ui-visible/);
  await expect(viewer).not.toHaveClass(/pswp--zoomed-in/);
  await tap();
  await expect(viewer).toHaveClass(/pswp--ui-visible/);
  await tap();
  await tap();
  await expect(viewer).toHaveClass(/pswp--zoomed-in/);
  await tap();
  await tap();
  await expect(viewer).not.toHaveClass(/pswp--zoomed-in/);
  await page.mouse.click(195,380);
  await expect(viewer).toHaveClass(/pswp--zoomed-in/);
  await page.mouse.click(195,380);
  await expect(viewer).not.toHaveClass(/pswp--zoomed-in/);
  await page.close();
});

test('the atlas and photo inset highlight both outlines in the China collection', async ({page}) => {
  await page.goto('/gallery-test/#map');
  const china = page.locator('.atlas svg a[data-country="CHN"]');
  const island = china.locator('[data-outline="TWN"]');
  const listLink = page.locator('.country[data-country="CHN"]');
  await expect(page.locator('.atlas [data-outline="TWN"]')).toHaveCount(1);
  await expect(china.locator('path')).toHaveCount(2);
  await listLink.hover();
  await expect(china).toHaveClass(/hot/);
  await expect(island).toHaveCSS('fill', 'rgb(11, 73, 88)');
  await page.mouse.move(0,0);
  await expect(china).not.toHaveClass(/hot/);
  await island.hover();
  await expect(listLink).toHaveClass(/hot/);
  await island.click();
  await expect(page).toHaveURL(/#map\/CHN$/);

  const inset = page.locator('.locator');
  const active = inset.locator('g.lit');
  await expect(active.locator('[data-outline="CHN"]')).toHaveCount(1);
  await expect(active.locator('[data-outline="TWN"]')).toHaveCount(1);
  const width = await inset.locator('svg').evaluate(svg => svg.getBoundingClientRect().width);
  await inset.hover();
  await expect.poll(() => inset.locator('svg').evaluate(svg => svg.getBoundingClientRect().width)).toBeGreaterThan(width);

  await page.goto('/gallery-test/#subjects/water/islet');
  await expect(page.locator('.print img')).toHaveAttribute('src',/islet-/);
  await page.keyboard.press('ArrowLeft');
  await expect(active).toHaveAttribute('data-country','JPN');
  await expect(active.locator('[data-outline="TWN"]')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  await expect(active.locator('[data-outline="TWN"]')).toHaveCount(1);
});
