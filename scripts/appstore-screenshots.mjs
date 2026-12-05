// Generates the App Store screenshots (1320 x 2868, 6.9" iPhone) into appstore/screenshots/.
// Usage: python3 -m http.server 8765 &   then   node scripts/appstore-screenshots.mjs [baseURL]
// Each shot: the real app at 440x956 @3x (sample closet, light mode) wrapped in a marketing frame.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const { chromium } = playwright;

const BASE = process.argv[2] || process.env.BASE_URL || 'http://localhost:8765/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'appstore', 'screenshots');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fm-shots-'));
fs.mkdirSync(outDir, { recursive: true });

const W = 1320, H = 2868;

async function waitIdle(page, ms = 400) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => !document.querySelector('.confetti-layer') && !document.querySelector('.toast') && !document.getAnimations().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity), null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(ms);
}
async function settleToday(page) {
  await page.waitForFunction(() => !document.querySelector('.fm-piece.fm-land') && !document.querySelector('.t-shuffle:disabled') && !document.querySelector('.confetti-layer') && document.querySelector('.t-stamp.slam, .t-stamp.shown'), null, { timeout: 15000 });
  await waitIdle(page, 600);
}
async function dismissToasts(page) {
  await page.evaluate(() => document.querySelectorAll('.toast, .toast-host .toast').forEach((t) => t.remove()));
}

/** Draw a person (head, top, pants, shoes) on a plain wall; returns a PNG path. */
async function personPng(page, { top, pants, shoes }) {
  const b64 = await page.evaluate(async ({ top, pants, shoes }) => {
    const Wd = 360, Ht = 600, c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
    const g = c.getContext('2d');
    g.fillStyle = '#ece7dd'; g.fillRect(0, 0, Wd, Ht);
    const rect = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
    const cx = Wd / 2, tw = 62;
    rect(cx - tw, Ht * 0.47, cx - 5, Ht * 0.88, pants); rect(cx + 5, Ht * 0.47, cx + tw, Ht * 0.88, pants);
    rect(cx - tw - 10, Ht * 0.9, cx - 4, Ht * 0.97, shoes); rect(cx + 4, Ht * 0.9, cx + tw + 10, Ht * 0.97, shoes);
    rect(cx - tw - 28, Ht * 0.215, cx - tw, Ht * 0.4, top); rect(cx + tw, Ht * 0.215, cx + tw + 28, Ht * 0.4, top);
    rect(cx - tw - 28, Ht * 0.4, cx - tw - 6, Ht * 0.46, '#d9a07c'); rect(cx + tw + 6, Ht * 0.4, cx + tw + 28, Ht * 0.46, '#d9a07c');
    rect(cx - tw, Ht * 0.2, cx + tw, Ht * 0.48, top);
    rect(cx - 12, Ht * 0.17, cx + 12, Ht * 0.21, '#d9a07c');
    g.fillStyle = '#d9a07c'; g.beginPath(); g.ellipse(cx, Ht * 0.11, 30, 40, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a1d14'; g.beginPath(); g.ellipse(cx, Ht * 0.075, 31, 20, 0, 0, Math.PI * 2); g.fill();
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const x of buf) s += String.fromCharCode(x);
    return btoa(s);
  }, { top, pants, shoes });
  const f = path.join(tmp, `person-${Math.random().toString(36).slice(2)}.png`);
  fs.writeFileSync(f, Buffer.from(b64, 'base64'));
  return f;
}

async function newPage(browser) {
  const ctx = await browser.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: 'light', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.warn('[pageerror]', e.message));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForSelector('.onboard');
  await page.getByRole('button', { name: 'Try with a sample closet' }).click();
  await page.waitForSelector('.fm-piece[data-item]');
  // Store screenshots show the app as a user's own closet, so hide the "Sample closet" banner.
  await page.addStyleTag({ content: '.demo-banner { display: none !important; }' });
  await page.evaluate(() => document.fonts.ready);
  await settleToday(page);
  await page.evaluate(async () => { const d = await import('./src/ui/data.js'); await d.setSetting({ theme: 'light' }); });
  return { ctx, page };
}

