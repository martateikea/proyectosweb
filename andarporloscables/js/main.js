(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Vídeos: solo se reproducen cuando están en pantalla y si no se pidió reducir movimiento
  var videos = Array.prototype.slice.call(document.querySelectorAll('video.autoplay'));
  function play(v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !reduce.matches) play(e.target); else e.target.pause();
      });
    }, { threshold: 0.2 });
    videos.forEach(function (v) { io.observe(v); });
  } else if (!reduce.matches) {
    videos.forEach(play);
  }
  reduce.addEventListener && reduce.addEventListener('change', function () {
    videos.forEach(function (v) { if (reduce.matches) v.pause(); });
  });

  // Cabecera: no aparece en la portada (vídeo y frase solos). Al pasarla, sale;
  // después se esconde al seguir bajando y vuelve al subir
  var top = document.querySelector('.top');
  var hero = document.querySelector('.hero');
  var lastY = window.scrollY, shownAt = null;
  function onScroll() {
    var y = window.scrollY;
    var heroEnd = hero.offsetTop + hero.offsetHeight - 80;
    if (y < heroEnd) { top.classList.add('is-hidden'); shownAt = null; }
    else if (shownAt === null) { top.classList.remove('is-hidden'); shownAt = y; }
    else if (y > lastY && y > shownAt + 400) top.classList.add('is-hidden');
    else if (y < lastY - 4) { top.classList.remove('is-hidden'); shownAt = y; }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top.addEventListener('focusin', function () { top.classList.remove('is-hidden'); });

  // Menú a pantalla completa
  var menu = document.getElementById('menu');
  var openBtn = document.getElementById('menu-open');
  var closeBtn = document.getElementById('menu-close');
  function openMenu() { menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; closeBtn.focus(); }
  function closeMenu() { menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; openBtn.focus(); }
  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) closeMenu(); });

  // Selector de encargo
  var labels = {};
  var asks = Array.prototype.slice.call(document.querySelectorAll('.asks button'));
  var sel = document.getElementById('sel');
  var current = 'documental';
  asks.forEach(function (b) { labels[b.dataset.k] = b.textContent; });
  function pick(k) {
    current = k;
    asks.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); });
    sel.textContent = labels[k];
  }
  asks.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.k); }); });
  // "Quiero algo así" deja marcado el encargo del rollo
  document.querySelectorAll('.rollo .want').forEach(function (a) {
    a.addEventListener('click', function () { var k = a.closest('.rollo').dataset.ask; if (k) pick(k); });
  });

  // Formulario: web estática, así que prepara un correo
  var form = document.getElementById('form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var f = form.elements;
    var body = 'Encargo: ' + labels[current] + '\nNombre: ' + f.nombre.value + '\nEmail: ' + f.email.value + '\nFecha aproximada: ' + f.fecha.value + '\n\n' + f.mensaje.value;
    window.location.href = 'mailto:andarporloscablesfilm@gmail.com?subject=' + encodeURIComponent('Encargo: ' + labels[current]) + '&body=' + encodeURIComponent(body);
  });
})();
