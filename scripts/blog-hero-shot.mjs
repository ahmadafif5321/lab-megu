import { chromium } from 'playwright';
const OUT = '/home/ahmadafif5321/ahmadafif-web/content-assets/posts/launching-lab-megu/hero.png';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto('https://lab.megu.my', { waitUntil: 'networkidle', timeout: 60000 });
// nudge interaction so any on-interaction mounts fire, then let the scene settle
await page.mouse.move(640, 400);
await page.mouse.move(700, 420);
await page.waitForTimeout(4500);
await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: 1280, height: 800 } });
await browser.close();
console.log('saved', OUT);
