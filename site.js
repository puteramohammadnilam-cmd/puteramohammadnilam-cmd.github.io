(function () {
  var d = document;
  d.documentElement.classList.add('js');
  // visit counts: Google Analytics 4, only on the live site so local and preview visits stay out
  var GA_ID = 'G-889NXXRTQD';
  if (GA_ID && /\.github\.io$/.test(location.hostname)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var ga = d.createElement('script'); ga.async = true; ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    d.head.appendChild(ga);
  }
  var btn = d.getElementById('menu-btn'), nav = d.getElementById('site-nav');
  function setMenu(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
  });
  var dd = d.querySelector('.dd'), ddb = d.querySelector('.dd-btn');
  function setDD(open) { dd.classList.toggle('open', open); ddb.setAttribute('aria-expanded', String(open)); }
  if (dd && ddb) {
    ddb.addEventListener('click', function (e) { e.stopPropagation(); setDD(ddb.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDD(false); });
    dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setDD(false); ddb.focus(); } });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) setDD(false); });
  }
  d.querySelectorAll('.slides').forEach(function (s) {
    var track = s.querySelector('.strack'), count = s.querySelector('.scount'), btns = s.querySelectorAll('.sbtn');
    if (!count) return;
    var n = track.children.length;
    function at() { return track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0; }
    var det = s.closest('details'); if (det) det.addEventListener('toggle', sync);
    function sync() {
      var i = at(); count.textContent = (i + 1) + ' / ' + n;
      btns[0].disabled = i === 0; btns[1].disabled = i === n - 1;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { track.scrollTo({ left: (at() + Number(b.dataset.dir)) * track.clientWidth }); });
    });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); track.scrollTo({ left: (at() + (e.key === 'ArrowRight' ? 1 : -1)) * track.clientWidth }); }
    });
    sync();
  });
  var hl = location.hash && d.getElementById(location.hash.slice(1)), hd = hl && hl.querySelector('details');
  if (hd) hd.open = true;
  // product screens open full size, so phone visitors can pan around them
  var zb;
  function zoom(img) {
    if (!zb) {
      zb = d.createElement('dialog'); zb.className = 'zbox'; zb.setAttribute('aria-label', 'Enlarged screenshot');
      zb.innerHTML = '<button class="zbox-close" type="button">Close</button><p class="zbox-hint" aria-hidden="true">Drag to look around</p><img alt="">';
      zb.querySelector('button').addEventListener('click', function () { zb.close(); });
      zb.addEventListener('click', function (e) { if (e.target === zb) zb.close(); });
      d.body.appendChild(zb);
    }
    var big = zb.querySelector('img'); big.src = img.getAttribute('src'); big.alt = img.alt;
    zb.showModal(); zb.scrollTo(0, 0);
  }
  d.querySelectorAll('.cs-shot img, .shot-frame img, .mini img').forEach(function (img) {
    if (img.closest('a')) return; // a linked screen opens its link instead
    img.classList.add('zoomable'); img.tabIndex = 0; img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge screenshot: ' + img.alt);
    img.addEventListener('click', function () { zoom(img); });
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom(img); } });
  });
  // copy the email; if the browser blocks the clipboard, select it so a long press copies it
  d.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    function say(msg) { b.textContent = msg; window.setTimeout(function () { b.textContent = label; }, 2500); }
    function pick() {
      var r = d.createRange(), sel = window.getSelection();
      r.selectNodeContents(d.querySelector('.email')); sel.removeAllRanges(); sel.addRange(r);
      say('Selected. Copy it now');
    }
    b.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () { say('Copied'); }, pick);
      else pick();
    });
  });
  var pt = d.getElementById('ptoggle'), pf = d.getElementById('portrait');
  if (pt && pf) pt.addEventListener('click', function () {
    var on = pf.classList.toggle('is-real');
    pt.setAttribute('aria-pressed', String(on));
    pt.textContent = on ? 'Show the voxel version' : 'Show the real photo';
  });
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) return;

  // numbers count up from zero, keeping commas, decimals and a K or M suffix
  function countUp(el) {
    var m = el.textContent.trim().match(/^([\d,]*\.?\d+)(\D*)$/);
    if (!m) return;
    var raw = m[1], to = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length;
    var comma = raw.indexOf(',') > -1, suf = m[2], t0 = performance.now(), dur = 1300;
    function fmt(v) { return (comma ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + suf; }
    (function step(now) {
      var p = Math.min((now - t0) / dur, 1);
      el.textContent = fmt(p < 1 ? to * (1 - Math.pow(2, -10 * p)) : to);
      if (p < 1) window.requestAnimationFrame(step);
    })(t0);
  }

  // blocks below the fold rise in as they arrive; blocks arriving together stagger.
  // A fast jump (End key, anchor link) also reveals anything it skipped past.
  var pending = [];
  function reveal(t, k) {
    io.unobserve(t);
    t.style.setProperty('--i', Math.min(k, 5));
    t.classList.add('in');
    t.querySelectorAll('.fig-n').forEach(countUp);
    t.addEventListener('transitionend', function done(e) {
      if (e.target !== t || e.propertyName !== 'transform') return;
      t.removeAttribute('data-m'); t.style.removeProperty('--i');
      t.removeEventListener('transitionend', done);
    });
  }
  var io = new IntersectionObserver(function () {
    var k = 0;
    pending = pending.filter(function (t) {
      if (t.getBoundingClientRect().top >= window.innerHeight * 0.92) return true;
      reveal(t, k++);
      return false;
    });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  var SEL = '.next, .sec-head, .tile, .card, .ghead, .panel, .strata > li, .facts > *, .figs > li, .nrows > li, .nt, .cs-label, .cs-body, .shot, .mini, .cpanel, .snap-wrap, .teaser-text, .steps > li, .about-text, .pframe, .says, .notes-art, .notes-intro, .bg-head, .bg-grid > *, .strip blockquote, .beacon';
  d.querySelectorAll('main :is(' + SEL + ')').forEach(function (el) {
    if (el.parentElement.closest('[data-m]') || el.getBoundingClientRect().top < window.innerHeight) return;
    el.setAttribute('data-m', '');
    pending.push(el);
    io.observe(el);
  });

  // thumbnails lean toward a mouse pointer
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) d.querySelectorAll('.tile .thumb, .card .thumb').forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + 'deg');
      t.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -8).toFixed(2) + 'deg');
    });
    t.addEventListener('pointerleave', function () { t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); });
  });
})();
