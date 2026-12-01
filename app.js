(function () {
  var d = document, html = d.documentElement;
  var T = { pl: ['Otwórz menu', 'Zamknij menu', 'Formularz zostanie podłączony do skrzynki biuro@servicetech.com.pl po uruchomieniu strony. Do tego czasu prosimy o kontakt telefoniczny lub e-mail.'],
            de: ['Menü öffnen', 'Menü schließen', 'Das Formular wird nach dem Start der Seite mit dem Postfach biuro@servicetech.com.pl verbunden. Bis dahin bitten wir um Kontakt per Telefon oder E-Mail.'],
            en: ['Open menu', 'Close menu', 'The form will be connected to biuro@servicetech.com.pl once the website goes live. Until then, please contact us by phone or e-mail.'] }[html.lang] || [];
  var burger = d.getElementById('burger'), menu = d.getElementById('menu');
  function zamknij() { menu.classList.remove('otw'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', T[0]); }
  burger.addEventListener('click', function () {
    var otw = !menu.classList.contains('otw');
    menu.classList.toggle('otw', otw);
    burger.setAttribute('aria-expanded', otw ? 'true' : 'false');
    burger.setAttribute('aria-label', otw ? T[1] : T[0]);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') zamknij(); });

  var rok = d.getElementById('rok'); if (rok) rok.textContent = new Date().getFullYear();

  // pasek na telefonie po przewinięciu pierwszego ekranu
  var mob = d.getElementById('mob');
  function mobStan() { var w = window.scrollY > window.innerHeight * 0.7; mob.classList.toggle('widac', w); d.body.classList.toggle('mob-on', w); }
  window.addEventListener('scroll', function () { window.requestAnimationFrame(mobStan); }, { passive: true });
  mobStan();

  // przewijany pas zdjęć: palcem, myszą i strzałkami
  [].forEach.call(d.querySelectorAll('[data-pas]'), function (box) {
    var pas = box.querySelector('.pas'), p = box.querySelector('.strz.p'), n = box.querySelector('.strz.n');
    var start = null, sx = 0, ruch = false;
    pas.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; start = e.clientX; sx = pas.scrollLeft; ruch = false; });
    window.addEventListener('pointermove', function (e) { if (start === null) return; var dx = e.clientX - start; if (Math.abs(dx) > 4) { ruch = true; pas.classList.add('ciag'); } pas.scrollLeft = sx - dx; });
    window.addEventListener('pointerup', function () { if (start === null) return; start = null; pas.classList.remove('ciag'); });
    pas.addEventListener('click', function (e) { if (ruch) { e.preventDefault(); e.stopImmediatePropagation(); ruch = false; } }, true);
    function stan() { if (!p) return; p.disabled = pas.scrollLeft < 4; n.disabled = pas.scrollLeft + pas.clientWidth >= pas.scrollWidth - 4; }
    if (p) {
      p.addEventListener('click', function () { pas.scrollBy({ left: -pas.clientWidth * 0.75, behavior: 'smooth' }); });
      n.addEventListener('click', function () { pas.scrollBy({ left: pas.clientWidth * 0.75, behavior: 'smooth' }); });
    }
    pas.addEventListener('scroll', function () { window.requestAnimationFrame(stan); }, { passive: true });
    stan();
  });

  // powiększanie zdjęć
  var lb = d.getElementById('lb');
  if (lb) {
    var img = lb.querySelector('img'), opis = lb.querySelector('.lb-l'), lista = [], i = 0, ost = null;
    function pokaz(k) { i = (k + lista.length) % lista.length; var a = lista[i]; img.src = a.getAttribute('href'); img.alt = a.querySelector('img').alt; opis.textContent = (i + 1) + ' / ' + lista.length; }
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-lb]'); if (!a) return;
      e.preventDefault(); ost = a;
      lista = [].slice.call(d.querySelectorAll('a[data-lb="' + a.dataset.lb + '"]'));
      pokaz(lista.indexOf(a)); lb.hidden = false; d.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus();
    });
    function zamk() { lb.hidden = true; d.body.style.overflow = ''; if (ost) ost.focus(); }
    lb.querySelector('.lb-x').addEventListener('click', zamk);
    lb.querySelector('.lb-p').addEventListener('click', function () { pokaz(i - 1); });
    lb.querySelector('.lb-n').addEventListener('click', function () { pokaz(i + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) zamk(); });
    d.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') zamk(); if (e.key === 'ArrowLeft') pokaz(i - 1); if (e.key === 'ArrowRight') pokaz(i + 1); });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) pokaz(i + (dx < 0 ? 1 : -1)); tx = null; });
  }

  // formularz w podglądzie nie wysyła wiadomości
  var form = d.getElementById('form');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); var inf = form.querySelector('.form-info'); inf.textContent = T[2]; inf.hidden = false; });

  // mapa Google dopiero po zgodzie
  var zgoda = null; try { zgoda = localStorage.getItem('st-zgoda'); } catch (e) {}
  function mapa() {
    var m = d.querySelector('.mapa[data-src]'); if (!m) return;
    var f = d.createElement('iframe'); f.src = m.dataset.src; f.title = m.dataset.t; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    m.appendChild(f); m.removeAttribute('data-src');
  }
  if (zgoda === 'all') mapa();
  [].forEach.call(d.querySelectorAll('[data-mapa]'), function (b) { b.addEventListener('click', function () { mapa(); }); });

  var cookie = d.getElementById('cookie');
  if (cookie) {
    if (!zgoda) { var pokaz = function () { if (window.scrollY > 120) { cookie.hidden = false; window.removeEventListener('scroll', pokaz); } }; window.addEventListener('scroll', pokaz, { passive: true }); }
    cookie.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      try { localStorage.setItem('st-zgoda', b.dataset.c); } catch (er) {}
      cookie.hidden = true; if (b.dataset.c === 'all') mapa();
    });
  }
})();
