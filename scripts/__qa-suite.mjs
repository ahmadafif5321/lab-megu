import { chromium } from 'playwright';

const BASE = 'http://localhost:3111';
const results = [];
const ok = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

async function smoothScrollTo(page, y) {
  await page.evaluate(async (t) => {
    const start = window.scrollY;
    const steps = 14;
    for (let i = 1; i <= steps; i++) {
      window.scrollTo(0, start + ((t - start) * i) / steps);
      await new Promise((r) => setTimeout(r, 40));
    }
  }, y);
}

const browser = await chromium.launch();

// ---------- DESKTOP ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3500);

  // 1. Video paused + scrubs with scroll
  const v0 = await page.evaluate(() => {
    const v = document.querySelector('video');
    return v ? { paused: v.paused, t: v.currentTime, dur: v.duration } : null;
  });
  await smoothScrollTo(page, 900);
  await page.waitForTimeout(1500);
  const v1 = await page.evaluate(() => {
    const v = document.querySelector('video');
    return v ? { paused: v.paused, t: v.currentTime } : null;
  });
  ok('desktop: video stays paused', !!v0 && v0.paused && v1.paused, JSON.stringify({ v0, v1 }));
  ok('desktop: video scrubs on scroll', !!v0 && v1.t > v0.t + 0.05, `t ${v0?.t?.toFixed(2)} -> ${v1?.t?.toFixed(2)}`);

  // 2. Hero chars fall away
  const charTop = await page.evaluate(() => {
    const c = document.querySelector('.char');
    return c ? Number(getComputedStyle(c).opacity) : null;
  });
  ok('desktop: chars faded mid-hero', charTop !== null && charTop < 0.5, `opacity=${charTop}`);
  await smoothScrollTo(page, 0);
  await page.waitForTimeout(1200);
  const charBack = await page.evaluate(() => Number(getComputedStyle(document.querySelector('.char')).opacity));
  ok('desktop: chars restored at top', charBack > 0.9, `opacity=${charBack}`);

  // 3. Skip link
  await page.keyboard.press('Tab');
  const skipFocused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  ok('desktop: skip link is first tab stop', skipFocused === 'Skip to content', String(skipFocused));

  // 4. Nav click scrolls + active state
  await page.click('nav[aria-label="Primary"] a[href="#services"]');
  await page.waitForTimeout(1800);
  const svcTop = await page.evaluate(() => document.getElementById('services').getBoundingClientRect().top);
  ok('desktop: nav SERVICES scrolls to section', Math.abs(svcTop) < 120, `top=${Math.round(svcTop)}`);
  const activeSvc = await page.evaluate(() =>
    document.querySelector('nav[aria-label="Primary"] a[aria-current="true"]')?.getAttribute('href'));
  ok('desktop: active nav state updates', activeSvc === '#services', String(activeSvc));

  // 5. Lab console auto-run + interaction
  await page.click('nav[aria-label="Primary"] a[href="#work"]').catch(() => {});
  await smoothScrollTo(page, await page.evaluate(() => document.getElementById('console').offsetTop - 100));
  await page.waitForTimeout(4500);
  const autoRan = await page.evaluate(() => document.querySelector('#console')?.textContent?.includes('DETECTED PROBLEM'));
  ok('desktop: console auto-runs first scenario', !!autoRan);
  const chips = page.locator('#console button', { hasText: 'Reviews but no insight' });
  await chips.first().click();
  await page.waitForTimeout(3500);
  const chipRan = await page.evaluate(() => document.querySelector('#console')?.textContent?.includes('analyzing: "Reviews but no insight"'));
  ok('desktop: console chip switches scenario', !!chipRan);

  // 6. Console -> contact prefill
  await page.click('#console button:has-text("Send this problem to Lab Megu")');
  await page.waitForTimeout(2000);
  const prefill = await page.evaluate(() => document.getElementById('problem')?.value || '');
  ok('desktop: console prefills contact form', prefill.length > 10, prefill.slice(0, 60));

  // 7. Contact form validation — invalid submit
  await page.fill('#problem', '');
  await page.fill('#name', 'A');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(800);
  const errCount = await page.evaluate(() => document.querySelectorAll('form p.text-xs').length);
  ok('desktop: form shows field errors on invalid submit', errCount >= 2, `${errCount} errors`);

  // 8. Contact form valid submit (waits past anti-bot fill time)
  await page.fill('#name', 'QA Tester');
  await page.fill('#email', 'qa@example.com');
  await page.fill('#problem', 'Weekly report takes four hours of manual copying between spreadsheets.');
  await page.waitForTimeout(3600);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2500);
  const success = await page.evaluate(() => document.body.textContent.includes('Problem received'));
  ok('desktop: valid form submit succeeds', success);

  // 9. No horizontal overflow
  const overX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('desktop: no horizontal overflow', overX <= 0, `excess=${overX}px`);

  ok('desktop: no console/page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close();
}

