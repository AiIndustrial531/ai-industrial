/* Ai Industrial — landing: интерактив */
(function () {
  'use strict';

  /* ---------- декоративное видео: сначала фото, затем локальный MP4 ---------- */
  var heroVideo = document.getElementById('heroVideo');
  if (heroVideo) {
    var motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var heroVisible = true;
    var pageLoaded = document.readyState === 'complete';
    var playbackFailed = false;

    function videoAllowed() {
      return !motionPreference.matches && !(connection &&
        (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || '')));
    }
    function updateHeroVideo() {
      if (!videoAllowed()) {
        heroVideo.pause();
        heroVideo.classList.remove('is-playing');
        if (heroVideo.hasAttribute('src')) {
          heroVideo.removeAttribute('src');
          heroVideo.load();
        }
        return;
      }
      if (!pageLoaded || playbackFailed) return;
      if (document.hidden || !heroVisible) {
        heroVideo.pause();
        return;
      }
      if (!heroVideo.hasAttribute('src')) {
        heroVideo.muted = true;
        heroVideo.src = heroVideo.dataset.src;
      }
      var playback = heroVideo.play();
      if (playback && playback.catch) playback.catch(function () {
        playbackFailed = true;
        heroVideo.classList.remove('is-playing');
      });
    }
    heroVideo.addEventListener('playing', function () {
      heroVideo.classList.add('is-playing');
    });
    heroVideo.addEventListener('error', function () {
      playbackFailed = true;
      heroVideo.classList.remove('is-playing');
    });
    window.addEventListener('load', function () {
      pageLoaded = true;
      updateHeroVideo();
    }, { once: true });
    document.addEventListener('visibilitychange', updateHeroVideo);
    motionPreference.addEventListener('change', updateHeroVideo);
    if (connection && connection.addEventListener) connection.addEventListener('change', updateHeroVideo);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        updateHeroVideo();
      }).observe(heroVideo.parentElement);
    }
    updateHeroVideo();
  }

  /* ---------- год в подвале ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');

  function closeMenu() {
    if (!links || !burger) return;
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024) closeMenu();
    });
  }

  /* ---------- форма заявки -> WhatsApp на контактный номер сайта ---------- */
  var form = document.getElementById('leadForm');
  var note = document.getElementById('formNote');
  var phoneLink = document.querySelector('.nav__tel');
  var whatsappPhone = phoneLink ? phoneLink.getAttribute('href').replace(/\D/g, '') : '';

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var company = (data.get('company') || '').toString().trim();
      var contact = (data.get('contact') || '').toString().trim();
      var message = (data.get('message') || '').toString().trim();

      var body =
        'Здравствуйте, «Ai Industrial»!\n\n' +
        'Прошу рассчитать стоимость поставки.\n\n' +
        'Имя: ' + (name || '—') + '\n' +
        'Компания: ' + (company || '—') + '\n' +
        'Контакт: ' + (contact || '—') + '\n' +
        'Что нужно:\n' + (message || '—') + '\n';

      if (!whatsappPhone) {
        if (note) note.textContent = 'Контактный номер временно недоступен.';
        return;
      }
      var href = 'https://wa.me/' + whatsappPhone + '?text=' + encodeURIComponent(body);

      if (note) {
        note.textContent = 'Открываем WhatsApp с готовым запросом. Нажмите «Отправить» в чате.';
        note.classList.add('form__note--ok');
      }
      window.location.href = href;
    });
  }

  /* ---------- появление секций при скролле ---------- */
  var revealTargets = document.querySelectorAll(
    '.sec-head, .numbered, .spec, .why, .steps, .cta__left, .cta__right, .facts'
  );

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- мягкая тень на шапке при скролле ---------- */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () {
      nav.style.borderBottomColor = window.scrollY > 8 ? '#2a2a31' : '#1f1f25';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
