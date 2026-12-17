export const PAGES = ['/', '/projects/ferroline/'];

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
