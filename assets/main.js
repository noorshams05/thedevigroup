(function () {
  var S = window.SITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- word-by-word headline reveal ---------- */
  function split(el) {
    var i = 0;
    (function walk(node, gold) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span');
            inner.style.setProperty('--i', i++);
            if (gold) inner.className = 'gtext';
            inner.textContent = t; w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          if (n.hasAttribute('data-g')) {
            walk(n, true);
            while (n.firstChild) node.insertBefore(n.firstChild, n);
            node.removeChild(n);
          } else walk(n, gold);
        }
      });
    })(el, false);
  }
  $$('[data-split]').forEach(split);

  /* ---------- load curtain (home, once per session) ---------- */
  var isHome = document.body.hasAttribute('data-home');
  var seen = false;
  try { seen = sessionStorage.getItem('tdg-intro') === '1'; } catch (e) {}
  function start() {
    $$('[data-split]').forEach(function (el) {
      if (el.closest('.hero') || el.closest('.phero')) el.classList.add('go');
    });
  }
  if (isHome && !seen && !reduce) {
    var c = document.createElement('div');
    c.className = 'curtain'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="54"/><text x="55" y="70">TD</text></svg>';
    document.body.appendChild(c);
    try { sessionStorage.setItem('tdg-intro', '1'); } catch (e) {}
    setTimeout(function () { c.classList.add('out'); start(); }, 1250);
    setTimeout(function () { c.remove(); }, 2600);
  } else { requestAnimationFrame(function () { setTimeout(start, 80); }); }

  /* ---------- header + progress ---------- */
  var hdr = $('.hdr');
  var bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
  var steps = $('.steps');
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - window.innerHeight;
    if (hdr) hdr.classList.toggle('stuck', y > 40);
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (steps) {
      var r = steps.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height + 20)));
      steps.style.setProperty('--p', p.toFixed(3));
      $$('.step', steps).forEach(function (s, k, all) { s.classList.toggle('on', p >= k / all.length + 0.02); });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- mobile nav ---------- */
  var btn = $('.menu-btn'), list = $('#nav-list');
  if (list) $$('li', list).forEach(function (li, k) { li.style.setProperty('--k', k); });
  if (btn && list) {
    var toggle = function (open) {
      list.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', function () { toggle(!list.classList.contains('open')); });
    $$('a', list).forEach(function (a) { a.addEventListener('click', function () { toggle(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  /* ---------- contact bindings ---------- */
  $$('[data-site]').forEach(function (el) {
    var k = el.getAttribute('data-site'), v = S[k];
    if (!v) { el.hidden = true; return; }
    if (k === 'email') { el.href = 'mailto:' + v; el.textContent = v; }
    else if (k === 'phone') { el.href = 'tel:' + v.replace(/[^\d+]/g, ''); el.textContent = v; }
    else if (k === 'hours' || k === 'serviceArea') { el.textContent = v; }
    else { el.href = v; el.target = '_blank'; el.rel = 'noopener'; }
  });
  $$('.contact-list li').forEach(function (li) {
    var any = $$('[data-site]', li).some(function (e) { return !e.hidden; });
    if (!any) li.hidden = true;
  });
  $$('.ftr li').forEach(function (li) {
    var d = $$('[data-site]', li);
    if (d.length && d.every(function (e) { return e.hidden; })) li.hidden = true;
  });
  $$('[data-book]').forEach(function (a) {
    if (S.bookingUrl) { a.href = S.bookingUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- photo slots: real photo if the file exists, animated graphic if not ---------- */
  $$('.ph img.photo').forEach(function (img) {
    var ph = img.parentNode;
    var ok = function () { ph.classList.add('photo-ok'); };
    var fail = function () { ph.classList.add('empty'); };
    if (img.complete) { img.naturalWidth ? ok() : fail(); }
    img.addEventListener('load', ok); img.addEventListener('error', fail);
  });

  /* ---------- scroll reveal ---------- */
  var targets = $$('.reveal,.lines li,.ph,.card,.steps');
  $$('.svc .card,.lines li').forEach(function (el, k) { el.style.setProperty('--rd', (k % 4) * 110 + 'ms'); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else { targets.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- pointer effects (desktop only) ---------- */
  if (fine && !reduce) {
    $$('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    $$('.btn-gold,.btn-line,.btn-navy').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    var hero = $('.hero'), net = $('.net');
    if (hero) hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      hero.style.setProperty('--sx', (x * 100).toFixed(1) + '%');
      hero.style.setProperty('--sy', (y * 100).toFixed(1) + '%');
      if (net) net.style.transform = 'perspective(1100px) rotateY(' + ((x - .5) * 9).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 9).toFixed(2) + 'deg)';
    });
  }

  /* ---------- forms ---------- */
  $$('form[data-form]').forEach(function (form) {
    var status = $('.status', form), submit = $('button[type=submit]', form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data.type = form.getAttribute('data-form');
      submit.disabled = true; var label = submit.textContent; submit.textContent = 'Sending…';
      status.className = 'status'; status.textContent = '';
      fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            status.className = 'status ok';
            status.textContent = 'Thank you. Your request was received and we will be in touch shortly.';
          } else { throw new Error('fail'); }
        })
        .catch(function () {
          status.className = 'status err';
          status.textContent = 'Something went wrong sending your request.' + (S.email ? ' Please email us at ' + S.email + '.' : ' Please try again in a moment.');
        })
        .then(function () { submit.disabled = false; submit.textContent = label; });
    });
  });
})();
