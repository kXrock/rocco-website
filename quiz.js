/* Rocco quiz engine ("How's your home doing?" / "Evin kaç puan?"). Loaded only after "Start".
 * No cookies, nothing stored, nothing in the URL. Events (quiz_*) carry the score, the tier, the "who lives with you"
 * group and the "what would help" answer; single answers are never sent. Texts: quiz-data.js. */
(function () {
  'use strict';
  var ALL = window.QUIZ_DATA;
  var root = document.getElementById('quiz');
  if (!ALL || !root) return;

  var LANG = root.getAttribute('data-lang') === 'tr' ? 'tr' : 'en';
  var BASE = root.getAttribute('data-base') || '';
  var D = ALL[LANG];
  var UI = D.ui;
  var qs = new URLSearchParams(location.search);
  var SRC = (qs.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);
  var CT = ALL.ctMap[SRC] || ALL.ctDefault;
  var state = { i: 0, a: [] };
  var format = 'post';

  function track(name, props) {
    try {
      var p = props || {}; p.lang = LANG;
      if (window.posthog && window.posthog.capture) window.posthog.capture(name, p);
    } catch (e) { /* analytics never breaks the page */ }
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fill(s, vars) { return s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k]; }); }
  function appUrl() {
    var u = ALL.appUrl + '?';
    if (ALL.pt) u += 'pt=' + encodeURIComponent(ALL.pt) + '&';
    return u + 'ct=' + encodeURIComponent(CT) + '&mt=8';
  }
  function shareLink() { return location.origin + location.pathname.replace(/\.html$/, '') + '?utm_source=share'; }

  /* ---------- scoring ---------- */
  var SCORED = D.questions.filter(function (q) { return q.type === 'score'; });
  var MAX = SCORED.reduce(function (s, q) { return s + Math.max.apply(null, q.o.map(function (o) { return o[1]; })); }, 0);
  function result(answers) {
    var pts = 0, group = '', need = '';
    D.questions.forEach(function (q, i) {
      var v = q.o[answers[i]][1];
      if (q.type === 'score') pts += v; else if (q.type === 'group') group = v; else if (q.type === 'need') need = v;
    });
    var s = Math.round(pts / MAX * 100), t = D.tiers[0];
    D.tiers.forEach(function (x) { if (s >= x.min) t = x; });
    return { s: s, t: t, group: group, need: need };
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.h);
    toast.h = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function mount(view) {
    root.replaceChildren(view);
    root.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    var h = view.querySelector('[data-focus]');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  /* ---------- questions ---------- */
  function renderQuestion() {
    var q = D.questions[state.i], N = D.questions.length;
    var view = el('div', 'q-view');
    var top = el('div', 'q-top');
    var pips = el('div', 'pips');
    pips.setAttribute('aria-hidden', 'true');
    D.questions.forEach(function (_, n) { pips.appendChild(el('i', n <= state.i ? 'on' : '')); });
    top.appendChild(pips);
    top.appendChild(el('span', 'q-count', fill(UI.count, { n: state.i + 1, N: N })));
    view.appendChild(top);
    var h = el('h2', 'q-text', q.q);
    h.setAttribute('data-focus', '');
    view.appendChild(h);
    var list = el('div', 'opts');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', q.q);
    q.o.forEach(function (o, idx) {
      var b = el('button', 'opt' + (state.a[state.i] === idx ? ' picked' : ''), o[0]);
      b.type = 'button';
      b.addEventListener('click', function () {
        state.a[state.i] = idx;
        b.classList.add('picked');
        setTimeout(next, 220);
      });
      list.appendChild(b);
    });
    view.appendChild(list);
    if (state.i > 0) {
      var back = el('button', 'link', UI.back);
      back.type = 'button';
      back.style.marginTop = '14px';
      back.addEventListener('click', function () { state.i--; renderQuestion(); });
      view.appendChild(back);
    }
    mount(view);
  }
  function next() {
    if (state.i < D.questions.length - 1) { state.i++; renderQuestion(); return; }
    finish();
  }

  /* ---------- result ---------- */
  function ringNode(s) {
    var wrap = el('div', 'ring');
    var R = 80, C = 2 * Math.PI * R;
    wrap.innerHTML = '<svg viewBox="0 0 190 190" aria-hidden="true"><circle class="track" cx="95" cy="95" r="' + R + '" fill="none" stroke-width="14"/>' +
      '<circle class="bar" cx="95" cy="95" r="' + R + '" fill="none" stroke-width="14" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/></svg>';
    var num = el('b', null, String(s));
    num.appendChild(el('small', null, UI.outOf));
    wrap.appendChild(num);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { wrap.querySelector('.bar').setAttribute('stroke-dashoffset', (C * (1 - s / 100)).toFixed(1)); });
    });
    return wrap;
  }
  function bridge(r) {
    var box = el('section', 'bridge');
    box.id = 'bridge';
    box.appendChild(el('h3', null, UI.bridgeTitle));
    box.appendChild(el('p', null, UI.bridgeText));
    var row = el('div', 'get-row');
    var a = el('a', 'btn', UI.bridgeBtn);
    a.href = appUrl();
    a.addEventListener('click', function () { track('quiz_appstore_clicked', { tier: r.t.key, score: r.s, utm_source: SRC, ct: CT }); });
    row.appendChild(a);
    var tpl = document.getElementById('qr-tpl');
    if (tpl) {
      var qr = el('div', 'qr');
      var qbox = el('div', 'qr-box');
      qbox.appendChild(tpl.content.cloneNode(true));
      qr.appendChild(qbox);
      qr.appendChild(el('p', null, UI.qrText));
      row.appendChild(qr);
    }
    box.appendChild(row);
    box.appendChild(el('p', 'small-line', UI.bridgeSmall));
    return box;
  }
  function renderResult(answers) {
    var r = result(answers);
    var view = el('div', 'q-view res');
    view.appendChild(el('p', 'label', UI.label));
    view.appendChild(ringNode(r.s));
    view.appendChild(el('p', 'explain', UI.explain));
    var h = el('h2', null, r.t.title);
    h.setAttribute('data-focus', '');
    view.appendChild(h);
    view.appendChild(el('p', 'body', r.t.body));
    var c = el('div', 'card chore');
    c.appendChild(el('h3', null, UI.choreHead));
    c.appendChild(el('p', null, r.t.chore));
    view.appendChild(c);
    if (r.group && r.group !== 'alone') view.appendChild(el('p', 'others', UI.others));

    var sizes = el('div', 'sizes');
    sizes.setAttribute('role', 'group');
    sizes.setAttribute('aria-label', UI.fmtLabel);
    [['post', UI.fmtPost], ['story', UI.fmtStory]].forEach(function (f) {
      var b = el('button', 'chip' + (f[0] === format ? ' on' : ''), f[1]);
      b.type = 'button';
      b.setAttribute('aria-pressed', f[0] === format ? 'true' : 'false');
      b.addEventListener('click', function () {
        format = f[0];
        sizes.querySelectorAll('.chip').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      });
      sizes.appendChild(b);
    });
    view.appendChild(sizes);
    var act = el('div', 'actions');
    var sh = el('button', 'btn', UI.share); sh.type = 'button';
    sh.addEventListener('click', function () { share(r, false); });
    var sv = el('button', 'btn ghost', UI.save); sv.type = 'button';
    sv.addEventListener('click', function () { share(r, true); });
    act.appendChild(sh); act.appendChild(sv);
    view.appendChild(act);
    var re = el('button', 'link', UI.retake); re.type = 'button';
    re.addEventListener('click', function () { begin(false); });
    view.appendChild(re);

    view.appendChild(bridge(r));
    view.appendChild(el('p', 'note', UI.note));
    mount(view);
    return r;
  }
  function finish() {
    var r = renderResult(state.a.slice());
    track('quiz_completed', { score: r.s, tier: r.t.key, q7_group: r.group, q8_need: r.need, utm_source: SRC });
  }

  /* ---------- share card (no answers, no personal data) ---------- */
  function drawCard(r, fmt) {
    var W = 1080, story = fmt === 'story', H = story ? 1920 : 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d'), y = story ? 330 : 130, F = 'px "Instrument Sans", system-ui, sans-serif';
    g.fillStyle = '#0f1024'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    function line(text, size, weight, color, top) { g.fillStyle = color; g.font = weight + ' ' + size + F; g.fillText(text, W / 2, y + top); }
    line(UI.cardLabel, 40, 400, '#b9bbd6', 0);
    line(String(r.s), 260, 700, '#ffffff', 250);
    line('/100', 44, 400, '#b9bbd6', 315);
    line(r.t.title, r.t.title.length > 16 ? 66 : 80, 700, '#ffffff', 440);
    line(UI.cardAsk, 42, 400, '#b9bbd6', 512);
    line(ALL.shareHost, 40, 700, '#ffffff', 578);
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var w = story ? 1060 : 820, h = w * img.height / img.width;
        g.drawImage(img, (W - w) / 2, H - h + (story ? -60 : 40), w, h);
        resolve(c);
      };
      img.onerror = function () { resolve(c); };
      img.src = BASE + 'img/v3/night-900.webp';
    });
  }
  function share(r, saveOnly) {
    var fmt = format;
    track('quiz_share_clicked', { method: saveOnly ? 'save' : 'share', format: fmt, tier: r.t.key, score: r.s });
    var url = shareLink(), text = fill(UI.shareText, { tier: r.t.title });
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 100px "Instrument Sans"'), document.fonts.load('400 30px "Instrument Sans"')]).catch(function () {}) : Promise.resolve();
    fonts.then(function () { return drawCard(r, fmt); }).then(function (canvas) {
      canvas.toBlob(function (blob) {
        var file = blob && new File([blob], 'rocco-home-score-' + fmt + '.png', { type: 'image/png' });
        if (!saveOnly && file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: text, url: url }).catch(function () {});
        } else if (!saveOnly && navigator.share) {
          navigator.share({ text: text, url: url }).catch(function () {});
        } else if (blob) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = file.name;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
          toast(UI.saved);
        }
      }, 'image/png');
    });
  }

  /* ---------- flow ---------- */
  function begin(first) {
    state = { i: 0, a: [] };
    if (first) track('quiz_started', { utm_source: SRC });
    renderQuestion();
  }
  window.RoccoQuiz = { start: function () { begin(true); } };
}());
