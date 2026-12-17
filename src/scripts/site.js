/* Guild Phase 0 site script: theme toggle only.
   The no-flash default lives in an inline head script on each page. */
(function () {
  var toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  var root = document.documentElement;

  function effective() {
    var explicit = root.getAttribute('data-theme');
    if (explicit) return explicit;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function sync() {
    var light = effective() === 'light';
    toggle.setAttribute('aria-pressed', String(light));
    toggle.setAttribute('aria-label', light ? 'Use dark theme' : 'Use light theme');
  }

  sync();

  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () {
    if (!root.getAttribute('data-theme')) sync();
  });

  toggle.addEventListener('click', function () {
    root.setAttribute('data-theme', effective() === 'light' ? 'dark' : 'light');
    try {
      localStorage.setItem('guild-theme', root.getAttribute('data-theme'));
    } catch {
      /* storage unavailable — theme applies for this view only */
    }
    sync();
  });
})();
