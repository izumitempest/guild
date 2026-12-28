/* Progressive enhancement for the project email form.
 *
 * Without JavaScript the form posts normally and the server answers with a
 * status page in the same design. With JavaScript the form is sent in the
 * background and the status is shown inline, so the visitor stays on the
 * page. The server validates everything again either way. */
(function () {
  'use strict';

  var form = document.querySelector('form.subscribe__form');
  if (!form) return;

  var statusBox = document.querySelector('[data-subscribe-status]');
  var submit = form.querySelector('button[type="submit"]');
  var submitLabel = submit.textContent;

  // Timing and the page address are only meaningful with JavaScript. Without
  // it the form carries neither, and the server skips the timing check.
  form.elements.ts.value = String(Date.now());
  form.elements.page_url.value = window.location.href;

  function show(kind, title, message, email) {
    statusBox.hidden = false;
    statusBox.className = 'form-status form-status--' + kind;
    statusBox.textContent = '';
    var heading = document.createElement('p');
    heading.className = 'form-status__title';
    heading.textContent = title;
    var body = document.createElement('p');
    // The address is set in bold, the same as on the status page.
    var at = email ? message.indexOf(email) : -1;
    if (at === -1) {
      body.textContent = message;
    } else {
      body.append(
        message.slice(0, at),
        Object.assign(document.createElement('strong'), { textContent: email }),
        message.slice(at + email.length),
      );
    }
    statusBox.append(heading, body);
    statusBox.focus();
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (form.getAttribute('data-state') === 'submitting') return;

    var data = {};
    for (var i = 0; i < form.elements.length; i += 1) {
      var field = form.elements[i];
      if (field.name) data[field.name] = field.value;
    }

    form.setAttribute('data-state', 'submitting');
    submit.disabled = true;
    submit.textContent = 'Sending…';

    try {
      var response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      var result = await response.json();
      var done = result.status === 'pending_confirmation' || result.status === 'already_subscribed';
      form.setAttribute('data-state', done ? 'done' : 'error');
      show(done ? 'ok' : 'error', result.title, result.message, result.email);
    } catch {
      form.setAttribute('data-state', 'error');
      show('error', 'We could not sign you up', 'Check your connection and try again.');
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }
  });
})();
