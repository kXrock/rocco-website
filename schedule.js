/* Weekly cleaning schedule maker (guides/cleaning-schedule-template.html).
 * Runs only in the browser: nothing typed here is sent, stored or put in the address. */
(function () {
  'use strict';
  var form = document.getElementById('plan-form');
  var out = document.getElementById('plan-out');
  if (!form || !out) return;

  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var AREAS = ['Kitchen', 'Bathroom', 'Floors', 'Surfaces', 'Bedding', 'Pets', 'Toys'];
  var DAILY = 'make the bed, wash the dishes, wipe the counters';
  var MONTHLY = ['blankets and shower curtain', 'fridge and oven', 'vents and baseboards', 'light fixtures and blinds'];
  var moved = {}; /* job id -> day index, or -1 when taken out */
  var plan;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sum(list) { return list.reduce(function (s, j) { return s + j.min; }, 0); }

  function read() {
    var names = form.names.value.split(',').map(function (s) { return s.trim().slice(0, 24); }).filter(Boolean).slice(0, 8);
    var days = [];
    form.querySelectorAll('input[name="day"]').forEach(function (d, i) { if (d.checked) days.push(i); });
    return { beds: +form.beds.value, baths: +form.baths.value, cap: +form.minutes.value, days: days,
      pets: form.pets.checked, kids: form.kids.checked, names: names };
  }

  /* Every job is 10 minutes or less, so it fits even the shortest day. p: 1 comes first when time is short. */
  function jobsFor(h) {
    var list = [], i;
    function add(id, area, name, min, p) { list.push({ id: id, area: area, name: name, min: min, p: p }); }
    function perBedroom(id, area, one, many, p) {
      if (h.beds < 2) { add(id + 1, area, one, 5, p); return; }
      for (var b = 1; b <= h.beds; b += 2) {
        if (b === h.beds) add(id + b, area, many + ' ' + b, 5, p);
        else add(id + b, area, many + 's ' + b + ' and ' + (b + 1), 10, p);
      }
    }
    add('stove', 'Kitchen', 'Clean the stove, microwave and sink', 10, 1);
    add('fridge', 'Kitchen', 'Throw out old food from the fridge', 5, 2);
    add('cabinets', 'Kitchen', 'Wipe cabinet fronts and appliances', 5, 3);
    for (i = 1; i <= h.baths; i++) {
      var room = h.baths > 1 ? 'Bathroom ' + i + ': ' : 'Bathroom: ';
      add('toilet' + i, 'Bathroom', room + 'toilet, sink and mirror', 10, 1);
      add('shower' + i, 'Bathroom', room + 'shower or tub', 10, 2);
    }
    if (h.beds === 0) add('vacuum', 'Floors', 'Vacuum the whole studio', 10, 1);
    else {
      add('vacuum', 'Floors', 'Vacuum the living room and hallway', 10, 1);
      perBedroom('vacbed', 'Floors', 'Vacuum the bedroom', 'Vacuum bedroom', 2);
    }
    add('mop', 'Floors', 'Mop the kitchen and bathroom', 10, 2);
    add('dust', 'Surfaces', 'Dust shelves and surfaces', 10, 2);
    if (h.beds > 2) add('dustbed', 'Surfaces', 'Dust the bedrooms', 10, 3);
    add('handles', 'Surfaces', 'Wipe light switches and door handles', 5, 3);
    perBedroom('sheets', 'Bedding', 'Change the sheets', 'Change sheets in bedroom', 1);
    add('wash', 'Bedding', 'Start a load of sheets and towels', 10, 1);
    if (h.pets) {
      add('hair', 'Pets', 'Vacuum pet hair off the sofa and rugs', 10, 1);
      add('bowls', 'Pets', 'Wash the food bowls and pet blanket', 5, 3);
    }
    if (h.kids) {
      add('toys', 'Toys', 'Sort the toys back into bins', 10, 2);
      add('sticky', 'Kitchen', 'Wipe the table and chairs', 5, 2);
    }
    return list;
  }

  function build(h) {
    var jobs = jobsFor(h), week = {}, later = [];
    h.days.forEach(function (d) { week[d] = []; });
    /* spread the work evenly instead of filling the first days up to the limit */
    var even = Math.min(h.cap, Math.max(10, Math.ceil(sum(jobs) / h.days.length / 5) * 5));
    function place(job, limit) {
      var best = null, bestScore = Infinity;
      h.days.forEach(function (d) {
        var load = sum(week[d]);
        if (load + job.min > limit) return;
        var same = week[d].some(function (j) { return j.area === job.area; });
        var score = load - (same ? 12 : 0);
        if (score < bestScore) { bestScore = score; best = d; }
      });
      if (best === null) return false;
      week[best].push(job);
      return true;
    }
    jobs.forEach(function (j) { if (moved[j.id] >= 0 && week[moved[j.id]]) week[moved[j.id]].push(j); });
    jobs.filter(function (j) { return moved[j.id] !== -1 && !(moved[j.id] >= 0 && week[moved[j.id]]); })
      .sort(function (a, b) { return a.p - b.p || b.min - a.min; })
      .forEach(function (j) { if (!place(j, even) && !place(j, h.cap)) later.push(j); });

    var load = h.names.map(function () { return 0; });
    function next(min) {
      var k = load.indexOf(Math.min.apply(null, load));
      load[k] += min;
      return h.names[k];
    }
    var perJob = h.names.length > h.days.length;
    var days = h.days.map(function (d) {
      var list = week[d].sort(function (a, b) { return AREAS.indexOf(a.area) - AREAS.indexOf(b.area); });
      if (h.names.length && perJob) list.forEach(function (j) { j.who = next(j.min); });
      return { d: d, jobs: list, min: sum(list), who: h.names.length && !perJob && list.length ? next(sum(list)) : '' };
    });
    return { h: h, days: days, later: later, min: days.reduce(function (s, x) { return s + x.min; }, 0) };
  }

  function mover(job, day) {
    var s = el('select');
    s.setAttribute('aria-label', 'Move: ' + job.name);
    plan.h.days.forEach(function (d) {
      var o = el('option', '', DAYS[d].slice(0, 3)); o.value = d; o.selected = d === day; s.appendChild(o);
    });
    var off = el('option', '', 'Remove'); off.value = -1; s.appendChild(off);
    s.addEventListener('change', function () {
      /* keep every other job where it is: only the chosen one moves */
      plan.days.forEach(function (x) { x.jobs.forEach(function (j) { moved[j.id] = x.d; }); });
      moved[job.id] = +s.value;
      render();
      var again = out.querySelector('select[data-job="' + job.id + '"]');
      if (again) again.focus();
    });
    s.setAttribute('data-job', job.id);
    return s;
  }

  function summary() {
    var n = plan.days.filter(function (x) { return x.jobs.length; }).length;
    var top = Math.max.apply(null, plan.days.map(function (x) { return x.min; }));
    return 'About ' + plan.min + ' minutes a week, over ' + n + (n === 1 ? ' day.' : ' days.') +
      (n > 1 ? ' No day is longer than ' + top + ' minutes.' : '');
  }
  function laterText() {
    return 'Did not fit in your minutes, so do one when you have extra time: ' +
      plan.later.map(function (j) { return j.name.charAt(0).toLowerCase() + j.name.slice(1); }).join('; ') + '.';
  }
  function monthlyText() {
    return 'Once a month, one job each week: ' + MONTHLY.join('; ') + '.';
  }

  function render() {
    var h = read(), body = document.getElementById('plan-body'), actions = document.getElementById('plan-actions');
    body.textContent = '';
    actions.hidden = !h.days.length;
    if (!h.days.length) { body.appendChild(el('p', 'plan-sum', 'Pick at least one cleaning day.')); return; }
    plan = build(h);
    body.appendChild(el('p', 'plan-sum', summary()));
    var ul = el('ul', 'plan-week');
    plan.days.forEach(function (x) {
      var li = el('li'), head = el('div', 'head'), list = el('ul');
      head.appendChild(el('b', '', DAYS[x.d]));
      head.appendChild(el('span', 'who', x.jobs.length ? (x.who ? x.who + ', ' : '') + x.min + ' min' : 'Free day'));
      x.jobs.forEach(function (j) {
        var row = el('li');
        row.appendChild(el('span', 'job', j.name + (j.who ? ' (' + j.who + ')' : '')));
        row.appendChild(el('span', 'min', j.min + ' min'));
        row.appendChild(mover(j, x.d));
        list.appendChild(row);
      });
      li.appendChild(head); li.appendChild(list); ul.appendChild(li);
    });
    body.appendChild(ul);
    if (plan.later.length) body.appendChild(el('p', 'plan-more', laterText()));
    body.appendChild(el('p', 'plan-more', 'Every day, on top of this: ' + DAILY + '. ' + monthlyText() +
      (h.names.length > 1 ? ' Swap names every week.' : '')));
    document.getElementById('plan-reset').hidden = !Object.keys(moved).length;
  }

  function asText() {
    var t = ['Weekly cleaning schedule', ''];
    plan.days.forEach(function (x) {
      if (!x.jobs.length) return;
      t.push(DAYS[x.d] + ' (' + (x.who ? x.who + ', ' : '') + x.min + ' min)');
      x.jobs.forEach(function (j) { t.push('- ' + j.name + (j.who ? ' (' + j.who + ')' : '')); });
      t.push('');
    });
    if (plan.later.length) t.push(laterText());
    t.push('Every day: ' + DAILY + '.', monthlyText(), '', 'Made with https://heyrocco.app/guides/cleaning-schedule-template.html');
    return t.join('\n');
  }

  /* One repeating all-day event for each cleaning day */
  function asCalendar() {
    function esc(s) { return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
    function fold(s) { /* lines stay under 75 bytes */
      var r = [], cur = '', size = 0;
      Array.from(s).forEach(function (c) {
        var b = new TextEncoder().encode(c).length;
        if (size + b > 73) { r.push(cur); cur = ' '; size = 1; }
        cur += c; size += b;
      });
      r.push(cur);
      return r.join('\r\n');
    }
    function ymd(d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
    var now = new Date(), stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rocco//Cleaning schedule//EN', 'CALSCALE:GREGORIAN'];
    plan.days.forEach(function (x) {
      if (!x.jobs.length) return;
      var ahead = (x.d + 1 - now.getDay() + 7) % 7;
      var from = new Date(now.getFullYear(), now.getMonth(), now.getDate() + ahead);
      var to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + now.getTime() + '-' + x.d + '@heyrocco.app', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(from), 'DTEND;VALUE=DATE:' + ymd(to), 'RRULE:FREQ=WEEKLY', 'TRANSP:TRANSPARENT',
        'SUMMARY:' + esc('Cleaning, ' + x.min + ' min' + (x.who ? ' (' + x.who + ')' : '')),
        'DESCRIPTION:' + esc(x.jobs.map(function (j) { return j.name + (j.who ? ' (' + j.who + ')' : ''); }).join('\n')), 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }

  function say(button, text) {
    var old = button.getAttribute('data-label') || button.textContent;
    button.setAttribute('data-label', old);
    button.textContent = text;
    clearTimeout(button.timer);
    button.timer = setTimeout(function () { button.textContent = old; }, 2000);
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('input', function (e) {
    /* new rooms, days or minutes: spread the work again, but leave removed jobs out */
    if (e.target.name !== 'names') Object.keys(moved).forEach(function (id) { if (moved[id] !== -1) delete moved[id]; });
    render();
  });
  document.getElementById('plan-print').addEventListener('click', function () {
    var root = document.documentElement;
    root.classList.add('print-plan');
    window.addEventListener('afterprint', function done() {
      root.classList.remove('print-plan');
      window.removeEventListener('afterprint', done);
    });
    window.print();
  });
  document.getElementById('plan-copy').addEventListener('click', function () {
    var b = this;
    if (!navigator.clipboard) { say(b, 'Could not copy'); return; }
    navigator.clipboard.writeText(asText()).then(function () { say(b, 'Copied'); }, function () { say(b, 'Could not copy'); });
  });
  document.getElementById('plan-calendar').addEventListener('click', function () {
    var url = URL.createObjectURL(new Blob([asCalendar()], { type: 'text/calendar' }));
    var a = el('a');
    a.href = url; a.download = 'cleaning-schedule.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  });
  document.getElementById('plan-reset').addEventListener('click', function () { moved = {}; render(); });

  form.hidden = false;
  out.hidden = false;
  render();
}());
