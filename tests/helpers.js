export const PAGES = [
  '/',
  '/projects/ferroline/',
  '/projects/mossbank/',
  '/projects/tideglass/',
  '/projects/loam/',
  '/projects/persimmon/',
];

export const PROJECT_PAGES = PAGES.filter((p) => p !== '/');

/** slug → human-readable project name, for per-page expectations. */
export const PROJECTS = {
  ferroline: { name: 'Ferroline', og: 'Ferroline — stacked diff review in the terminal' },
  mossbank: { name: 'Mossbank', og: 'Mossbank — self-hosted web analytics' },
  tideglass: { name: 'Tideglass', og: 'Tideglass — tide and swell for sea kayakers' },
  loam: { name: 'Loam', og: 'Loam — structured concurrency for Go' },
  persimmon: { name: 'Persimmon', og: 'Persimmon — a quiet puzzle game about a night train' },
};

export const VIEWPORTS = {
  mobile: { width: 375, height: 812 },
  tablet: { width: 820, height: 1180 },
  desktop: { width: 1440, height: 900 },
};

/**
 * Fails a test when a page logs console errors or emits pageerror events.
 * Attach once per test when catching render regressions.
 */
export function trackConsoleErrors(page, sink = []) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') sink.push(msg.text());
  });
  page.on('pageerror', (err) => sink.push(String(err)));
  return sink;
}