const shot = async (page, name) => { await dismissToasts(page); await waitIdle(page, 300); const f = path.join(tmp, name + '.png'); await page.screenshot({ path: f }); return f; };

const shots = [];

const browser = await chromium.launch();
try {
  // ---------- 1. Today: board with a high score ----------
  {
    const { ctx, page } = await newPage(browser);
    let best = 0;
    for (let i = 0; i < 14 && best < 88; i++) {
      await page.locator('.t-shuffle').click();
      await settleToday(page);
      const s = Number(await page.locator('.t-meter').getAttribute('aria-valuenow'));
      if (s > best) best = s;
      if (s >= 88) break;
    }
    console.log('today score', best);
    shots.push({ n: '01-outfits-from-your-closet', cap: ['Outfits from', 'your real closet'], f: await shot(page, '01') });

    // ---------- 3. Swap sheet ----------
    await page.locator('.fm-piece[data-slot="shoes"]').dispatchEvent('click');
    await page.waitForSelector('.t-bar:not([hidden])');
    await page.locator('.t-bar [data-act="change"]').click();
    await page.waitForSelector('dialog.sheet .sw-row');
    await page.waitForTimeout(900);
    await page.evaluate(() => document.fonts.ready);
    shots.push({ n: '03-swap-one-piece', cap: ['Swap one piece.', 'See the score.'], f: await shot(page, '03') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    // ---------- 5. Outfit battle ----------
    await page.locator('.t-battle').click();
    await page.waitForSelector('.bt-card:not([disabled])');
    await page.waitForTimeout(900);
    await page.locator('.bt-card').first().click();
    await page.waitForSelector('[data-act="next"]');
    await waitIdle(page, 1200);
    shots.push({ n: '05-outfit-battle', cap: ['Learns', 'your taste'], f: await shot(page, '05') });
    await ctx.close();
  }

  // ---------- 2. Rate my fit with a roast ----------
  {
    const { ctx, page } = await newPage(browser);
    await page.evaluate(() => { location.hash = '#/check'; });
    await page.waitForSelector('.ck-start');
    const png = await personPng(page, { top: '#d13b3b', pants: '#1c1c1e', shoes: '#f5f5f2' });
    await page.locator('input[aria-label^="Choose an outfit photo"]').setInputFiles(png);
    await page.waitForSelector('.ck-stage .ck-handle', { timeout: 15000 });
    await page.locator('[data-act="read"]').click();
    await page.waitForSelector('.ck-band[data-slot="top"]', { timeout: 15000 });
    await page.locator('.ck-band[data-slot="top"] [data-act="extra"]').click();
    await page.locator('dialog.sheet [data-kind="graphic tee"]').click();
    await page.locator('[data-act="use-extra"]').click();
    await page.locator('.ck-band[data-slot="bottom"] [data-act="extra"]').click();
    await page.locator('dialog.sheet [data-kind="athletic shorts"]').click();
    await page.locator('[data-act="use-extra"]').click();
    await page.locator('.ck-continue').click();
    await page.waitForSelector('.ck-score .t-meter');
    await page.locator('.occ-chip[data-key="wedding"]').click();
    await page.waitForSelector('.ck-roast:not([hidden])', { timeout: 8000 });
    await page.waitForFunction(() => document.querySelector('.ck-score .t-num').textContent === document.querySelector('.ck-score .t-meter').getAttribute('aria-valuenow'), null, { timeout: 8000 });
    await waitIdle(page, 800);
    await page.evaluate(() => window.scrollTo(0, 0));
    console.log('roast:', (await page.locator('.ck-roast').textContent()).trim());
    shots.push({ n: '02-rate-my-fit', cap: ['Bad fit?', 'Get roasted.'], f: await shot(page, '02'), tall: true });
    await page.evaluate(() => { document.__roastScroll = true; });
    await ctx.close();
  }

  // ---------- 4. Closet with hamper ----------
  {
    const { ctx, page } = await newPage(browser);
    await page.evaluate(async () => {
      const d = await import('./src/ui/data.js');
      const by = (slot) => d.data.items.filter((i) => i.slot === slot);
      const picks = [...by('headwear'), ...by('hat'), ...by('layer').slice(0, 2), ...by('top').slice(0, 2)];
      for (const it of picks) await d.setClean(it.id, false).catch(() => {});
    });
    await page.evaluate(() => { location.hash = '#/closet'; });
    await page.waitForSelector('.laundry-bar');
    await page.waitForTimeout(900);
    console.log('hamper:', (await page.locator('.hamper-count').textContent()).trim());
    shots.push({ n: '04-laundry-and-hamper', cap: ['Knows what’s', 'in the wash'], f: await shot(page, '04') });
    await ctx.close();
  }

  // ---------- 6. Your colors / drape test ----------
  {
    const { ctx, page } = await newPage(browser);
    await page.evaluate(() => { location.hash = '#/profile'; });
    await page.waitForSelector('.drape-start');
    await page.locator('.drape-start').click();
    for (let i = 0; i < 6; i++) {
      await page.waitForSelector('.drape-opt');
      await page.waitForTimeout(500);
      await page.locator('.drape-opt').nth(i % 2).click();
      await page.waitForTimeout(700);
    }
    await page.waitForFunction(() => !document.querySelector('.drape-opt'), null, { timeout: 8000 });
    await waitIdle(page, 1200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    shots.push({ n: '06-colors-that-suit-you', cap: ['Colors that', 'suit you'], f: await shot(page, '06') });
    await ctx.close();
  }

  // ---------- frames ----------
  const fontsCss = '@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap");';
  const fp = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const s of shots) {
    const img = 'data:image/png;base64,' + fs.readFileSync(s.f).toString('base64');
    const html = `<!doctype html><meta charset="utf-8"><style>${fontsCss}
      *{box-sizing:border-box;margin:0}
      html,body{width:${W}px;height:${H}px;overflow:hidden;background:#f7efe2}
      body{position:relative;font-family:"Bricolage Grotesque",ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",system-ui,sans-serif;color:#17141f}
      .dots{position:absolute;inset:0;background-image:radial-gradient(#17141f14 3px,transparent 3.5px);background-size:48px 48px}
      .blob{position:absolute;right:-220px;top:-200px;width:700px;height:700px;border-radius:50%;background:#ffc933;opacity:.55}
      h1{position:absolute;left:96px;right:96px;top:150px;font-size:158px;line-height:1.0;font-weight:800;letter-spacing:-5px}
      h1 span{display:block}
      h1 span:last-child{color:#ff5a3c}
      .phone{position:absolute;left:${(W - 1000) / 2}px;top:600px;width:1000px;height:${Math.round(1000 * 956 / 440)}px;border-radius:84px;overflow:hidden;border:10px solid #17141f;box-shadow:24px 24px 0 #17141f;background:#f7f0e1}
      .phone img{width:100%;display:block}
    </style><div class="dots"></div><div class="blob"></div>
    <h1>${s.cap.map((l) => `<span>${l}</span>`).join('')}</h1>
    <div class="phone"><img src="${img}"></div>`;
    await fp.setContent(html, { waitUntil: 'load' });
    await fp.evaluate(() => document.fonts.ready);
    await fp.waitForTimeout(400);
    const raw = path.join(tmp, s.n + '-frame.png');
    await fp.screenshot({ path: raw });
    fs.copyFileSync(raw, path.join(tmp, s.n + '.final.png'));
  }
  await fp.close();
  // flatten to RGB (no alpha) via a canvas in the browser
  const fl = await browser.newPage();
  for (const s of shots) {
    const b64 = fs.readFileSync(path.join(tmp, s.n + '.final.png')).toString('base64');
    const out = await fl.evaluate(async (b64) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d', { alpha: false }); g.fillStyle = '#f7efe2'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0);
      return c.toDataURL('image/png').split(',')[1];
    }, b64);
    fs.writeFileSync(path.join(outDir, s.n + '.png'), Buffer.from(out, 'base64'));
    // canvas output is RGBA; App Store Connect wants no alpha, so flatten to RGB (needs python3 + Pillow)
    execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);bg=Image.new("RGB",im.size,(247,239,226));bg.paste(im,mask=im.getchannel("A") if "A" in im.getbands() else None);bg.save(sys.argv[1],optimize=True)', path.join(outDir, s.n + '.png')]);
    console.log('wrote', s.n + '.png');
  }
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
