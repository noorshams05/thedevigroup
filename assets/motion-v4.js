(function () {
  var S = window.SITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // mobile nav
  var btn = $('.menu-btn'), list = $('#nav-list');
  if (btn && list) {
    btn.addEventListener('click', function () {
      var open = list.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // contact bindings
  $$('[data-site]').forEach(function (el) {
    var k = el.getAttribute('data-site'), v = S[k];
    if (!v) { el.hidden = true; return; }
    if (k === 'email') { el.href = 'mailto:' + v; el.textContent = v; }
    else if (k === 'phone') { var digits = v.replace(/[^\d+]/g, ''); el.href = 'tel:' + (digits.length === 10 ? '+1' + digits : digits); el.textContent = v; }
    else if (k === 'hours' || k === 'serviceArea') { el.textContent = v; }
    else { el.href = v; el.target = '_blank'; el.rel = 'noopener'; }
  });
  $$('[data-site-sms]').forEach(function (a) { if (S.phone) { var digits = S.phone.replace(/[^\d+]/g, ''); a.href = 'sms:' + (digits.length === 10 ? '+1' + digits : digits); } else { a.hidden = true; } });
  $$('.contact-list li').forEach(function (li) {
    if (li.querySelector('[hidden]') && !li.querySelector(':not([hidden]):not(small)')) li.hidden = true;
  });
  $$('[data-book]').forEach(function (a) {
    if (S.bookingUrl) { a.href = S.bookingUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });

  // photo slots: show branded fallback when the image file is missing
  $$('.ph img').forEach(function (img) {
    var fail = function () { img.parentNode.classList.add('empty'); };
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener('error', fail);
  });

  // reveal on scroll
  var items = $$('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-ready');
    $$('.cards, .steps').forEach(function(group) { $$('.reveal', group).forEach(function(el, i) { el.style.setProperty('--delay', Math.min(i, 5)*55+'ms'); }); });
  }
  var progress = document.createElement('div'); progress.className = 'scroll-progress'; progress.setAttribute('aria-hidden','true'); document.body.appendChild(progress);
  var pending = false;
  function updateScroll(){ var max = document.documentElement.scrollHeight - window.innerHeight; progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY/max)) : 0) + ')'; var header = $('.hdr'); if(header) header.classList.toggle('scrolled',window.scrollY>12); pending=false; }
  window.addEventListener('scroll',function(){if(!pending){pending=true;requestAnimationFrame(updateScroll);}}, {passive:true}); updateScroll();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.04, rootMargin: '0px 0px 20px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // Preselect a service when a visitor follows a service-specific CTA.
  var need = $('select[name="need"]');
  if (need) {
    var requested = new URLSearchParams(window.location.search).get('service');
    Array.prototype.forEach.call(need.options, function(option) {
      if (requested && option.getAttribute('data-service') === requested) need.value = option.value;
    });
  }
  // forms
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