// ---------- MOBILE ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  const desktopNavHidden = await page.evaluate(() =>
    getComputedStyle(document.querySelector('nav[aria-label="Primary"]')).display === 'none');
  ok('mobile: desktop nav hidden', desktopNavHidden);

  // Hamburger menu open/close cycle
  await page.click('button[aria-controls="mobile-menu"]');
  await page.waitForTimeout(400);
  const menuOpen = await page.evaluate(() => !document.getElementById('mobile-menu').hidden);
  ok('mobile: hamburger opens menu', menuOpen);
  const itemHeights = await page.evaluate(() =>
    [...document.querySelectorAll('#mobile-menu a')].map((a) => a.getBoundingClientRect().height));
  ok('mobile: menu items >= 44px tap target', itemHeights.every((h) => h >= 43.5), itemHeights.join(','));

  await page.click('#mobile-menu a[href="#work"]');
  await page.waitForTimeout(2200);
  const menuClosed = await page.evaluate(() => document.getElementById('mobile-menu').hidden);
  const workTop = await page.evaluate(() => Math.abs(document.getElementById('work').getBoundingClientRect().top));
  ok('mobile: menu item scrolls and closes menu', menuClosed && workTop < 120, `top=${Math.round(workTop)}`);

  // Escape closes
  await page.click('button[aria-controls="mobile-menu"]');
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const escClosed = await page.evaluate(() => document.getElementById('mobile-menu').hidden);
  ok('mobile: Escape closes menu', escClosed);

  const overX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('mobile: no horizontal overflow', overX <= 0, `excess=${overX}px`);
  ok('mobile: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close();
}

// ---------- TABLET ----------
{
  const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  const overX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('tablet: no horizontal overflow', overX <= 0, `excess=${overX}px`);
  await ctx.close();
}

// ---------- REDUCED MOTION ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3500);

  const t0 = await page.evaluate(() => document.querySelector('video')?.currentTime ?? null);
  await smoothScrollTo(page, 900);
  await page.waitForTimeout(1200);
  const t1 = await page.evaluate(() => document.querySelector('video')?.currentTime ?? null);
  ok('reduced: video does not scrub', t0 !== null && Math.abs(t1 - t0) < 0.01, `t ${t0} -> ${t1}`);

  const charOpacity = await page.evaluate(() => Number(getComputedStyle(document.querySelector('.char')).opacity));
  ok('reduced: hero text stays visible', charOpacity > 0.9, `opacity=${charOpacity}`);

  const marquee = await page.evaluate(() => {
    const track = document.querySelector('.marquee-track');
    const s = getComputedStyle(track);
    return { name: s.animationName, play: s.animationPlayState };
  });
  ok('reduced: marquee animation disabled', marquee.name === 'none', JSON.stringify(marquee));

  await smoothScrollTo(page, await page.evaluate(() => document.getElementById('console').offsetTop - 100));
  await page.waitForTimeout(1500);
  const instant = await page.evaluate(() => document.querySelector('#console')?.textContent?.includes('DETECTED PROBLEM'));
  ok('reduced: console output appears instantly', !!instant);
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n=== ${results.length - failed.length}/${results.length} passed ===`);
if (failed.length) process.exit(1);
