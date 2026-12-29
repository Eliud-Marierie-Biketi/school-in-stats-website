/* School in Stats — marketing site behaviour. No dependencies. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ Analytics
     Events go to window.dataLayer so any analytics tool added later (GA4 via
     GTM, Plausible, etc.) can pick them up. Nothing personal is recorded. */
  window.dataLayer = window.dataLayer || [];
  function track(event, props) {
    var payload = Object.assign({ event: event, page: location.pathname }, props || {});
    window.dataLayer.push(payload);
    if (typeof window.plausible === 'function') window.plausible(event, { props: props || {} });
  }
  window.sisTrack = track;

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    var name = el.getAttribute('data-track');
    var props = { location: el.getAttribute('data-track-location') || '' };
    track(name, props);
  });

  /* ------------------------------------------------- Store for this device
     Single "Get the app" links go to Google Play; on Windows computers they
     go to the Microsoft Store instead (see data-windows-href). */
  if (/Windows NT/.test(navigator.userAgent)) {
    $$('[data-windows-href]').forEach(function (a) {
      a.href = a.getAttribute('data-windows-href');
      a.setAttribute('data-track', 'microsoft_store_opened');
      var note = $('.sr-only', a);
      if (note) note.textContent = ' (opens the Microsoft Store in a new tab)';
    });
  }

  /* -------------------------------------------------------------- Header */
  var header = $('[data-header]');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------- Mobile menu */
  var toggle = $('[data-menu-toggle]');
  var menu = $('[data-mobile-menu]');
  var overlay = $('[data-menu-overlay]');
  function setMenu(open, returnFocus) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    $('.sr-only', toggle).textContent = open ? 'Close menu' : 'Open menu';
    $('use', toggle).setAttribute('href', open ? '#i-x' : '#i-menu');
    menu.hidden = !open;
    overlay.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) { var first = $('a, button', menu); if (first) first.focus(); }
    else if (returnFocus) toggle.focus();
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    overlay.addEventListener('click', function () { setMenu(false, true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
    // Keep focus inside the open menu (toggle + menu contents).
    document.addEventListener('focusin', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (!menu.contains(e.target) && e.target !== toggle && !header.contains(e.target)) toggle.focus();
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (mq) { if (mq.matches) setMenu(false); });
  }

  /* ---------------------------------------------------------------- Tabs */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on && !reduceMotion) {
          panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
        }
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
      track('product_tab_viewed', { tab: tab.id });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ------------------------------------------------------- Preview modal */
  var modal = $('#preview-modal');
  var lastTrigger = null;
  function closeModal() { if (modal.open) modal.close(); }
  if (modal && typeof modal.showModal === 'function') {
    $$('[data-preview-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.getAttribute('data-preview-open'));
        var source = $('[data-preview-source]', panel);
        var body = $('[data-modal-body]', modal);
        body.innerHTML = '';
        body.appendChild(source.firstElementChild.cloneNode(true));
        $('.modal__title', modal).textContent = source.getAttribute('data-preview-title');
        lastTrigger = btn;
        modal.showModal();
        track('screenshot_enlarged', { screen: btn.getAttribute('data-preview-open') });
      });
    });
    $$('[data-preview-image]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var body = $('[data-modal-body]', modal);
        var src = $('img', btn);
        var img = document.createElement('img');
        img.src = btn.getAttribute('data-preview-image');
        img.alt = src ? src.alt : '';
        img.className = 'modal__doc';
        body.innerHTML = '';
        body.appendChild(img);
        $('.modal__title', modal).textContent = btn.getAttribute('data-preview-title');
        lastTrigger = btn;
        modal.showModal();
        track('screenshot_enlarged', { screen: btn.getAttribute('data-preview-title') });
      });
    });
    $('[data-modal-close]', modal).addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    modal.addEventListener('close', function () { if (lastTrigger) lastTrigger.focus(); });
  } else {
    // Very old browsers: hide the enlarge buttons rather than show broken ones.
    $$('[data-preview-open]').forEach(function (b) { b.hidden = true; });
    $$('[data-preview-image]').forEach(function (b) { b.disabled = true; });
  }

  /* --------------------------------------------------- Reveal / in-view */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        var ev = entry.target.getAttribute('data-track-view');
        if (ev) track(ev);
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    $$('.reveal, .dash, [data-track-view]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal, .dash').forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------------------------------------------------------------- FAQ */
  $$('[data-track-faq]').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) track('faq_opened', { question: d.getAttribute('data-track-faq') }); });
  });

  /* ------------------------------------------------------ Offline toast */
  var toast = $('.offline-toast');
  function netChange() { if (toast) toast.hidden = navigator.onLine; }
  window.addEventListener('online', netChange);
  window.addEventListener('offline', netChange);

  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------ Demo */
  var demo = $('[data-demo]');
  if (demo) initDemo(demo);

  function initDemo(root) {
    // Same CBC bands as the app (lib/core/utils/cbc_bands.dart).
    var BANDS = [[90, 'EE1', 4.0], [75, 'EE2', 3.5], [58, 'ME1', 3.0], [41, 'ME2', 2.5], [31, 'AE1', 2.0], [21, 'AE2', 1.5], [11, 'BE1', 1.0], [0.0001, 'BE2', 0.5]];
    var SUBJECTS = ['Maths', 'English', 'Kiswahili', 'Int. Science'];
    var SUBJECT_FULL = ['Mathematics', 'English', 'Kiswahili', 'Integrated Science'];
    var SAMPLE = [
      ['Faith Wanjiru', [91, 84, 88, 86]],
      ['Achieng Otieno', [86, 79, 82, 80]],
      ['Brian Kiprono', [72, 68, 75, 70]],
      ['Sharon Nafula', [64, 71, 69, 58]],
      ['James Mutua', [48, 55, 61, 52]],
      ['Kevin Omondi', [35, 42, 50, 38]]
    ];
    var students = [];
    var selected = 0;
    var started = false;
    var body = $('[data-demo-body]', root);
    var empty = $('[data-demo-empty]', root);
    var error = $('[data-demo-error]', root);
    var select = $('[data-demo-student]', root);
    var report = $('[data-demo-report]', root);

    function band(score) {
      if (score == null || score <= 0) return null;
      for (var i = 0; i < BANDS.length; i++) if (score >= BANDS[i][0]) return { code: BANDS[i][1], points: BANDS[i][2] };
      return null;
    }
    function lvlHtml(b) {
      return b ? '<span class="lvl lvl--' + b.code.slice(0, 2).toLowerCase() + '">' + b.code + '</span>' : '<span class="lvl lvl--none">—</span>';
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function load(data) {
      students = data.map(function (row) { return { name: row[0], marks: row[1].slice(), invalid: [false, false, false, false] }; });
      build();
    }

    function build() {
      body.innerHTML = students.map(function (s, r) {
        var cells = s.marks.map(function (m, c) {
          return '<td><input type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="' + (m == null ? '' : m) +
            '" data-r="' + r + '" data-c="' + c + '" aria-label="' + esc(SUBJECT_FULL[c]) + ' mark for ' + esc(s.name) + '"></td>';
        }).join('');
        return '<tr data-row="' + r + '"><th scope="row" class="demo__name">' + esc(s.name) + '</th>' + cells +
          '<td class="calc" data-out="total"></td><td class="calc" data-out="mean"></td><td class="calc" data-out="level"></td><td class="calc" data-out="pos"></td></tr>';
      }).join('');
      select.innerHTML = students.map(function (s, i) { return '<option value="' + i + '">' + esc(s.name) + '</option>'; }).join('');
      select.value = String(selected);
      compute(false);
    }

    function results() {
      var res = students.map(function (s) {
        var valid = s.marks.filter(function (m, i) { return m != null && !s.invalid[i]; });
        var total = valid.reduce(function (a, b) { return a + b; }, 0);
        var mean = valid.length ? total / valid.length : null;
        return { total: total, count: valid.length, mean: mean, band: band(mean) };
      });
      // Standard competition ranking by total; learners with no marks are unranked.
      res.forEach(function (r) {
        r.pos = r.count ? 1 + res.filter(function (o) { return o.count && o.total > r.total; }).length : null;
      });
      return res;
    }

    function setCell(row, key, html, flash) {
      var cell = $('[data-out="' + key + '"]', row);
      if (cell.innerHTML === html) return;
      cell.innerHTML = html;
      if (flash && !reduceMotion) { cell.classList.remove('changed'); void cell.offsetWidth; cell.classList.add('changed'); }
    }

    function compute(flash) {
      var res = results();
      var ranked = res.filter(function (r) { return r.count; }).length;
      $$('tr[data-row]', body).forEach(function (row, i) {
        var r = res[i];
        setCell(row, 'total', r.count ? String(r.total) : '—', flash);
        setCell(row, 'mean', r.mean != null ? r.mean.toFixed(1) : '—', flash);
        setCell(row, 'level', lvlHtml(r.band), flash);
        setCell(row, 'pos', r.pos ? String(r.pos) : '—', flash);
        row.classList.toggle('is-selected', i === selected);
      });
      empty.hidden = ranked > 0;
      error.hidden = !students.some(function (s) { return s.invalid.some(Boolean); });
      renderReport(res);
    }

    function renderReport(res) {
      var s = students[selected], r = res[selected];
      if (!r.count) {
        report.innerHTML = '<div class="empty-state"><svg class="icon" aria-hidden="true"><use href="#i-file-text"></use></svg>' +
          '<p><strong>No marks for ' + esc(s.name) + ' yet.</strong> Enter at least one mark to preview their report.</p></div>';
        return;
      }
      var rows = s.marks.map(function (m, i) {
        var ok = m != null && !s.invalid[i];
        var b = ok ? band(m) : null;
        return '<tr><td class="l">' + SUBJECT_FULL[i] + '</td><td>' + (ok ? m : '—') + '</td><td>' + (b ? b.code : '—') + '</td><td>' + (b ? b.points.toFixed(1) : '—') + '</td></tr>';
      }).join('');
      var points = s.marks.reduce(function (a, m, i) { var b = (m != null && !s.invalid[i]) ? band(m) : null; return a + (b ? b.points : 0); }, 0);
      var ranked = res.filter(function (x) { return x.count; }).length;
      report.innerHTML =
        '<div class="report-card">' +
          '<figure class="paper paper--report" aria-label="Report preview for ' + esc(s.name) + '">' +
            '<p class="paper__school">SAMPLE JUNIOR SCHOOL</p><p class="paper__title">ASSESSMENT SUMMARY REPORT</p>' +
            '<dl class="paper__meta"><div><dt>Name</dt><dd>' + esc(s.name) + '</dd></div><div><dt>Class</dt><dd>Grade 7 East</dd></div></dl>' +
            '<table class="paper__table"><thead><tr><th class="l">LEARNING AREA</th><th>SCORE</th><th>LEVEL</th><th>POINTS</th></tr></thead><tbody>' + rows +
            '</tbody><tfoot><tr><td class="l">TOTAL</td><td>' + r.total + '</td><td>' + (r.band ? r.band.code : '—') + '</td><td>' + points.toFixed(1) + '</td></tr></tfoot></table>' +
          '</figure>' +
          '<div class="report-summary">' +
            '<div><span>Total</span><strong>' + r.total + '</strong></div>' +
            '<div><span>Mean</span><strong>' + r.mean.toFixed(1) + '</strong></div>' +
            '<div><span>Level</span><strong>' + (r.band ? r.band.code : '—') + '</strong></div>' +
            '<div><span>Position</span><strong>' + r.pos + ' <small>of ' + ranked + '</small></strong></div>' +
          '</div>' +
        '</div>';
    }

    body.addEventListener('input', function (e) {
      var input = e.target;
      if (!input.matches('input')) return;
      if (!started) { started = true; track('demo_started'); }
      var r = +input.getAttribute('data-r'), c = +input.getAttribute('data-c');
      var raw = input.value.trim();
      var num = raw === '' ? null : Number(raw);
      var bad = raw !== '' && (!/^\d{1,3}$/.test(raw) || num < 0 || num > 100);
      students[r].marks[c] = bad ? null : num;
      students[r].invalid[c] = bad;
      if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      compute(true);
    });
    body.addEventListener('focusin', function (e) {
      var tr = e.target.closest('tr[data-row]');
      if (tr && +tr.getAttribute('data-row') !== selected) { selected = +tr.getAttribute('data-row'); select.value = String(selected); compute(false); }
    });
    select.addEventListener('change', function () { selected = +select.value; compute(false); });
    $$('[data-demo-reset]', root).forEach(function (b) { b.addEventListener('click', function () { load(SAMPLE); track('demo_reset'); }); });
    $('[data-demo-clear]', root).addEventListener('click', function () {
      load(SAMPLE.map(function (row) { return [row[0], [null, null, null, null]]; }));
      var first = $('input', body); if (first) first.focus();
    });

    load(SAMPLE);
  }

  /* ------------------------------------------------------- Contact form */
  var form = $('[data-contact-form]');
  if (form) initContact(form);

  function initContact(form) {
    var btn = $('[data-submit]', form);
    var label = $('[data-submit-label]', form);
    var alertBox = $('[data-form-alert]', form);
    var alertText = $('[data-form-alert-text]', form);
    var success = $('[data-form-success]');
    var MESSAGES = {
      name: 'Please tell us your name.',
      email: 'Please enter a valid email address, like name@school.ac.ke.',
      message: 'Please add a little more detail (at least 10 characters).'
    };

    // Mark server-rendered errors for assistive tech.
    $$('.field--error', form).forEach(function (f) { var c = $('input, textarea, select', f); if (c) c.setAttribute('aria-invalid', 'true'); });

    function setError(name, msg) {
      var field = $('[data-field="' + name + '"]', form);
      if (!field) return;
      var control = $('input, textarea, select', field);
      var out = $('.field__error', field);
      field.classList.toggle('field--error', !!msg);
      out.textContent = msg || '';
      out.hidden = !msg;
      if (msg) control.setAttribute('aria-invalid', 'true'); else control.removeAttribute('aria-invalid');
    }
    function showAlert(msg) { alertText.textContent = msg; alertBox.hidden = !msg; }

    function fieldError(n) {
      var v = (form.elements[n].value || '').trim();
      if (n === 'name') return v.length < 2 ? MESSAGES.name : '';
      if (n === 'email') return !v ? 'Please enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : MESSAGES.email);
      if (n === 'message') return !v ? 'Please write a short message.' : (v.length < 10 ? MESSAGES.message : '');
      if (n === 'phone') return v && !/^[0-9+()\-\s]{7,20}$/.test(v) ? 'Please enter a valid phone number, or leave this blank.' : '';
      return '';
    }
    var CHECKED = ['name', 'email', 'phone', 'message'];

    function validate() {
      var errors = {};
      CHECKED.forEach(function (n) { var m = fieldError(n); if (m) errors[n] = m; setError(n, m); });
      return errors;
    }

    // Clear a field's error as soon as it's fixed (while typing), so the layout
    // settles before the user reaches the submit button.
    CHECKED.forEach(function (n) {
      form.elements[n].addEventListener('input', function () {
        if ($('[data-field="' + n + '"]', form).classList.contains('field--error') && !fieldError(n)) setError(n, '');
      });
    });

    // The form posts to the School in Stats backend (another site), which
    // signs a timestamp for each visitor. Messages sent less than a few seconds
    // after it was issued are treated as spam, so wait out that minimum.
    var MIN_FILL_MS = 3500;
    var TOKEN_MAX_AGE_MS = 12 * 60 * 60 * 1000;
    var token = null;
    var tokenAt = 0;

    function fetchToken() {
      return fetch(form.action, { headers: { 'Accept': 'application/json' }, credentials: 'omit' })
        .then(function (res) { if (!res.ok) throw new Error('token ' + res.status); return res.json(); })
        .then(function (data) { token = data.started; tokenAt = Date.now(); return token; });
    }
    function readyToken() {
      var fresh = token && Date.now() - tokenAt < TOKEN_MAX_AGE_MS;
      return (fresh ? Promise.resolve(token) : fetchToken()).then(function (t) {
        var wait = Math.max(0, tokenAt + MIN_FILL_MS - Date.now());
        return new Promise(function (resolve) { setTimeout(function () { resolve(t); }, wait); });
      });
    }
    fetchToken().catch(function () { /* fetched again on submit */ });

    function setLoading(on) {
      btn.disabled = on;
      btn.classList.toggle('is-loading', on);
      label.textContent = on ? 'Sending…' : 'Send message';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      showAlert('');
      var errors = validate();
      var keys = Object.keys(errors);
      if (keys.length) {
        showAlert('Please fix the highlighted fields and try again.');
        form.elements[keys[0]].focus();
        return;
      }
      if (!navigator.onLine) {
        showAlert("You're offline. Please reconnect and try again. Your message is still here.");
        return;
      }
      setLoading(true);
      readyToken().then(function (t) {
        form.elements.started.value = t;
        return fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' },
          credentials: 'omit'
        });
      }).then(function (res) {
        return res.json().catch(function () { return { ok: false }; }).then(function (data) { return { status: res.status, data: data }; });
      }).then(function (r) {
        setLoading(false);
        if (r.data.ok) {
          track('contact_submitted');
          form.hidden = true;
          success.hidden = false;
          success.focus();
          return;
        }
        if (r.data.errors) {
          Object.keys(r.data.errors).forEach(function (k) { setError(k, r.data.errors[k].join(' ')); });
          showAlert('Please fix the highlighted fields and try again.');
        } else {
          showAlert(r.data.error || "We couldn't send your message. Please try again, or email us directly.");
        }
      }).catch(function () {
        setLoading(false);
        showAlert("We couldn't send your message. Check your connection and try again. Your message is still here.");
      });
    });
  }
})();
