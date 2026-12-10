(function () {
  'use strict';

  // Add your real details here. Leave a value empty to keep its row hidden.
  var CONTACT = {
    email: 'yandel.castillo759@gmail.com',
    linkedin: 'https://www.linkedin.com/in/yandel-castillo/'
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var panel = document.getElementById('nav-links');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.nav')) setMenu(false);
  });
  window.matchMedia('(min-width: 821px)').addEventListener('change', function (m) {
    if (m.matches) setMenu(false);
  });

  // Current section in nav
  var navAnchors = Array.prototype.slice.call(panel.querySelectorAll('.nav-links a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }

  // Contact rows appear only when real values are set
  var any = false;
  if (CONTACT.email) {
    any = true;
    var e = document.getElementById('email-link');
    e.href = 'mailto:' + CONTACT.email;
    e.textContent = CONTACT.email;
    document.getElementById('row-email').hidden = false;
    var copyBtn = document.getElementById('copy-email');
    if (navigator.clipboard) {
      copyBtn.hidden = false;
      copyBtn.addEventListener('click', function () {
        navigator.clipboard.writeText(CONTACT.email).then(function () {
          copyBtn.textContent = 'Copied';
          document.getElementById('copy-status').textContent = 'Email address copied';
          setTimeout(function () { copyBtn.textContent = 'Copy'; }, 2000);
        });
      });
    }
  }
  if (CONTACT.linkedin) {
    any = true;
    var l = document.getElementById('linkedin-link');
    l.href = CONTACT.linkedin;
    l.textContent = CONTACT.linkedin.replace(/^https?:\/\/(www\.)?/, '');
    l.target = '_blank';
    l.rel = 'noopener noreferrer';
    document.getElementById('row-linkedin').hidden = false;
  }
  var contactNote = document.getElementById('contact-note');`r`n  if (any && contactNote) contactNote.hidden = true;

  // Illustrative alert queue: made-up sample text only
  var log = document.getElementById('log');
  var samples = [
    ['high', 'HIGH', 'Repeated failed logins, then success'],
    ['low', 'LOW', 'Scheduled scan completed normally'],
    ['med', 'MED', 'Unusual outbound connection'],
    ['low', 'LOW', 'Password reset by verified user'],
    ['high', 'HIGH', 'Suspicious PowerShell command'],
    ['med', 'MED', 'Login from unfamiliar location']
  ];
  var n = 0;
  function pad(x) { return x < 10 ? '0' + x : String(x); }
  function addLine() {
    var s = samples[n++ % samples.length], d = new Date();
    var li = document.createElement('li');
    [['t', pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())],
     ['sev ' + s[0], s[1]], ['msg', s[2]]].forEach(function (p) {
      var sp = document.createElement('span');
      sp.className = p[0];
      sp.textContent = p[1];
      li.appendChild(sp);
    });
    log.appendChild(li);
    while (log.children.length > 7) log.removeChild(log.firstChild);
  }
  if (log) {
    for (var i = 0; i < 7; i++) addLine();
    if (!reduceMotion) setInterval(addLine, 3000);
  }
})();
