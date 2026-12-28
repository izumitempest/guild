import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/* Read the sample project data so tests know what the build should contain. */

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/projects');

export function sampleProjects() {
  return readdirSync(dataDir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(readFileSync(path.join(dataDir, name), 'utf8')));
}

/** Pages that exist in the current build. Read from the build output so the
    layout test fixture is covered when the build includes it. */
function builtProjectPaths() {
  const index = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../dist/projects-index.json',
  );
  return JSON.parse(readFileSync(index, 'utf8')).map((slug) => `/projects/${slug}/`);
}

export const PROJECT_PATHS = builtProjectPaths();

/** Real (non-sample) pages. */
export const DOCUMENT_PATHS = ['/privacy/', '/subscriptions/'];

/** The page a host shows for an address that does not exist. It is checked like
 * every other page; a separate test covers the 404 status itself. */
export const NOT_FOUND_PATH = '/404.html';

export const PAGES = ['/', ...PROJECT_PATHS, ...DOCUMENT_PATHS, NOT_FOUND_PATH];

/* The five sizes every page is checked at. */
export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1280, height: 800 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
  'small mobile': { width: 360, height: 800 },
};

export const WIDTHS = Object.fromEntries(
  Object.entries(VIEWPORTS).map(([name, viewport]) => [name, viewport.width]),
);

/**
 * Runs inside the page. Returns how far, in pixels, any content sticks out to
 * the right of the page's layout area, and the element that sticks out most.
 *
 * This is stricter than comparing the document's scrollWidth with its
 * clientWidth: in some browsers those two differ by the width of the vertical
 * scrollbar even on a correct page, which hides small overflows. Here every
 * element's box, and its text, is compared with the right edge of the layout.
 * Content inside an element that clips or scrolls horizontally is ignored,
 * because it cannot make the page wider.
 *
 * @returns {{px: number, element: string}}
 */
export function measureSidewaysOverflow() {
  const rootElement = document.documentElement;
  const root = rootElement.getBoundingClientRect().right;

  /** True when an ancestor clips or scrolls its content sideways. */
  function clipped(el) {
    for (let node = el.parentElement; node && node !== rootElement; node = node.parentElement) {
      if (getComputedStyle(node).overflowX !== 'visible') return true;
    }
    return false;
  }

  function describe(el) {
    const classes = typeof el.className === 'string' ? el.className : (el.className?.baseVal ?? '');
    return `${el.tagName.toLowerCase()}${classes ? `.${classes.trim().split(/\s+/).join('.')}` : ''}`;
  }

  let px = 0;
  let element = '';
  for (const el of document.querySelectorAll('body *')) {
    if (clipped(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) continue;
    // Text can stick out of its own box unless the box clips it.
    const clipsItself = getComputedStyle(el).overflowX !== 'visible';
    const textRight = clipsItself ? box.right : box.left + el.scrollWidth - el.scrollLeft;
    const over = Math.max(box.right, textRight) - root;
    if (over > px) {
      px = over;
      element = describe(el);
    }
  }
  return { px, element };
}
