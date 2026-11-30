/* Quote form: posts to the Aging Safely lead server (LeadNet), which stores the request and emails our team.
   Honeypot + minimum fill time stop most bots. Nothing is sent to any other service. */
(function () {
  'use strict';
  var LEAD = 'https://clients.eyetoad.com/lead/send.php';
  function init() {
    var f = document.getElementById('quoteForm');
    if (!f) { return; }
    var s = document.getElementById('formStatus');
    var started = Date.now();
    var say = function (t, c) { if (s) { s.textContent = t; s.className = 'form-status ' + (c || ''); } };
    var pu = f.elements.page_url; if (pu) { pu.value = location.href; }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.elements.website && f.elements.website.value) { say('Thank you. Your request was received.', 'ok'); f.reset(); return; }
      if (Date.now() - started < 3000) { say('Please take a moment to check your details, then send again.', 'err'); return; }
      var name = (f.elements.user_name.value || '').trim(), phone = (f.elements.user_phone.value || '').replace(/\D/g, ''), zip = (f.elements.user_zip.value || '').trim();
      if (name.length < 2) { say('Please enter your name.', 'err'); f.elements.user_name.focus(); return; }
      if (phone.length < 10) { say('Please enter a phone number with area code.', 'err'); f.elements.user_phone.focus(); return; }
      if (!/^\d{5}(-\d{4})?$/.test(zip) && !/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(zip)) { say('Please enter a 5-digit ZIP code (or Canadian postal code).', 'err'); f.elements.user_zip.focus(); return; }
      var b = f.querySelector('button[type=submit]');
      var fd = new FormData(f);
      fd.delete('website');
      var site = location.hostname.replace(/^www\./, '');
      fd.append('name', name); fd.append('phone', f.elements.user_phone.value.trim()); fd.append('zip', zip);
      fd.append('site', site); fd.append('page', location.pathname.slice(0, 200));
      fd.append('_t', String(started)); fd.append('_subject', 'New lead - ' + site);
      try {
        var q = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign', 'gclid'].forEach(function (k) { var v = q.get(k); if (v) { fd.append('lead_' + k, v.slice(0, 120)); } });
      } catch (err) { /* ignore */ }
      b.disabled = true; b.textContent = 'Sending…'; say('Sending your request…');
      function post() {
        return fetch(LEAD, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' }, credentials: 'omit' })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.ok && j && j.ok) { return j; } throw new Error('status ' + r.status); }); });
      }
      post().catch(function () { return new Promise(function (res) { setTimeout(res, 1200); }).then(post); })
        .then(function () { say('Request received. A representative will follow up.', 'ok'); f.reset(); b.textContent = 'Request sent'; })
        .catch(function () { say('The form could not send. Please call 1-888-779-2284.', 'err'); b.disabled = false; b.textContent = 'Send my request'; });
    });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
