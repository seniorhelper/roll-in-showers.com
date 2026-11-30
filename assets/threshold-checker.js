/* Roll-in shower threshold and slope checker. Runs only in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  var form = document.getElementById('thForm');
  if (!form) { return; }
  var out = document.getElementById('thOut');

  function num(id) {
    var v = parseFloat(String(document.getElementById(id).value).replace(',', '.'));
    return isFinite(v) && v >= 0 ? v : NaN;
  }
  function frac(x) {
    var eighths = Math.round(x * 8), whole = Math.floor(eighths / 8), rem = eighths % 8;
    var names = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
    if (!rem) { return whole + ' in.'; }
    return (whole ? whole + ' ' : '') + names[rem] + ' in.';
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  form.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-step]') : null;
    if (!b) { return; }
    var inp = document.getElementById(b.getAttribute('data-step'));
    var d = parseFloat(b.getAttribute('data-d'));
    var cur = parseFloat(inp.value) || 0;
    var next = Math.max(parseFloat(inp.min) || 0, Math.min(parseFloat(inp.max) || 999, Math.round((cur + d) * 1000) / 1000));
    inp.value = next;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var h = num('thH'), r = num('thR'), d = num('thD'), s = parseFloat(document.getElementById('thS').value);
    var who = document.getElementById('thU').value;
    if (isNaN(h)) { out.innerHTML = '<p class="bad">Please enter the lip height as a number of inches, for example 0.5.</p>'; document.getElementById('thH').focus(); return; }
    var lines = [], verdict, cls;
    var ratio = (h > 0 && r > 0) ? r / h : null;
    var ratioTxt = ratio ? '1:' + (Math.round(ratio * 10) / 10) : 'no slope entered';
    var deg = (h > 0 && r > 0) ? Math.round(Math.atan(h / r) * 1800 / Math.PI) / 10 : null;

    if (h <= 0.25) {
      verdict = 'Within the roll-in range. A lip of ' + frac(h) + ' can be a square edge under ADA §303.2.'; cls = 'ok';
    } else if (h <= 0.5) {
      if (ratio && ratio >= 2) { verdict = 'Within the roll-in range. A ' + frac(h) + ' lip beveled at ' + ratioTxt + ' meets the ADA §303.3 bevel rule (1:2 or gentler).'; cls = 'ok'; }
      else { verdict = 'Height is in range, but the bevel is too steep or missing. A ' + frac(h) + ' lip needs at least ' + frac(h * 2) + ' of bevel to reach 1:2.'; cls = 'warn'; }
    } else {
      var need = h * 12;
      verdict = 'Over ½ inch, this is a curb, not a roll-in entry. Under ADA §303.4 and §405.2 it would need a ramp of about ' + (Math.round(need * 10) / 10) + ' in. (1:12) to roll over.';
      if (ratio && ratio >= 12) { verdict += ' Your ' + r + ' in. slope reaches ' + ratioTxt + ', which meets that ramp slope, but a ramp inside a wet shower entry is rarely practical.'; }
      cls = 'bad';
    }
    lines.push('<p class="' + cls + '"><strong>' + esc(verdict) + '</strong></p>');
    if (deg !== null) { lines.push('<p>Your slope: ' + ratioTxt + ', about ' + deg + '° or ' + Math.round(h / r * 1000) / 10 + '% grade.</p>'); }

    var tips = {
      chair: 'Shower chairs usually ride on small casters that catch on square edges. Aim for the lowest lip you can get and a long bevel, and test the chair on the entry.',
      wc: 'Large rear wheels cross small lips more easily than casters do, but the front casters still meet the edge first when rolling forward.',
      walker: 'Walker and rollator front wheels behave like casters. Keep the bevel smooth and the floor level once inside, and check the brakes hold on a wet floor.',
      walk: 'For walking, a lower lip means one less thing to lift a foot over. A vertical grab bar at the entry gives a hand something solid to hold.'
    };
    lines.push('<p>' + esc(tips[who] || '') + '</p>');

    if (!isNaN(d) && d > 0 && s > 0) {
      var drop = d / 12 * s;
      lines.push('<p><strong>Floor drop to the drain:</strong> about ' + frac(drop) + ' over ' + d + ' in. at ' + frac(s) + ' per foot. For a flush entry, the floor under the shower usually has to be recessed by about this much, plus the thickness of the pan or mortar bed. Your installer will confirm with the exact product.</p>');
    }
    lines.push('<p class="tool-hint">Planning aid only. Confirm the final entry with your installer and, for transfers, a physical or occupational therapist.</p>');
    out.innerHTML = lines.join('');
    if (window.gtag) { try { window.gtag('event', 'tool_use', { tool: 'threshold_checker' }); } catch (err) { /* ignore */ } }
  });
})();
