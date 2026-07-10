import { chromium } from 'playwright';
const OUT = '/home/ahmadafif5321/ahmadafif-web/content-assets/posts/launching-lab-megu/lab-console.png';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto('https://lab.megu.my/#console', { waitUntil: 'networkidle', timeout: 60000 });
const section = page.locator('#console');
await section.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
// click a scenario chip to run a scripted analysis
const chip = page.getByRole('button', { name: /WhatsApp \+ Excel/i }).first();
await chip.click();
// wait for the typing animation + result to settle
await page.waitForTimeout(5000);
await section.scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await section.screenshot({ path: OUT });
await browser.close();
console.log('saved', OUT);
