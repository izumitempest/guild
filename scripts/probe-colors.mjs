import { chromium } from '@playwright/test';

const slug = process.argv[2] ?? 'loam';
const scheme = process.argv[3] ?? 'light';

const browser = await chromium.launch();
const page = await browser.newPage({ colorScheme: scheme });
await page.goto(`http://127.0.0.1:4173/projects/${slug}/`);
await page.waitForTimeout(500);

const samples = await page.evaluate(() => {
  const surface = (s) => {
    const el = document.querySelector(s);
    return el ? getComputedStyle(el).backgroundColor : null;
  };
  const bg = getComputedStyle(document.body).backgroundColor;
  const out = { bg };
  const add = (key, selector, background) => {
    const el = document.querySelector(selector);
    if (!el) return;
    out[key] = [getComputedStyle(el).color, background ?? getComputedStyle(el).backgroundColor];
  };
  add('lede', '.lede', bg);
  add('timelineKind', '.timeline__kind', bg);
  add('link', '.text-link', bg);
  add('glanceTerm', '.glance__term', surface('.glance'));
  add('asideFoot', '.aside-card__foot', surface('.aside-card'));
  add('chip', '.chip');
  add('spotWindow', '.spot-table__window');
  add('monoDim', '.mono.dim', surface('.aside-card'));
  add('apiCell', '.api-table tr td:first-child', bg);
  add('codeComment', '.codeblock .c-cm', surface('.codeblock'));
  add('codeKeyword', '.codeblock .c-kw', surface('.codeblock'));
  return out;
});

console.log(JSON.stringify(samples, null, 1));
await browser.close();
process.exit(0);
