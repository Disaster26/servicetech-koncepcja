(function () {
  var d = document, html = d.documentElement;
  var T = { pl: ['Otwórz menu', 'Zamknij menu', 'Formularz zacznie wysyłać wiadomości po uruchomieniu strony na servicetech.com.pl. Do tego czasu prosimy o kontakt telefoniczny lub e-mail: biuro@servicetech.com.pl.', 'Prosimy uzupełnić pola oznaczone gwiazdką i zaznaczyć zgodę.', 'Wysyłanie...'],
            de: ['Menü öffnen', 'Menü schließen', 'Das Formular sendet Nachrichten nach dem Start der Seite auf servicetech.com.pl. Bis dahin bitten wir um Kontakt per Telefon oder E-Mail: biuro@servicetech.com.pl.', 'Bitte füllen Sie die mit * markierten Felder aus und bestätigen Sie die Einwilligung.', 'Wird gesendet...'],
            en: ['Open menu', 'Close menu', 'The form will send messages once the website is live at servicetech.com.pl. Until then, please contact us by phone or e-mail: biuro@servicetech.com.pl.', 'Please fill in the fields marked with * and tick the consent box.', 'Sending...'] }[html.lang] || [];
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

  // formularz: wysyłka do formularz.php (na serwerze strony); w podglądzie bez PHP komunikat zastępczy
  var form = d.getElementById('form');
  if (form) {
    var ts = form.querySelector('[name="ts"]'); if (ts) ts.value = Date.now();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inf = form.querySelector('.form-info'), btn = form.querySelector('[type="submit"]');
      function info(t, k) { inf.textContent = t; inf.className = 'form-info ' + (k || ''); inf.hidden = false; }
      if (!form.checkValidity()) { info(T[3], 'blad'); var zle = form.querySelector(':invalid'); if (zle) zle.focus(); return; }
      btn.disabled = true; info(T[4], '');
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { info(j.msg, j.ok ? 'ok' : 'blad'); if (j.ok) { form.reset(); if (ts) ts.value = Date.now(); } })
        .catch(function () { info(T[2], 'blad'); })
        .then(function () { btn.disabled = false; });
    });
  }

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
