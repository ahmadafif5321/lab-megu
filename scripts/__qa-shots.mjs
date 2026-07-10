import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const OUT_DIR = '/tmp/claude-1000/-home-ahmadafif5321-Lab-megu/fca27c55-d38e-43c1-ad8b-9b978c139089/scratchpad/shots';
mkdirSync(OUT_DIR, { recursive: true });

const BASE = 'http://localhost:3111';

async function shootViewport(browser, name, viewport, isMobile) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 1.5,
    isMobile,
    hasTouch: isMobile,
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.mouse.move(viewport.width / 2, viewport.height / 2).catch(() => {});
  await page.waitForTimeout(3500); // let video load / overlay fade

  const heroH = await page.evaluate(() => document.getElementById('home').offsetHeight);
  const docH = await page.evaluate(() => document.body.scrollHeight);
  const vh = viewport.height;

  const stops = [
    ['0-hero-top', 0],
    ['1-hero-mid', Math.round((heroH - vh) * 0.45)],
    ['2-hero-panel', heroH - vh],
    ['3-services', null, '#services'],
    ['4-console', null, '#console'],
    ['5-work', null, '#work'],
    ['6-process', null, '#process'],
    ['7-contact', null, '#contact'],
    ['8-footer', docH - vh],
  ];

  for (const [label, y, sel] of stops) {
    const target = sel
      ? await page.evaluate((s) => document.querySelector(s).offsetTop - 60, sel)
      : y;
    // scroll in steps so scrub animations progress naturally
    await page.evaluate(async (t) => {
      const start = window.scrollY;
      const steps = 12;
      for (let i = 1; i <= steps; i++) {
        window.scrollTo(0, start + ((t - start) * i) / steps);
        await new Promise((r) => setTimeout(r, 40));
      }
    }, target);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT_DIR}/${name}-${label}.png` });
    console.log(`${name}-${label} @ ${target}`);
  }
  await ctx.close();
}

const browser = await chromium.launch();
await shootViewport(browser, 'desktop', { width: 1440, height: 900 }, false);
await shootViewport(browser, 'mobile', { width: 390, height: 844 }, true);
await browser.close();
console.log('done');
