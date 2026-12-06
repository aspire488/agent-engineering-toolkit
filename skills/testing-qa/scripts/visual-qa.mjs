#!/usr/bin/env node
// Visual QA: screenshots at 3 widths, horizontal-overflow report, optional axe scan.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const HELP = `Usage: node visual-qa.mjs <url> [--out <dir>] [--no-axe]

Screenshots <url> at 375, 768 and 1440 px wide (full page) into <dir>
(default ./qa-shots), reports horizontal overflow per width, and runs axe
if @axe-core/playwright is installed.

Requires: npm i -D playwright && npx playwright install chromium
Optional: npm i -D @axe-core/playwright
Exit codes: 0 ok, 1 findings (overflow/axe violations), 2 setup/usage error.`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const oi = args.indexOf('--out');
const out = oi >= 0 ? args[oi + 1] : 'qa-shots';
const url = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--out');
if (!url) { console.error(HELP); process.exit(2); }

let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  console.error('playwright is not installed. Install with:\n  npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}
let AxeBuilder = null;
if (!args.includes('--no-axe')) {
  try { AxeBuilder = (await import('@axe-core/playwright')).default; }
  catch { console.log('note: @axe-core/playwright not installed; skipping axe (npm i -D @axe-core/playwright)'); }
}

mkdirSync(out, { recursive: true });
let findings = 0;
let browser;
try {
  browser = await chromium.launch();
} catch (e) {
  console.error(`Could not launch Chromium: ${e.message.split('\n')[0]}\nRun: npx playwright install chromium`);
  process.exit(2);
}
try {
  for (const width of [375, 768, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    const file = join(out, `shot-${width}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const over = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const bad = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > w + 1)
        .slice(0, 5)
        .map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''));
      return { scroll: document.documentElement.scrollWidth, w, bad };
    });
    const overflow = over.scroll > over.w;
    if (overflow) findings++;
    console.log(`${width}px: ${file} | overflow: ${overflow ? `YES (scrollWidth ${over.scroll} > ${over.w}; e.g. ${over.bad.join(', ') || 'n/a'})` : 'no'} | console errors: ${errors.length}`);
    errors.slice(0, 3).forEach((e) => console.log(`  console: ${e}`));
    if (AxeBuilder && width === 1440) {
      const { violations } = await new AxeBuilder({ page }).analyze();
      findings += violations.length;
      console.log(`axe: ${violations.length} violation(s)`);
      violations.forEach((v) => console.log(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`));
      console.log('axe finds only a subset of issues; a clean run is not WCAG compliance.');
    }
    await ctx.close();
  }
} catch (e) {
  console.error(`Failed: ${e.message.split('\n')[0]}`);
  await browser.close();
  process.exit(2);
}
await browser.close();
process.exit(findings ? 1 : 0);
