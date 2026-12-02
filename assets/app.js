// Duplicate the evidence strip so the drift loops seamlessly at -50%.
(function () {
  var strip = document.getElementById('strip');
  if (!strip) return;
  strip.innerHTML += strip.innerHTML;
  strip.querySelectorAll('img').forEach(function (i) { i.setAttribute('alt', ''); });
})();

// Header gains its surface once the page moves.
(function () {
  var bar = document.getElementById('topbar');
  if (!bar) return;
  var ticking = false;
  function update() { bar.classList.toggle('is-stuck', window.scrollY > 8); ticking = false; }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

// Lightbox: motion that answers a click.
(function () {
  var lb = document.getElementById('lb');
  var img = document.getElementById('lbimg');
  var cap = document.getElementById('lbcap');
  var x = document.getElementById('lbx');
  var last = null;
  if (!lb) return;

  function open(btn) {
    var source = btn.querySelector('img');
    img.src = source.src;
    img.alt = source.alt;
    cap.textContent = btn.dataset.cap || '';
    lb.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    last = btn;
    x.focus();
  }
  function close() {
    lb.removeAttribute('open');
    document.body.style.overflow = '';
    if (last) { last.focus(); last = null; }
  }

  document.querySelectorAll('.shot').forEach(function (b) {
    b.addEventListener('click', function () { open(b); });
  });
  x.addEventListener('click', close);
  lb.addEventListener('click', function (e) { if (e.target !== x) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lb.hasAttribute('open')) close();
    if (e.key === 'Tab' && lb.hasAttribute('open')) { e.preventDefault(); x.focus(); }
  });
})();

// ---- scroll progress ----
(function () {
  var bar = document.getElementById('progress');
  if (!bar) return;
  var ticking = false;
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();

// ---- reveal on scroll, once, with a stagger inside groups ----
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var singles = [].slice.call(document.querySelectorAll('.reveal'));
  var groups = [].slice.call(document.querySelectorAll('.reveal-group'));
  var kids = groups.reduce(function (a, g) { return a.concat([].slice.call(g.children)); }, []);

  if (reduced || !('IntersectionObserver' in window)) {
    singles.concat(kids).forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      var delay = 0;
      if (el.parentElement && el.parentElement.classList.contains('reveal-group')) {
        delay = [].indexOf.call(el.parentElement.children, el) * 90;
      }
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

  singles.concat(kids).forEach(function (el) { io.observe(el); });
})();

// ---- stat numbers count up once, preserving prefix and suffix ----
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = [].slice.call(document.querySelectorAll('[data-count]'));
  if (!nodes.length) return;
  if (reduced || !('IntersectionObserver' in window)) return;

  nodes.forEach(function (n) {
    var raw = n.textContent.trim();
    var m = raw.match(/^([^0-9.-]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
    if (!m) return;
    n.dataset.raw = raw;
    n.dataset.pre = m[1];
    n.dataset.num = m[2].replace(/,/g, '');
    n.dataset.post = m[3];
    n.dataset.dp = (m[2].split('.')[1] || '').length;
    n.dataset.grouped = /,/.test(m[2]) ? '1' : '';
  });

  function fmt(v, dp, grouped) {
    var s = v.toFixed(dp);
    if (grouped) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    return s;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var n = e.target;
      io.unobserve(n);
      if (!n.dataset.num) return;
      var target = parseFloat(n.dataset.num);
      var dp = parseInt(n.dataset.dp, 10) || 0;
      var grouped = !!n.dataset.grouped;
      var start = null;
      var dur = 1100;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        n.textContent = n.dataset.pre + fmt(target * eased, dp, grouped) + n.dataset.post;
        if (t < 1) requestAnimationFrame(step);
        else n.textContent = n.dataset.raw;
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });

  nodes.forEach(function (n) { io.observe(n); });
})();
