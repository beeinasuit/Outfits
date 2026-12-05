// E2E for the native (Capacitor) bridge using a fake window.Capacitor. No iOS needed.
// Usage: node tests/e2e/native.mjs [baseURL]   (serve the repo first: python3 -m http.server 8765)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const { chromium } = playwright;
const BASE = process.argv[2] || process.env.BASE_URL || 'http://localhost:8765/';

const results = [];
const check = (name, ok, extra = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); };
const errors = [];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
await ctx.addInitScript(() => {
  const calls = [];
  const rec = (plugin, method, ret) => (arg) => { calls.push({ plugin, method, arg, at: Date.now(), ready: document.documentElement.dataset.ready === '1' }); return Promise.resolve(ret); };
  window.__nativeCalls = calls;
  window.__vibrations = [];
  navigator.vibrate = (p) => { window.__vibrations.push(p); return true; };
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => 'ios',
    Plugins: {
      Haptics: { impact: rec('Haptics', 'impact'), notification: rec('Haptics', 'notification'), vibrate: rec('Haptics', 'vibrate') },
      Share: { share: rec('Share', 'share', { activityType: 'x' }) },
      Filesystem: { writeFile: rec('Filesystem', 'writeFile', { uri: 'file:///cache/fit-machine-backup.json' }) },
      StatusBar: { setStyle: rec('StatusBar', 'setStyle') },
      SplashScreen: { hide: rec('SplashScreen', 'hide') },
    },
  };
});
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') { const t = m.text(); if (!/fonts\.(googleapis|gstatic)|ERR_(INTERNET|NAME|CONNECTION|FAILED|ABORTED)|net::/.test(t)) errors.push(`[console] ${t}`); } });
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
let downloads = 0;
page.on('download', () => { downloads++; });

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForSelector('.onboard');
await page.getByRole('button', { name: 'Try with a sample closet' }).click();
await page.waitForFunction(() => document.querySelectorAll('.onboard').length === 0);
await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
await page.waitForTimeout(500);
const calls = () => page.evaluate(() => window.__nativeCalls.map((c) => ({ ...c })));

// Splash
let c = await calls();
const hides = c.filter((x) => x.plugin === 'SplashScreen' && x.method === 'hide');
check('splash hide called exactly once', hides.length === 1, `(${hides.length})`);
check('splash hidden only after app is ready', hides[0]?.ready === true);
check('status bar style set on boot', c.some((x) => x.plugin === 'StatusBar' && x.method === 'setStyle'));

// Haptics
await page.evaluate(async () => { const fx = await import('./src/ui/fx.js'); fx.prefs.haptics = true; fx.buzz(10); fx.buzz(30); fx.buzz([20, 30, 20]); });
c = await calls();
const hap = c.filter((x) => x.plugin === 'Haptics');
check('haptics go through the plugin', hap.length >= 3, `(${hap.map((h) => h.method + ':' + JSON.stringify(h.arg)).join(' ')})`);
check('navigator.vibrate not used natively', (await page.evaluate(() => window.__vibrations.length)) === 0);
await page.evaluate(async () => { const fx = await import('./src/ui/fx.js'); fx.prefs.haptics = false; });
const before = (await calls()).filter((x) => x.plugin === 'Haptics').length;
await page.evaluate(async () => { (await import('./src/ui/fx.js')).buzz(10); });
check('haptics respects the setting', (await calls()).filter((x) => x.plugin === 'Haptics').length === before);

// Backup export
await page.evaluate(() => { location.hash = '#/settings'; });
await page.waitForTimeout(700);
await page.getByRole('button', { name: /Download backup/ }).click();
await page.waitForFunction(() => window.__nativeCalls.some((x) => x.plugin === 'Share'), null, { timeout: 8000 }).catch(() => {});
c = await calls();
const w = c.find((x) => x.plugin === 'Filesystem' && x.method === 'writeFile');
const s = c.find((x) => x.plugin === 'Share' && x.method === 'share');
check('backup writes a file via Filesystem', !!w && w.arg.directory === 'CACHE' && /^fit-machine-backup-.*\.json$/.test(w.arg.path), w ? w.arg.path : '');
check('backup JSON is valid', (() => { try { return JSON.parse(w.arg.data).app === 'fit-machine'; } catch { return false; } })());
check('backup opens the share sheet with the file', !!s && s.arg.url === 'file:///cache/fit-machine-backup.json');
check('no browser download happened', downloads === 0);

// Theme -> status bar
await page.evaluate(async () => { const d = await import('./src/ui/data.js'); await d.setSetting({ theme: 'dark' }); });
c = await calls();
check('dark theme sets DARK status bar', c.some((x) => x.plugin === 'StatusBar' && x.arg?.style === 'DARK'));

check('no console errors', errors.length === 0, errors.join(' | '));
await browser.close();
const failed = results.filter((r) => !r).length;
console.log(failed ? `\n${failed} FAILED` : `\nAll ${results.length} passed`);
process.exit(failed ? 1 : 0);
